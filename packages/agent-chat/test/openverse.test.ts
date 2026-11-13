/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

import { describe, expect, it } from 'vitest';
import { choose, parseOpenverse, type Heard } from '../src/host/openverse';

const row = (over: Record<string, unknown>) => ({ id: 'abc12345-0000', title: 'Deep Whoosh', creator: 'someone', license: 'cc0', license_version: '1.0', license_url: 'https://creativecommons.org/publicdomain/zero/1.0/', foreign_landing_url: 'https://freesound.org/s/1/', url: 'https://cdn.freesound.org/previews/1/1-hq.mp3', duration: 3155, provider: 'freesound', attribution: '"Deep Whoosh" by someone', ...over });

describe('Openverse as a source of real sounds', () => {
  it('keeps only candidates with a direct file, a usable licence and a sane length', () => {
    const found = parseOpenverse({ results: [row({}), row({ id: 'nc', license: 'by-nc' }), row({ id: 'long', duration: 40_000 }), row({ id: 'nofile', url: '' }), row({ id: 'by', license: 'by', license_version: '4.0' })] }, 'sfx');
    expect(found.map(item => item.id)).toEqual(['abc12345-0000', 'by']);
    expect(found[0]).toMatchObject({ title: 'Deep Whoosh', license: 'CC0 1.0', seconds: 3.16 });
    expect(parseOpenverse({ results: [row({ duration: 40_000 })] }, 'music')).toHaveLength(1);
    expect(parseOpenverse(null, 'sfx')).toEqual([]);
  });
  it('keeps the best by ear and drops what does not match or sounds synthesized', () => {
    const heard: Heard[] = [
      { path: 'a', z: 2.4, verdict: 'weak', p_real: 0.9, realness: 'real or pro-produced' },
      { path: 'b', z: 5.1, verdict: 'strong', p_real: 0.05, realness: 'likely code-synthesized' },
      { path: 'c', z: 4.2, verdict: 'strong', p_real: 0.8, realness: 'real or pro-produced' },
      { path: 'd', z: 0.3, verdict: 'no match', sounds_most_like: 'rain', p_real: 0.9, realness: 'real or pro-produced' },
    ];
    const sfx = choose(heard, 'sfx', 1);
    expect(sfx.kept.map(item => item.path)).toEqual(['c']);
    expect(sfx.dropped.map(item => item.path)).toEqual(['b', 'a', 'd']);
    expect(sfx.dropped[0]!.why).toContain('sintetizado');
    expect(sfx.dropped[2]!.why).toContain('rain');
    // Produced music is not thrown out for sounding produced.
    expect(choose(heard, 'music', 3).kept.map(item => item.path)).toEqual(['b', 'c', 'a']);
  });
});
