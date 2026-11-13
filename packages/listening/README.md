# Listening

Syka's ear, in Node. Three questions about sound, answered on the machine, on the CPU:

| Question | Command | What comes back |
|---|---|---|
| Does this sound match this description? | `rank` | A calibrated score per file (z), a verdict (strong, plausible, weak, no match) and what the sound is closest to |
| Does it sound recorded or made by code? | `realness` | `p_real` per file, per 4 s window on long files, with the pure-tone rule |
| Is the sound of this film at the level of professional launch films? | `critique` | A scorecard of 23 scored metrics against seven reference films, a verdict, and the fixes to make, most important first, with timestamps |

It is a port of [Earshot](https://github.com/Leonxlnx/earshot) (MIT, Copyright (c) 2026 Leon Lin): the same method, the same data files (`data/`), the same models in their ONNX conversions, without Python or PyTorch.

## Agreement with the original

Measured on 2026-11-12 against Earshot 0.4.1 on the same files:

- **Match**: 48 library sounds and 12 descriptions (288 pairs). With 16-bit weights (the default) the mean difference of z is 0.001, 287 of 288 verdicts are the same and the first place is the same in 12 of 12 rankings.
- **Critique**: five films of 12 to 43 s. The verdict, the score and the list of fixes are the same in all five; 167 of 170 metric values are identical, and the other three are `p_real` differing by 0.007 at most.
- **Speed**: a critique takes 8 to 26 s here; the original took 15 to 174 s on the same films.

## What is not ported

- Scoring one of the seven reference films against the other six.
- `describe`, `search`, `timeline`, `sheet`, `compare` and the gallery.

## Parts

- `signal.mjs`: measurements with no models. BS.1770 loudness, true peak, spectrum, onsets, beats, picture changes.
- `match.mjs`: the calibrated match and real-or-synthesized, on CLAP.
- `matcher.mjs`: which sound answers each cut (an attack, a whoosh that peaks on it, a level peak, or nothing). Against the original on five films: the same verdict for 22 of 22 cuts and the same 481 sound events.
- `critique.mjs`: what is measured of a film, how it is judged, what it says.
- `cli.mjs`: the command Syka's agent host runs.

## Models

Fetched once by the install step (`SYKA_LISTEN_DOWNLOAD=1 node cli.mjs download`), never while listening:

| Model | License | Size |
|---|---|---|
| `Xenova/larger_clap_general` (ONNX of `laion/larger_clap_general`), text and audio halves, 16-bit | Apache-2.0 | 394 MB |
| `Xenova/ast-finetuned-audioset-10-10-0.4593` (ONNX of MIT's AST), 8-bit | BSD-3-Clause | 87 MB |

ffmpeg and ffprobe decode and resample (`FFMPEG`, `FFPROBE`); ffmpeg needs libsoxr.
