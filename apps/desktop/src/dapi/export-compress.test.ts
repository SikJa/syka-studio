/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { describe, expect, it } from "vitest";
import { compressPlan, compressedPath } from "./export-compress";

describe("compress to a size", () => {
  it("spreads the size over the length, leaving room for the container and the sound", () => {
    // 60 s in 25 MB: 3200 kbps in all, 4 % kept back, 128 kbps of sound.
    expect(compressPlan(60, 25_000_000, 1920, 1080, 30, true)).toEqual({ videoKbps: 3072, audioKbps: 128, width: 1920, height: 1080 });
    expect(compressPlan(60, 25_000_000, 1920, 1080, 30, false)?.audioKbps).toBe(0);
  });

  it("scales the picture down, keeping its shape, only when the bits would not hold it", () => {
    // 3 minutes of vertical video in 10 MB: about 300 kbps of picture, too few for 1080×1920.
    const plan = compressPlan(180, 10_000_000, 1080, 1920, 30, true)!;
    expect(plan.height).toBeLessThan(1920);
    expect(plan.width % 2 + plan.height % 2).toBe(0);
    expect(plan.width / plan.height).toBeCloseTo(1080 / 1920, 2);
  });

  it("refuses a size the picture cannot survive", () => {
    expect(compressPlan(600, 2_000_000, 1920, 1080, 30, true)).toBeNull();
    expect(compressPlan(0, 25_000_000, 1920, 1080, 30, true)).toBeNull();
  });

  it("writes the copy beside the export, never over it", () => {
    expect(compressedPath("E:/Proyecto/02 Finales/escena.mp4", 25)).toBe("E:/Proyecto/02 Finales/escena.25MB.mp4");
  });
});
