/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// An exported video brought under a size, for where the size is capped (a chat app's upload, a mail attachment).
// The bits the size allows are spread over the length in two passes of x264; the resolution only comes down when
// the picture would break up at full size. The original stays as it was: the smaller copy is written beside it.

import { rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { ffmpeg } from "./export-loudness";

/** Bytes in the MB a person types: the smaller, decimal one, so a file under it is also under the binary one. */
const MB = 1_000_000;
/** Bits per pixel per frame under which x264 starts to show blocks in motion; below it the picture is scaled down. */
const MIN_BPP = 0.04;
/** The short sides a picture steps down through, so a copy comes out at a size players and apps expect. */
const STEPS = [1080, 900, 720, 540, 480, 360];

export type CompressPlan = { videoKbps: number; audioKbps: number; width: number; height: number };
export type ExportCompressed = {
  status: "compressed" | "already" | "too-small" | "unsupported" | "failed";
  path?: string; size?: number; targetMB: number; videoKbps?: number; audioKbps?: number; width?: number; height?: number;
  note: string;
};

/** How a video of `duration` seconds fits in `targetBytes`: bitrates for picture and sound and the size to encode at. Null when it cannot. */
export function compressPlan(duration: number, targetBytes: number, width: number, height: number, fps: number, hasAudio: boolean): CompressPlan | null {
  if (!(duration > 0) || !(targetBytes > 0) || !(width > 0) || !(height > 0)) return null;
  // 4 % of the size is left to the container and to the encoder overshooting its target.
  const totalKbps = targetBytes * 8 / 1000 / duration * 0.96;
  const audioKbps = !hasAudio ? 0 : totalKbps > 1000 ? 128 : totalKbps > 400 ? 96 : 64;
  const videoKbps = Math.floor(totalKbps - audioKbps);
  if (videoKbps < 100) return null;
  const holds = (w: number, h: number) => videoKbps * 1000 / (w * h * (fps || 30)) >= MIN_BPP;
  if (holds(width, height)) return { videoKbps, audioKbps, width, height };
  const short = Math.min(width, height);
  const even = (value: number) => Math.max(2, Math.round(value / 2) * 2);
  for (const step of STEPS.filter(step => step < short)) {
    const scale = step / short, w = even(width * scale), h = even(height * scale);
    if (holds(w, h)) return { videoKbps, audioKbps, width: w, height: h };
  }
  return null;
}

/** `video.mp4` → `video.25MB.mp4`. */
export function compressedPath(path: string, targetMB: number): string {
  const dot = path.lastIndexOf(".");
  return `${path.slice(0, dot)}.${targetMB}MB${path.slice(dot)}`;
}

/**
 * Writes a copy of the exported file that weighs at most `targetMB`. Never fails the export: the result says what
 * was done, and the original file is never touched.
 */
export async function compressToSize(binary: string | undefined, path: string, targetMB: number,
  info: { width: number; height: number; fps: number | null; duration: number | null; audio: string | null }): Promise<ExportCompressed> {
  const target = targetMB * MB;
  if (!binary) return { status: "failed", targetMB, note: "FFmpeg is not configured, so the file was not compressed." };
  if (!/\.(mp4|mov)$/i.test(path)) return { status: "unsupported", targetMB, note: "Only MP4 and MOV exports are compressed to a size." };
  const size = await stat(path).then(entry => entry.size, () => 0);
  if (size && size <= target) return { status: "already", path, size, targetMB, note: `The file already weighs ${(size / MB).toFixed(1)} MB, under ${targetMB} MB: nothing was done.` };
  const plan = compressPlan(info.duration ?? 0, target, info.width, info.height, info.fps ?? 30, !!info.audio);
  if (!plan) return { status: "too-small", targetMB, note: `${targetMB} MB is too little for ${info.duration?.toFixed(1) ?? "?"} s of video: the picture would fall apart. Trim the video or allow more MB.` };
  const out = compressedPath(path, targetMB);
  const log = join(tmpdir(), `syka-compress-${randomUUID()}`);
  const scale = plan.height !== info.height ? ["-vf", `scale=${plan.width}:${plan.height}:flags=lanczos`] : [];
  const encode = async (videoKbps: number) => {
    const video = ["-c:v", "libx264", "-preset", "medium", "-b:v", `${videoKbps}k`, "-passlogfile", log, ...scale];
    const first = await ffmpeg(binary, ["-y", "-i", path, "-map", "0:v:0", ...video, "-pass", "1", "-an", "-f", "null", process.platform === "win32" ? "NUL" : "/dev/null"]);
    if (first.code !== 0) return null;
    const sound = plan.audioKbps ? ["-map", "0:a:0?", "-c:a", "aac", "-b:a", `${plan.audioKbps}k`] : ["-an"];
    const second = await ffmpeg(binary, ["-y", "-i", path, "-map", "0:v:0", ...video, "-pass", "2", ...sound, "-movflags", "+faststart", out]);
    return second.code === 0 ? stat(out).then(entry => entry.size, () => null) : null;
  };
  try {
    let videoKbps = plan.videoKbps;
    let written = await encode(videoKbps);
    // x264 can land a few percent over its target on short or very still videos: one more pass aiming lower.
    if (written && written > target) { videoKbps = Math.floor(videoKbps * 0.88); written = await encode(videoKbps); }
    if (!written) return { status: "failed", targetMB, note: "FFmpeg could not compress the file; the original export is untouched." };
    const scaled = plan.height !== info.height ? ` and brought down to ${plan.width}×${plan.height} so the picture holds` : "";
    return { status: written <= target ? "compressed" : "failed", path: out, size: written, targetMB, videoKbps, audioKbps: plan.audioKbps, width: plan.width, height: plan.height,
      note: written <= target
        ? `A copy weighing ${(written / MB).toFixed(1)} MB (under ${targetMB} MB) is at ${out}: picture at ${videoKbps} kbps${scaled}. The original export is untouched.`
        : `The copy came out at ${(written / MB).toFixed(1)} MB, still over ${targetMB} MB. Allow a little more or trim the video.` };
  } catch (error) {
    return { status: "failed", targetMB, note: `The file could not be compressed: ${error instanceof Error ? error.message.slice(0, 160) : "unknown error"}` };
  } finally {
    for (const suffix of ["-0.log", "-0.log.mbtree", "-0.log.temp", "-0.log.mbtree.temp"]) await rm(`${log}${suffix}`, { force: true }).catch(() => {});
  }
}
