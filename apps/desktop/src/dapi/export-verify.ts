/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The exported file read back before it is handed over. The render says what it meant to write; this decodes every
// frame of what landed on disk and compares: picture size, length, frames, frame rate and whether there is sound.
// A file that does not play, plays short or comes out at another size is caught here instead of by the person.

import { ffmpeg } from "./export-loudness";

export type ExportCheck = {
  ok: boolean;
  width: number; height: number; fps: number | null; duration: number | null; frames: number | null;
  video: string | null; audio: string | null;
  problems: string[];
  note: string;
};
export type ExportExpectation = { width: number; height: number; duration: number };

/** What ffmpeg printed while decoding the whole file: the input's streams, its length, the frames decoded and any decode error. */
export function readDecode(stderr: string): Omit<ExportCheck, "ok" | "problems" | "note"> & { errors: string[] } {
  const lines = stderr.split(/\r\n|\r|\n/);
  const outputAt = lines.findIndex(line => /Output #0/.test(line));
  const input = outputAt < 0 ? lines : lines.slice(0, outputAt);
  const videoLine = input.find(line => /Stream #\d+:\d+.*: Video: /.test(line));
  const audioLine = input.find(line => /Stream #\d+:\d+.*: Audio: /.test(line));
  const size = videoLine && /, (\d{2,5})x(\d{2,5})[\s,]/.exec(videoLine);
  const fps = videoLine && /, ([\d.]+) fps/.exec(videoLine);
  const length = /Duration: (\d+):(\d+):([\d.]+)/.exec(stderr);
  const frames = [...stderr.matchAll(/frame=\s*(\d+)/g)].at(-1);
  return {
    width: size ? Number(size[1]) : 0, height: size ? Number(size[2]) : 0,
    fps: fps ? Number(fps[1]) : null,
    duration: length ? Number(length[1]) * 3600 + Number(length[2]) * 60 + Number(length[3]) : null,
    frames: frames ? Number(frames[1]) : null,
    video: videoLine ? /: Video: (\w+)/.exec(videoLine)![1]! : null,
    audio: audioLine ? /: Audio: (\w+)/.exec(audioLine)![1]! : null,
    errors: lines.filter(line => /\[(error|fatal)\]/.test(line)).map(line => line.replace(/^.*\[(error|fatal)\]\s*/, "").trim()).filter(Boolean),
  };
}

/** Compares what was decoded with what the export meant to write. */
export function judgeDecode(read: ReturnType<typeof readDecode>, expected: ExportExpectation): ExportCheck {
  const problems: string[] = [];
  const unique = [...new Set(read.errors)];
  if (unique.length) problems.push(`The file has decode errors (${unique.length}): ${unique.slice(0, 3).join("; ").slice(0, 300)}. It may stutter or not play: export again.`);
  if (expected.width > 0) {
    if (!read.video) problems.push("The file has no picture.");
    else if (read.width !== expected.width || read.height !== expected.height)
      problems.push(`The picture is ${read.width}×${read.height}, not the ${expected.width}×${expected.height} asked for.`);
  }
  if (read.duration !== null && expected.duration > 0) {
    const slack = Math.max(0.1, read.fps ? 2 / read.fps : 0.1);
    if (Math.abs(read.duration - expected.duration) > slack)
      problems.push(`The file lasts ${read.duration.toFixed(2)} s, not the ${expected.duration.toFixed(2)} s of the scene.`);
  }
  if (expected.width > 0 && read.video && read.frames !== null && read.fps && expected.duration > 0) {
    const meant = Math.round(expected.duration * read.fps);
    if (read.frames < meant - 2) problems.push(`Only ${read.frames} of ${meant} frames decode: the end of the picture is missing or broken.`);
  }
  const shape = read.video ? `${read.width}×${read.height}${read.fps ? ` at ${read.fps} fps` : ""}, ${read.frames ?? "?"} frames, ${read.video}` : "no picture";
  const note = problems.length
    ? `The exported file did not check out: ${problems.join(" ")}`
    : `Decoded whole without errors: ${shape}, ${read.duration?.toFixed(2) ?? "?"} s, ${read.audio ? `sound in ${read.audio}` : "no sound track"}.`;
  const { errors: _errors, ...shown } = read;
  return { ok: problems.length === 0, ...shown, problems, note };
}

/**
 * Decodes the exported file from first to last frame and checks it against what was asked. Never fails the export:
 * without FFmpeg, or when FFmpeg itself fails to start, the result says the file was not checked.
 */
export async function verifyExport(binary: string | undefined, path: string, expected: ExportExpectation): Promise<ExportCheck | null> {
  if (!binary) return null;
  try {
    const run = await ffmpeg(binary, ["-loglevel", "level+info", "-i", path, "-map", "0", "-f", "null", "-"]);
    const read = readDecode(run.stderr);
    if (run.code !== 0 && !read.video && !read.audio) read.errors.push(`FFmpeg could not open the file (exit ${run.code}).`);
    return judgeDecode(read, expected);
  } catch (error) {
    return { ok: false, width: 0, height: 0, fps: null, duration: null, frames: null, video: null, audio: null, problems: [],
      note: `The file could not be checked: ${error instanceof Error ? error.message.slice(0, 160) : "unknown error"}` };
  }
}
