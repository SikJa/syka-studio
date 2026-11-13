/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { describe, expect, it } from "vitest";
import { exportLoudness, gainFor, parseLoudness } from "./export-loudness";

describe("the loudness of an exported file", () => {
  it("reads what loudnorm measured, the last block when there are several", () => {
    const log = 'x\n{\n"input_i" : "-30.00",\n"input_tp" : "-9.00"\n}\n[Parsed_loudnorm_0 @ 0x] \n{\n\t"input_i" : "-25.03",\n\t"input_tp" : "-2.01",\n\t"input_lra" : "4.50"\n}\n';
    expect(parseLoudness(log)).toEqual({ integratedLufs: -25.03, truePeakDb: -2.01 });
    expect(parseLoudness("no audio here")).toBeNull();
    expect(parseLoudness('{ "input_i" : "-inf", "input_tp" : "-inf" }')).toEqual({ integratedLufs: -70, truePeakDb: -70 });
  });
  it("leaves a mix inside the web range and brings the others to -14 LUFS", () => {
    expect(gainFor(-14.8)).toBeNull();
    expect(gainFor(-16)).toBeNull();
    expect(gainFor(-9)).toBeNull();
    expect(gainFor(-25)).toBe(11);
    expect(gainFor(-17.5)).toBe(3.5);
    expect(gainFor(-6)).toBe(-8);
  });
  it("never fails the export: without FFmpeg it says the file was not measured", async () => {
    expect(await exportLoudness(undefined, "x.mp4")).toMatchObject({ status: "unmeasured" });
    expect(await exportLoudness("no-such-ffmpeg-binary", "x.mp4")).toMatchObject({ status: "unmeasured" });
  });
});
