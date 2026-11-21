/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// What a social app covers on a vertical video: its buttons, caption and bars. Drawn over the active scene while
// editing, never into captures or exports. Areas as published for 1080×1920 ads (TikTok, Instagram Reels, YouTube
// Shorts, gathered by Opus Motion's safe zone checker on 2026-11-21); organic posts show a similar interface, but the
// exact areas vary with the app version, the caption's length and the phone.

import { trait } from 'koota';
import { Computed, entityQuad, getActiveEntity } from '@diffusionstudio/runtime';

import type { World } from 'koota';

export type SafeZonePlatform = 'tiktok' | 'reels' | 'shorts';
/** A covered area in shares of the frame: left, top, width, height. */
type Area = [number, number, number, number];
/** A corner of the area left clear, in shares of the frame. */
type Corner = [number, number];

const W = 1080, H = 1920;
const px = (x: number, y: number, w: number, h: number): Area => [x / W, y / H, w / W, h / H];
const pt = (x: number, y: number): Corner => [x / W, y / H];

export const SAFE_ZONES: Record<SafeZonePlatform, { label: string; covered: Area[]; clear: Corner[] }> = {
  tiktok: { label: 'TikTok', covered: [
    px(0, 0, W, 240), px(0, H - 660, W, 660), px(0, 240, 120, H - 900), px(W - 120, 240, 120, 600),
    // The column of like, comment and share buttons, from 840 px down.
    px(W - 180, 840, 180, H - 660 - 840),
  ], clear: [pt(120, 240), pt(W - 120, 240), pt(W - 120, 840), pt(W - 180, 840), pt(W - 180, H - 660), pt(120, H - 660)] },
  reels: { label: 'Instagram Reels', covered: [[0, 0, 1, 0.14], [0, 0.65, 1, 0.35], [0, 0.14, 0.06, 0.51], [0.94, 0.14, 0.06, 0.51]],
    clear: [[0.06, 0.14], [0.94, 0.14], [0.94, 0.65], [0.06, 0.65]] },
  shorts: { label: 'YouTube Shorts', covered: [px(0, 0, W, 288), px(0, H - 672, W, 672), px(0, 288, 48, H - 960), px(W - 192, 288, 192, H - 960)],
    clear: [pt(48, 288), pt(W - 192, 288), pt(W - 192, H - 672), pt(48, H - 672)] },
};

/** Which platform's covered areas the preview shows; none by default. */
export const SafeZones = trait({ platform: null as SafeZonePlatform | null });

export function safeZonePlatform(world: World): SafeZonePlatform | null {
  return world.has(SafeZones) ? world.get(SafeZones)!.platform : null;
}

export function setSafeZonePlatform(world: World, platform: SafeZonePlatform | null): void {
  if (world.has(SafeZones)) world.set(SafeZones, { platform });
  else world.add(SafeZones({ platform }));
}

type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Shades what the chosen app covers on the active scene, when it is vertical, and outlines what stays clear. */
export function drawSafeZones(world: World, ctx: Ctx2D, resolution: number): void {
  const platform = safeZonePlatform(world);
  const scene = platform ? getActiveEntity(world) : undefined;
  const size = scene?.get(Computed);
  if (!platform || !scene || !size || !(size.height > size.width)) return;
  const [topLeft, topRight, , bottomLeft] = entityQuad(world, scene);
  // A share of the frame to a canvas point, following the scene through pan, zoom and rotation.
  const at = (u: number, v: number) => ({
    x: topLeft.x + u * (topRight.x - topLeft.x) + v * (bottomLeft.x - topLeft.x),
    y: topLeft.y + u * (topRight.y - topLeft.y) + v * (bottomLeft.y - topLeft.y),
  });
  const trace = (u: number, v: number, w: number, h: number) => {
    const corners = [at(u, v), at(u + w, v), at(u + w, v + h), at(u, v + h)];
    ctx.moveTo(corners[0]!.x, corners[0]!.y);
    for (const corner of corners.slice(1)) ctx.lineTo(corner.x, corner.y);
    ctx.closePath();
  };
  const zone = SAFE_ZONES[platform];
  ctx.save();
  ctx.resetTransform();
  ctx.beginPath();
  for (const [u, v, w, h] of zone.covered) trace(u, v, w, h);
  ctx.fillStyle = 'rgba(244, 53, 53, 0.22)';
  ctx.fill('nonzero');
  // Only the edge of what stays clear is outlined: the covered areas overlap, and their own edges would cross it.
  ctx.beginPath();
  zone.clear.forEach(([u, v], index) => { const point = at(u, v); if (index) ctx.lineTo(point.x, point.y); else ctx.moveTo(point.x, point.y); });
  ctx.closePath();
  ctx.strokeStyle = 'rgba(244, 53, 53, 0.75)';
  ctx.lineWidth = resolution;
  ctx.setLineDash([4 * resolution, 4 * resolution]);
  ctx.stroke();
  ctx.setLineDash([]);
  const label = at(0.03, 0.02);
  ctx.font = `600 ${11 * resolution}px Inter, sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.textBaseline = 'top';
  ctx.fillText(zone.label, label.x, label.y);
  ctx.restore();
}
