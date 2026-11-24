/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// A cover for the projects that have none on record (a project gets one when it closes in the editor): the desktop
// takes a frame of its newest final or of its raw material. Cards that mount together share one request.

import { MAIN_CHANNELS } from '@desktop/main-channels';
import { mainBridge } from '@/lib/ipc';
import { isDesktop } from '@/projects';

const known = new Map<string, Promise<string | undefined>>();
let batch: { dirs: string[]; resolve: (covers: Record<string, string>) => void; promise: Promise<Record<string, string>> } | null = null;

function request(dir: string): Promise<Record<string, string>> {
  if (!batch) {
    let resolve!: (covers: Record<string, string>) => void;
    const promise = new Promise<Record<string, string>>(done => { resolve = done; });
    const current = batch = { dirs: [] as string[], resolve, promise };
    queueMicrotask(() => {
      batch = null;
      mainBridge.call(MAIN_CHANNELS.SYKA_ESTILOS, { action: 'portadas', dirs: current.dirs })
        .then(result => current.resolve(result.portadas ?? {}), () => current.resolve({}));
    });
  }
  batch.dirs.push(dir);
  return batch.promise;
}

/** The fallback cover of the project in `dir` as a data URL, or undefined when its folder has nothing to show. */
export function projectPortada(dir: string): Promise<string | undefined> {
  if (!isDesktop() || !dir) return Promise.resolve(undefined);
  let found = known.get(dir);
  if (!found) { found = request(dir).then(covers => covers[dir]); known.set(dir, found); }
  return found;
}
