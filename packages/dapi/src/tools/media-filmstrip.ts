/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { z } from "zod";
import { defineTool } from "../tool";
import { AssetPath, Bytes, checkWindow, windowFields } from "../schemas";

/** The window and scale that filmstrip and waveform share. */
export const previewFields = {
  ...windowFields,
  output: z.string().optional().describe("absolute path to write the PNG to (default: a fresh file under the system temp dir)"),
  scale: z
    .number()
    .positive()
    .optional()
    .describe("scale factor for the thumbnails; smaller fits more rows and columns, larger fits fewer (default: 1)"),
};

export const mediaFilmstrip = defineTool({
  name: "media_filmstrip",
  title: "Filmstrip preview",
  description:
    "Render sheets of thumbnails to PNG (local render, no credits), each cell stamped with its HH:MM:SS:FF source time. Whole frames, letterboxed, never cropped. By default the frames are chosen where the picture changes, with an even floor for quiet stretches, so cuts and flashes appear; one sheet per ~80 s up to 4. The answer lists each frame's time and maxGapSeconds. Subtle changes (a small text, a slow fade) can still pass: narrow the window (start/end) to zoom in, or use media_grab. Video only (use media_waveform for audio).",
  input: z.object({
    path: AssetPath,
    ...previewFields,
    mode: z.enum(["changes", "even"]).optional().describe("changes: frames where the picture changes (default); even: the same step across the window"),
    sheets: z.number().int().min(1).max(6).optional().describe("how many sheets of thumbnails (default: one per ~80 s, up to 4)"),
  }).superRefine(checkWindow),
  output: z.looseObject({
    path: z.string().describe("absolute path of the PNG"),
    frames: z.number().optional().describe("thumbnails in the grid, in reading order"),
    paths: z.array(z.string()).optional().describe("every sheet, in reading order, when there is more than one"),
    times: z.array(z.number()).optional().describe("source second of each thumbnail"),
    secondsPerFrame: z.number().optional().describe("average seconds of source between two thumbnails"),
    maxGapSeconds: z.number().optional().describe("the longest stretch of source no thumbnail shows"),
  }),
  result: z.looseObject({ png: Bytes, more: z.array(Bytes).optional() }),
  environment: "renderer",
});
