/** @jsxImportSource react */
/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// MetalFX links its WebGL program synchronously when it mounts: measured at
// 1.1 s of frozen window on launch. This stand-in shows the control at once
// with a flat surface and mounts the real effect when the window is idle,
// one effect per idle slot so several buttons never block together.
// It stays still (its frozen frame) until the pointer is on it or it has focus.

import { useEffect, useState, type ComponentProps } from "react";
import { MetalFx as RealMetalFx } from "metal-fx";

type Props = ComponentProps<typeof RealMetalFx> & {
  /** Keeps moving without the pointer (the send button: Sikora wants it always alive). */
  alwaysOn?: boolean;
};

const queue: Array<() => void> = [];
let draining = false;

const idle = (run: () => void) => {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(run, { timeout: 1500 });
  else setTimeout(run, 200);
};

function drain() {
  if (draining) return;
  draining = true;
  idle(() => {
    queue.shift()?.();
    draining = false;
    if (queue.length) drain();
  });
}

/** Resolves on an idle slot of its own; the returned function cancels it. */
export function whenIdleTurn(run: () => void): () => void {
  let live = true;
  const job = () => { if (live) run(); };
  queue.push(job);
  drain();
  return () => { live = false; const at = queue.indexOf(job); if (at >= 0) queue.splice(at, 1); };
}

export function MetalFx({ alwaysOn = false, ...props }: Props) {
  const [ready, setReady] = useState(false);
  // The metal only moves while the pointer is on the control or it has focus: every
  // instance animating all the time is what made it feel laggy (Sikora, 2026-11-07).
  const [active, setActive] = useState(false);
  useEffect(() => whenIdleTurn(() => setReady(true)), []);
  if (ready) {
    return (
      <span
        className="syka-metal-hover"
        style={{ display: "contents" }}
        onPointerEnter={() => setActive(true)}
        onPointerLeave={() => setActive(false)}
        onFocus={() => setActive(true)}
        onBlur={() => setActive(false)}
      >
        <RealMetalFx {...props} paused={props.paused || (!alwaysOn && !active)} />
      </span>
    );
  }
  const { className, variant, theme, borderRadius, children, style } = props;
  return (
    <div
      className={className ? `metal-fx-root ${className}` : "metal-fx-root"}
      data-variant={variant}
      data-theme={theme}
      data-metal-pending="true"
      style={{
        ...style,
        position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center",
        borderRadius, background: theme === "light" ? "#ffffff" : "#272727",
        color: theme === "light" ? "#1d1d1d" : "#f8f8f8",
      }}
    >
      <div className="metal-fx-content">{children}</div>
    </div>
  );
}
