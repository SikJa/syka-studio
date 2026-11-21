/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { declareFontFaces } from '../fonts/utils';

export function isHtmlInCanvasSupported(): boolean {
	return typeof CanvasRenderingContext2D !== 'undefined'
		&& 'drawElementImage' in CanvasRenderingContext2D.prototype;
}

/**
 * Resolves after the browser's next rendering update (style/layout/paint) has completed.
 */
export function nextRenderingUpdate(): Promise<void> {
	return new Promise(resolve => {
		// timeout in case requestAnimationFrame is not called
		const timeout = setTimeout(resolve, 250);

		requestAnimationFrame(() => {
			clearTimeout(timeout);
			setTimeout(resolve, 0);
		});
	});
}

/** How long an offline frame waits for the canvas to record a fresh paint. */
const PAINT_TIMEOUT_MS = 3000;

type PaintCanvas = HTMLCanvasElement & { requestPaint?: () => void };

/**
 * Resolves once `canvas` has recorded a fresh paint of its `layoutsubtree`
 * children, so drawElementImage draws this frame's DOM and not the last one.
 *
 * nextRenderingUpdate is not enough for that: a window without focus can be
 * held to about one rendering update per second, the 250 ms fallback fires
 * first, and the frame is sampled from the previous paint record. The
 * html-in-canvas `paint` event is the browser's own word that the record is
 * current, so the wait ends on it and the fallback only covers a paint that
 * never comes (a minimized window).
 */
export function nextCanvasPaint(canvas: HTMLCanvasElement): Promise<void> {
	const target = canvas as PaintCanvas;
	if (typeof target.requestPaint !== 'function' || !('onpaint' in target)) return nextRenderingUpdate();

	return new Promise(resolve => {
		const done = () => {
			clearTimeout(timer);
			target.removeEventListener('paint', done);
			resolve();
		};
		const timer = setTimeout(() => {
			console.warn(`HTML content was not repainted within ${PAINT_TIMEOUT_MS} ms; this frame may show the previous one.`);
			done();
		}, PAINT_TIMEOUT_MS);
		target.addEventListener('paint', done);
		target.requestPaint!();
	});
}

/** Resolve asynchronously loaded resources below an HTML paint root. */
export function whenHtmlReady(root: HTMLElement, timeInSeconds: number): Promise<void> {
	for (const animation of root.getAnimations({ subtree: true })) {
		if (animation.playState !== 'paused') animation.pause();
		animation.currentTime = timeInSeconds * 1000;
	}

	// Layout first: it starts loading the families this frame's text uses, so `ready` below waits for them
	// instead of the frame being drawn in a fallback font.
	declareFontFaces();
	void root.getBoundingClientRect();
	const pending: Promise<unknown>[] = [document.fonts.ready];
	for (const image of root.querySelectorAll('img')) {
		if (image.complete) continue;
		pending.push(image.decode().catch(() => undefined));
	}

	const canvas = root.parentElement;
	return Promise.all(pending).then(() => canvas instanceof HTMLCanvasElement
		? nextCanvasPaint(canvas)
		: nextRenderingUpdate());
}
