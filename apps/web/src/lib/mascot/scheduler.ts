/**
 * One animation loop for every mascot on screen, instead of one per mascot. Each subscriber says how often it
 * wants to be drawn; when several are visible at once, they all slow down together so the total stays bounded.
 */
type Sub = { run: (now: number) => void; interval: () => number; last: number };
const subs = new Set<Sub>();
let frame = 0;
/** More mascots than this at once share the budget of this many. */
const FULL_SPEED_FOR = 3;

function loop(now: number) {
  frame = 0;
  const slow = subs.size > FULL_SPEED_FOR ? subs.size / FULL_SPEED_FOR : 1;
  for (const sub of [...subs]) if (now - sub.last >= sub.interval() * slow) { sub.last = now; sub.run(now); }
  if (subs.size) frame = requestAnimationFrame(loop);
}

/** Starts calling `run`; returns the function that stops it. Nothing runs while there are no subscribers. */
export function subscribeMascotFrames(run: (now: number) => void, interval: () => number): () => void {
  const sub: Sub = { run, interval, last: 0 };
  subs.add(sub);
  if (!frame) frame = requestAnimationFrame(loop);
  return () => { subs.delete(sub); };
}
export const activeMascotFrames = () => subs.size;
