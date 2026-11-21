/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { z } from "zod";
import { defineTool } from "../tool";
import { SceneId } from "../schemas";

export const ExportFormat = z.enum(["mp4", "webm", "ogg", "mov"]);

// The settings shape mirrors the scene's `diffusion.export.<id>` entry in the
// project's package.json (see the web app's engine/project-config). Codecs
// are strings on the wire; the app validates them against what the encoder
// accepts.
export const ExportSettings = z.object({
  format: ExportFormat.optional(),
  video: z
    .object({
      enabled: z.boolean().optional(),
      codec: z.string().optional(),
      bitrate: z.number().optional(),
      fps: z.number().optional(),
      resolution: z.number().optional(),
    })
    .optional(),
  audio: z
    .object({
      enabled: z.boolean().optional(),
      codec: z.string().optional(),
      sampleRate: z.number().optional(),
      bitrate: z.number().optional(),
    })
    .optional(),
});

export const exportScene = defineTool({
  name: "export",
  title: "Export scene",
  description:
    "Encode a scene to a video file — the same render the app's export runs, covering the scene's workarea. Settings come from the scene's `diffusion.export.<id>` entry in the project's package.json (the entry the app's export panel writes); a scene without one exports with the defaults (1080p H.264 MP4, AAC audio). The output path's extension picks the container, overriding the configured format; a codec the container cannot hold is swapped for the container's own (Opus for WebM and Ogg audio, VP9 for WebM video). After the render the sound is measured and, when it is outside the web range (-16 to -9 LUFS), the whole of it is brought to -14 LUFS with one gain and a limiter at -1 dBTP: loudness says what was measured and done. Then the file is listened to: sound brings the critique of its sound against professional launch films with the fixes to make first; fix the critical and major ones and export again. Last, the file is decoded whole and checked against what was asked (picture size, length, frames, sound track): check says what was found; when ok is false, fix what it names and export again. Returns the written path and the settings used. One export runs at a time; progress shows in the app. Only export when asked to: capture is the tool for checking a composition.",
  input: z.object({
    id: SceneId,
    path: z
      .string()
      .optional()
      .describe(
        "absolute output file path, ffmpeg-style; its extension picks the container (default: 02 Finales/<id>.<format> in the project folder)",
      ),
    loudness: z
      .enum(["web", "keep"])
      .optional()
      .describe("web (default): a mix outside -16..-9 LUFS is brought to -14 LUFS. keep: the mix is left exactly as rendered"),
    maxMB: z
      .number()
      .min(1)
      .max(4000)
      .optional()
      .describe("also write beside the export a copy that weighs at most this many MB, for where uploads are capped (a chat app, a mail); the export itself stays as rendered"),
  }),
  output: z.object({
    path: z.string(),
    width: z.number().describe("encoded pixel width; 0 for an audio-only export"),
    height: z.number().describe("encoded pixel height; 0 for an audio-only export"),
    duration: z.number().describe("seconds"),
    size: z.number().describe("bytes"),
    loudness: z
      .object({
        status: z.enum(["kept", "normalized", "silent", "no-audio", "unmeasured"]),
        remix: z.boolean().optional().describe("true when the mix was so low that it has to be fixed in the project and exported again"),
        integratedLufs: z.number().optional().describe("of the file as it is now"),
        truePeakDb: z.number().optional(),
        before: z.object({ integratedLufs: z.number(), truePeakDb: z.number() }).optional().describe("as rendered, when it was corrected"),
        gainDb: z.number().optional(),
        note: z.string(),
      })
      .optional()
      .describe("what the sound of the file measures and whether its level was corrected"),
    sound: z
      .object({ verdict: z.string(), score: z.number().nullable(), fixFirst: z.array(z.string()), tips: z.array(z.string()), note: z.string() })
      .optional()
      .describe("the critique of the exported sound, when the listening engine is installed"),
    check: z
      .object({
        ok: z.boolean(),
        width: z.number(), height: z.number(), fps: z.number().nullable(), duration: z.number().nullable(), frames: z.number().nullable(),
        video: z.string().nullable(), audio: z.string().nullable(),
        problems: z.array(z.string()),
        note: z.string(),
      })
      .optional()
      .describe("the exported file decoded whole and compared with what was asked, when FFmpeg is configured"),
    compressed: z
      .object({
        status: z.enum(["compressed", "already", "too-small", "unsupported", "failed"]),
        path: z.string().optional(), size: z.number().optional(), targetMB: z.number(),
        videoKbps: z.number().optional(), audioKbps: z.number().optional(), width: z.number().optional(), height: z.number().optional(),
        note: z.string(),
      })
      .optional()
      .describe("the copy under maxMB, when it was asked for"),
    config: ExportSettings.describe(
      "the settings the export was made with — the package.json entry (or the defaults), with the container the extension resolved to",
    ),
  }),
  environment: "renderer",
});
