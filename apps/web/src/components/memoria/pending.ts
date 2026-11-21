/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { createSignal } from "solid-js";

/** How many proposals wait in the memory's inbox; the sidebar shows it next to Memoria. */
export const [memoriaPendientes, setMemoriaPendientes] = createSignal(0);
