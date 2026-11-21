/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { describe, expect, it } from "vitest";
import { judgeDecode, readDecode } from "./export-verify";

// What FFmpeg 9 printed decoding a 2 s export of Syka (21/11/2026), trimmed of metadata.
const DECODED = [
  "[info] Input #0, mov,mp4,m4a,3gp,3g2,mj2, from 'fuentes.mp4':",
  "[info]   Duration: 00:00:02.01, start: 0.000000, bitrate: 348 kb/s",
  "[info]   Stream #0:0[0x1](und): Audio: aac (LC) (mp4a / 0x6134706D), 48000 Hz, stereo, fltp, 128 kb/s (default)",
  "[info]   Stream #0:1[0x2](und): Video: h264 (High) (avc1 / 0x31637661), yuv420p(tv, bt709, progressive), 1920x1080 [SAR 1:1 DAR 16:9], 212 kb/s, 30 fps, 30 tbr, 57600 tbn (default)",
  "[info] Output #0, null, to 'pipe:':",
  "[info]   Stream #0:1(und): Video: wrapped_avframe, yuv420p(tv, bt709, progressive), 1280x720 [SAR 1:1 DAR 16:9], q=2-31, 200 kb/s, 25 fps, 30 tbn (default)",
  "[info] frame=   30 fps=0.0 q=-0.0 size=N/A time=00:00:01.00 bitrate=N/A speed=20x\r[info] frame=   60 fps=0.0 q=-0.0 Lsize=N/A time=00:00:02.00 bitrate=N/A speed=24.3x",
].join("\n");

describe("export check", () => {
  it("reads the input streams, length and frames decoded, never the null output's", () => {
    expect(readDecode(DECODED)).toEqual({ width: 1920, height: 1080, fps: 30, duration: 2.01, frames: 60, video: "h264", audio: "aac", errors: [] });
  });

  it("passes a file that decodes whole at the size and length asked for", () => {
    const check = judgeDecode(readDecode(DECODED), { width: 1920, height: 1080, duration: 2 });
    expect(check.ok).toBe(true);
    expect(check.note).toMatch(/1920×1080 at 30 fps, 60 frames, h264, 2\.01 s, sound in aac/);
  });

  it("names a wrong size, a short file, missing frames and decode errors", () => {
    const short = DECODED.replace("00:00:02.01", "00:00:01.40").replace(/frame=\s+60/, "frame=   42")
      + "\n[h264 @ 0000021] [error] Invalid NAL unit size (1102 > 812).";
    const check = judgeDecode(readDecode(short), { width: 1080, height: 1920, duration: 2 });
    expect(check.ok).toBe(false);
    expect(check.problems).toEqual([
      expect.stringMatching(/decode errors \(1\): Invalid NAL unit size/),
      "The picture is 1920×1080, not the 1080×1920 asked for.",
      "The file lasts 1.40 s, not the 2.00 s of the scene.",
      "Only 42 of 60 frames decode: the end of the picture is missing or broken.",
    ]);
  });

  it("asks no picture of an audio-only export", () => {
    const audio = DECODED.split("\n").filter(line => !line.includes("Video:")).join("\n");
    expect(judgeDecode(readDecode(audio), { width: 0, height: 0, duration: 2 }).ok).toBe(true);
  });
});
