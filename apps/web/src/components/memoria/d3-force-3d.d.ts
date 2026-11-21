/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// d3-force-3d (MIT) ships no types; the two forces the memory graph uses.
declare module "d3-force-3d" {
  type Positional = { strength(value: number): Positional };
  export function forceX(x?: number): Positional;
  export function forceY(y?: number): Positional;
}
