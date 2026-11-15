# `<html>`

An element whose children are **real HTML**: the browser lays them out at the element's box size and the result is drawn into the box via the [html-in-canvas](https://github.com/WICG/html-in-canvas) API. The Diffusion Studio app ships with this API enabled, so `<html>` is always available — reach for it liberally. It is the recommended way to build motion graphics, overlays, and any UI-heavy content: styled cards, tables, code blocks, flex/grid layouts — anything painful to assemble from `<rect>` and `<text>`.

Driving the markup with an [anime.js](https://animejs.com) timeline is **recommended** — it keeps the animation frame-accurate: build the timeline with `autoplay: false`, then `seek` it from the [`useTicker`](./lifecycle.md#useticker) playhead so it follows scrubbing and exports rather than the wall clock. anime.js works in milliseconds, so the playhead is scaled by 1000 on the way into `seek`.

```tsx
import { createTimeline, type Timeline } from "animejs";
import { useTicker } from "@diffusionstudio/jsx";
import { createEffect, onMount } from "solid-js";

export default function Intro() {
  const { time } = useTicker();
  let index!: HTMLSpanElement;
  let label!: HTMLSpanElement;
  let tl!: Timeline;

  // anime.js resolves targets at tween creation and refs are only assigned
  // during render, so build the timeline in onMount — it runs before the
  // effect below.
  onMount(() => {
    tl = createTimeline({ autoplay: false })
      .add(index, { opacity: { from: 0, to: 1 }, x: { from: -24, to: 0 }, ease: "outQuad", duration: 400 }, 0)
      .add(label, { opacity: { from: 0, to: 1 }, ease: "outQuad", duration: 400 }, 200);
  });

  createEffect(() => tl.seek(time() * 1000));

  return (
    <stage camera={[0.7, 0, 0, 0.7, 90, 270]}>
      <scene name="Intro" width={800} height={120} active>
        <html x={50} y={5} width={700} height={110} cornerRadius={24} end={32}>
          <div style={`display:flex;align-items:center;gap:16px;height:100%;
                       background:#111;color:#fff;font:500 40px Inter;padding:0 32px;`}>
            <span ref={index} style="color:#7c9cff;">01</span>
            <span ref={label}>Introduction</span>
          </div>
        </html>
      </scene>
    </stage>
  );
}
```

Prefer this timeline over hand-animating styles: keep the markup static and let the paused anime.js timeline own every moving value, so one `seek` keeps the whole host frame-accurate. A static `style` may be a plain string, but one spanning multiple lines has to be a template literal in braces (`style={`…`}`), as above. Reach for a derived style only for values the timeline does not drive, and write it as a **style object** (`style={{ color: c() }}`) rather than interpolating the signal into a style string, so each property updates independently.

The `<html>` box carries all [common props](./elements.md#common-props). Its paint child form, [`<htmlPaint>`](./paints.md), draws the same reactive HTML onto any existing filled geometry; `<html>` is just a `<rect>` that carries one.

## Reactivity

The children are part of the project's Solid graph: signals in attributes and text update the live DOM, and the drawn content follows on the next frame. A mounted project stays live, so the graph keeps running and `useTicker` or timers can drive the markup:

```tsx
const [count, setCount] = createSignal(0);
setInterval(() => setCount((c) => c + 1), 1000);

<html width={400} height={200}>
  <div style="font:700 96px Inter;color:#fff;">{count()}</div>
</html>
```

## Images

`<img>` takes the same sources as a composition [`src`](./media.md): a path, an asset id, a URL, or a [`generate.*`](./generate.md) ref. The host resolves them exactly as it does for [`<image>`](./image.md)

## Props

`<html>` takes all [common props](./elements.md#common-props). `<htmlPaint>` takes:

| Prop | Type | Default | Meaning |
| ---- | ---- | ------- | ------- |
| `opacity` | `number` | `1` | Paint opacity, `0`-`1`. |

Like all paints, `<htmlPaint>` stacks with siblings in document order and clips to the parent's box (including `cornerRadius`).

## Persistence and export

The module is re-executed in every context: on reload, export, and [`capture`](../tools/capture.md) the engine re-executes it and rebuilds the DOM content in that context. Exports wait for the browser's rendering update before sampling each frame, so the drawn HTML appears in the output; ticker-driven signals follow the playhead and animate frame-accurately. This assumes the module's structure is deterministic (`Math.random()`/`Date.now()` must not decide the shape of the tree).

## Requirements and limitations

- `<audio>` and `<video>` tags are rejected: media doesn't play under a paint host. Use the [`<audio>`](./audio.md) and [`<video>`](./video.md) composition elements, which own playback and the timeline. `<canvas>` is rejected too — its pixels don't survive the rasterization; use [`<surface>`](./surface-paint.md).
- **Composition elements cannot appear inside HTML content, and DOM elements cannot appear outside it.** Both are errors at mount, naming which way round it went.
- This includes `<keyframeTrack>`: place native tracks beside the `<html>` inside a composition `<group>` and animate that group. The HTML child's start/end then use the group's local time; `useTicker` still supplies the scene clock. Animate inner DOM detail with that clock or a paused anime.js timeline.
- Pointer and media event handlers on the DOM children are ignored: the subtree is rasterized into the canvas, not interacted with. Styles, classes, attributes, `innerHTML` and `textContent` all apply and are reactive.
- **`<html>` is sourceless, so with no `end` it defaults to a 16-second duration and disappears after 16 s** — a silent cutoff with no error.
- **Nested groups render whole, from Electron 44.** A fading, filtered, masked or scaled ancestor whose descendants carry their own `transform` or `opacity` draws complete: split text that keeps a per-letter `transform`, cards inside a fading panel, a scaled group of rows. Up to Chromium 150 (Electron 43) the rasterizer left such a group out of the box's paint record whenever its children did not fit one compositor layer, so the box drew without it, or with nothing but what was painted after it, and in the live editor the dropped subtree could paint at the stage's top-left corner, untransformed. That was the engine (Chromium issues 519251256 and 522872457), not the composition: `clearProps`, fading the children instead, or an overlay on top were workarounds and are no longer needed. `node scripts/qa-html-paint-groups.mjs` checks the installed Electron.
- **`backface-visibility: hidden` can crash the renderer.** From Chromium 152, a hidden backface above (or on) a fading, scaled or filtered group that has a 3D-transformed child (`rotateX`, `rotateY`, `translateZ`, `translate3d`) takes the whole renderer down, not one frame. Keep it out of `<html>` content; for a card that flips, hide the back face with `opacity` or `visibility` by angle.
- **`scale`, clips and filters render.** On Chromium 152 captures `scale()` at any level, an `overflow:hidden` mask under a scaled ancestor, `clip-path`, `filter: blur()`, 3D transforms with `perspective`, and animated SVG strokes all rasterize correctly.
