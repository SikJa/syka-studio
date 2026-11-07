/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { describe, expect, it } from 'vitest';
import { createRuntimeWorld } from '../world/create-world';
import { RenderSurface } from '../traits';
import { MAX_CAMERA_ZOOM } from '../constants';
import { getCamera } from '../queries/camera';
import { focusRect } from './camera';

function worldWithViewport(width: number, height: number) {
	const world = createRuntimeWorld('camera-fit-test');
	world.set(RenderSurface, { canvas: { width, height } as HTMLCanvasElement, resolution: 1 });
	return world;
}

describe('focusRect', () => {
	const scene = { x: 0, y: 0, width: 1280, height: 720 };

	it('keeps framing a small rect at 100% by default', () => {
		const world = worldWithViewport(3800, 2000);
		focusRect(world, scene, 28);
		expect(getCamera(world).a).toBe(1);
	});

	it('fills a large viewport when the fit may zoom past 100%', () => {
		const world = worldWithViewport(3800, 2000);
		focusRect(world, scene, 28, MAX_CAMERA_ZOOM);
		const { a, e, f } = getCamera(world);
		expect(a).toBeCloseTo((2000 - 56) / 720);
		expect(e + (scene.width / 2) * a).toBeCloseTo(1900);
		expect(f + (scene.height / 2) * a).toBeCloseTo(1000);
	});
});
