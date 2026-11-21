/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// The loudness of a file an agent exported. A mix is built sound by sound and nothing in the render sets its final
// level: measured on 2026-11-11 and 12, the videos made in Syka came out at -23 to -27 LUFS, some ten decibels under
// what plays next to them on the web. After the export the file is measured (BS.1770, ffmpeg's loudnorm) and, when
// it sits outside the web range, its sound is brought to -14 LUFS with one gain for the whole file and a limiter
// at -1 dBTP: the balance of the mix is not touched, the picture is copied as it is.

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { rename, rm, stat } from "node:fs/promises";
import { join } from "node:path";

export type Loudness = { integratedLufs: number; truePeakDb: number };
export type ExportLoudness = { status: "kept" | "normalized" | "silent" | "no-audio" | "unmeasured"; remix?: boolean; integratedLufs?: number; truePeakDb?: number; before?: Loudness; gainDb?: number; note: string };

export type ExportSound = { verdict: string; score: number | null; fixFirst: string[]; tips: string[]; note: string };

/**
 * The critique of the exported sound, by Syka's listening engine (packages/listening, installed under the tools
 * folder). Measured on 2026-11-13: in three productions out of three the assistant had the tool and did not call it,
 * and delivered saying it had not listened. So the file is listened to here, by itself, and the fixes come back
 * with the export. Null when the engine is not installed or fails: the export never depends on it.
 */
/**
 * The sound critique of an exported file. With `composedMusic` (the project's music was written here to the video's
 * moments), sounding synthesized is the choice, not a defect: the realness point becomes a tip, so no agent swaps a
 * composed bed for an amateur loop to please it. The music of the video that won the blind test also read as synthesized.
 */
export async function exportSound(binary: string | undefined, path: string, env: NodeJS.ProcessEnv = process.env, composedMusic = false): Promise<ExportSound | null> {
  const dir = env.SYKA_LISTEN_DIR || (env.SYKA_RUNTIME_ROOT && join(env.SYKA_RUNTIME_ROOT, "tools", "listening"));
  const cli = dir && join(dir, "cli.mjs");
  if (!cli || !binary || !existsSync(cli) || !existsSync(join(dir, "node_modules", "@huggingface", "transformers"))) return null;
  return new Promise(done => {
    const child = spawn(env.SYKA_LISTEN_NODE || process.execPath, [cli, "critique", JSON.stringify({ file: path })], { windowsHide: true, stdio: ["ignore", "pipe", "ignore"], env: { ...env, ELECTRON_RUN_AS_NODE: "1", FFMPEG: binary, SYKA_LISTEN_DOWNLOAD: "0" } });
    let out = "";
    const timer = setTimeout(() => child.kill(), 180_000);
    child.stdout.on("data", chunk => { out = (out + String(chunk)).slice(-400_000); });
    child.once("error", () => { clearTimeout(timer); done(null); });
    child.once("close", () => {
      clearTimeout(timer);
      try {
        const report = JSON.parse(out) as { error?: string; verdict?: string; score?: number | null; actions?: { weight: string; metric: string; action: string }[]; tips?: string[] };
        if (report.error || !report.verdict || report.verdict === "n.a.") { done(null); return; }
        // The level is already corrected by the export itself: that fix is not handed back as work to do.
        const fixes = (report.actions ?? []).filter(item => item.metric !== "lufs_i" && item.metric !== "true_peak" && !(composedMusic && item.metric === "p_real"));
        const composedTip = composedMusic && (report.actions ?? []).some(item => item.metric === "p_real") ? ["The music reads as synthesized, as composed music does here: keep it unless the person asks for a recorded track."] : [];
        done({ verdict: report.verdict, score: report.score ?? null, fixFirst: fixes.slice(0, 6).map(item => `[${item.weight}] ${item.action}`), tips: [...composedTip, ...(report.tips ?? [])].slice(0, 3),
          note: fixes.some(item => item.weight === "critical" || item.weight === "major")
            ? "This is the sound of the file you just exported, listened to and compared with professional launch films. Fix the critical and major ones in the project and export again; if one does not apply to this kind of piece (a talking clip is not a launch film), say which and why. The person still listens."
            : "This is the sound of the file you just exported, listened to and compared with professional launch films: nothing critical or major. The person still listens." });
      } catch { done(null); }
    });
  });
}

/** The web range the critique of sound uses: quieter than -16 plays low next to others, louder than -9 gets turned down. */
/** From this lift on, the mix is sent back to be fixed in the project instead of being left to the master. */
export const REMIX_FROM_DB = 6;
export const WEB_RANGE = { low: -16, high: -9, target: -14, ceilingDb: -1 };

export function ffmpeg(binary: string, args: string[], timeoutMs = 600_000): Promise<{ code: number | null; stderr: string }> {
  return new Promise((done, fail) => {
    const child = spawn(binary, ["-nostdin", "-hide_banner", ...args], { windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    const timer = setTimeout(() => child.kill(), timeoutMs);
    child.stderr.on("data", chunk => { stderr = (stderr + String(chunk)).slice(-200_000); });
    child.once("error", error => { clearTimeout(timer); fail(error); });
    child.once("close", code => { clearTimeout(timer); done({ code, stderr }); });
  });
}

/** Reads what loudnorm printed after measuring a file. Null when there was no audio to measure. */
export function parseLoudness(stderr: string): Loudness | null {
  const block = stderr.match(/\{[^{}]*"input_i"[^{}]*\}/g)?.at(-1);
  if (!block) return null;
  const values = JSON.parse(block) as Record<string, string>;
  const integratedLufs = Number(values.input_i), truePeakDb = Number(values.input_tp);
  return Number.isFinite(integratedLufs) ? { integratedLufs, truePeakDb: Number.isFinite(truePeakDb) ? truePeakDb : -70 } : { integratedLufs: -70, truePeakDb: -70 };
}

async function measure(binary: string, path: string): Promise<Loudness | null> {
  const run = await ffmpeg(binary, ["-i", path, "-vn", "-af", "loudnorm=print_format=json", "-f", "null", "-"]);
  return /matches no streams|does not contain any stream|Output file .* does not contain/i.test(run.stderr) && !run.stderr.includes('"input_i"') ? null : parseLoudness(run.stderr);
}

/** What is done to a mix measured at `integratedLufs`: nothing inside the web range, else the gain that brings it to the target. */
export function gainFor(integratedLufs: number): number | null {
  return integratedLufs >= WEB_RANGE.low && integratedLufs <= WEB_RANGE.high ? null : Math.round((WEB_RANGE.target - integratedLufs) * 10) / 10;
}

/**
 * Measures an exported file and, unless `mode` is "keep", brings its sound into the web range. Never fails the
 * export: when anything goes wrong the file stays as it was rendered and the result says it was not measured.
 */
export async function exportLoudness(binary: string | undefined, path: string, mode: "web" | "keep" = "web"): Promise<ExportLoudness> {
  if (!binary) return { status: "unmeasured", note: "FFmpeg is not configured, so the loudness of the file was not measured." };
  try {
    const before = await measure(binary, path);
    if (!before) return { status: "no-audio", note: "The file has no sound." };
    if (before.integratedLufs <= -69) return { status: "silent", ...before, note: "The file has an audio track but it is silent: nothing sounds in this export." };
    const gainDb = gainFor(before.integratedLufs);
    if (gainDb === null || mode === "keep") return { status: "kept", ...before, note: gainDb === null ? "Inside the web range (-16 to -9 LUFS): left as mixed." : `Left as mixed because loudness is "keep"; it is ${Math.abs(gainDb)} dB ${gainDb > 0 ? "under" : "over"} the web level of ${WEB_RANGE.target} LUFS.` };
    const extension = path.slice(path.lastIndexOf(".")), temp = `${path}.loudness${extension}`;
    const codec = /\.(webm|ogg)$/i.test(path) ? ["-c:a", "libopus", "-b:a", "160k"] : ["-c:a", "aac", "-b:a", "192k"];
    // The limiter works on samples and the encoder overshoots them: measured, a limit at -1 dB left true peaks at
    // -0.6 and 0.0 dBTP once encoded to AAC. One decibel lower keeps the encoded file under the ceiling.
    const limit = (10 ** ((WEB_RANGE.ceilingDb - 1) / 20)).toFixed(3);
    const render = async (gain: number) => {
      const run = await ffmpeg(binary, ["-y", "-i", path, "-map", "0", "-c:v", "copy", "-af", `volume=${gain}dB,alimiter=limit=${limit}:level=false:attack=5:release=50`, ...codec, temp]);
      return run.code === 0 && await stat(temp).then(info => info.size > 0, () => false) ? measure(binary, temp) : null;
    };
    let applied = gainDb, after = await render(applied);
    // A mix with tall peaks loses level in the limiter: what it lost is given back once, from the original again.
    if (after && gainDb > 0 && after.integratedLufs < WEB_RANGE.target - 1.5) { applied = Math.round((gainDb + WEB_RANGE.target - after.integratedLufs) * 10) / 10; after = await render(applied); }
    if (!after) { await rm(temp, { force: true }); return { status: "kept", ...before, note: "The level could not be corrected (FFmpeg failed): the file is as mixed." }; }
    await rename(temp, path);
    const held = Math.round((before.integratedLufs + applied - after.integratedLufs) * 10) / 10;
    // A master lift this large is a patch: the file plays at the right level, but a mix built this low has its bed far
    // under its hits and the limiter flattens what stood out. The mix itself is to be fixed, in the project.
    const remix = applied >= REMIX_FROM_DB || held >= 3;
    return { status: "normalized", ...(remix ? { remix: true } : {}), ...after, before, gainDb: applied, note: `${remix ? `FIX THE MIX IN THE PROJECT AND EXPORT AGAIN: it came out ${Math.abs(applied)} dB too low. Raise the music or bed (volume is in dB) until the mix sits near ${WEB_RANGE.target} LUFS by itself, and bring the loudest hits down toward it; this file was levelled so it can be heard meanwhile. ` : ""}`+`The mix came out at ${before.integratedLufs} LUFS, outside the web range, so the whole sound was ${applied > 0 ? "raised" : "lowered"} ${Math.abs(applied)} dB, with a limiter that keeps the true peak near ${WEB_RANGE.ceilingDb} dBTP${held >= 3 ? ` and held back ${held} dB of peaks: the hits of this mix are much louder than its bed, so lower the loudest sounds or raise the music in the project for a cleaner result` : ""}. The balance between sounds was not changed and the picture was not re-encoded. Pass loudness: "keep" to leave a mix as it is.` };
  } catch (error) {
    return { status: "unmeasured", note: `The loudness could not be measured: ${error instanceof Error ? error.message.slice(0, 160) : "unknown error"}` };
  }
}
