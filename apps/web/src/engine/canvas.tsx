/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { onMount, type JSX } from 'solid-js';
import { useEngineContext } from './context';

/**
 * Mounts the engine onto a canvas sized to fill its container, and starts
 * the tick loop. Must render under an EngineProvider. Camera gestures are a
 * separate concern: render a CameraController alongside it.
 */
export function EngineCanvas(): JSX.Element {
	const engine = useEngineContext();
	let canvasRef!: HTMLCanvasElement;
	let containerRef!: HTMLDivElement;

	onMount(() => {
		engine.mount(canvasRef);
		engine.start();
	});

	return (
		<div ref={containerRef} class="relative size-full">
			{/* Keep the preview in its own compositor layer. Chromium can retain
			    a modal's occlusion even while this canvas's pixel buffer updates.
			    No readback, animation or change to the offline export is needed.
			    The 3D transform alone gives the layer. `backface-visibility: hidden`
			    must stay off this canvas: `<html>` roots are its children, and from
			    Chromium 152 a hidden backface above a fading, scaled or filtered group
			    with a 3D-transformed child crashes the renderer. */}
			<canvas ref={canvasRef} class="absolute inset-0" style={{ transform: 'translateZ(0)' }} />
		</div>
	);
}
