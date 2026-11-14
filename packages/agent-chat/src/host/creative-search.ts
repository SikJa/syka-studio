/** Offline intent matching. No embeddings, network calls or model tokens. */
const normalize = (text: string) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
const groups = [
  ['music','musica','musical','soundtrack','score','base','bed'],
  ['elegante','elegant','premium','luxury','lujo','delicado','refinado','minimal','ambient','suave','soft'],
  ['ambient','ambiente','atmosfera','atmospheric','calma','suave','soft','minimal'],
  ['warm','calido','calida','acustico','acoustic','organic','organico'],
  ['pulse','pulso','ritmico','ritmo','energetic','energia','electronico','tech'],
  ['glass','vidrio','cristal'], ['paper','papel','page','pagina'],
  ['metal','metalico','metallic'], ['wood','madera','wooden'],
  ['whoosh','barrido','swoosh','transicion','transition'],
  ['click','clic','pulsacion','press','tap'], ['impact','impacto','hit','golpe','land'],
  ['launch','lanzamiento','product','producto','promo'], ['logo','marca','brand'],
];
const stop = new Set(['para','con','una','uno','unos','las','los','del','que','hacer','video','the','and','for','with']);
const brandAliases: Record<string, string[]> = {
  anthropic: ['antropic'], claude: ['claude ai'], openai: ['open ai', 'chatgpt', 'chat gpt'],
  gemini: ['google gemini'], higgsfield: ['higgs field'], huggingface: ['hugging face'],
};
export function logoBrandKey(brand: string) {
  const key = normalize(brand).replace(/[^a-z0-9]/g, '');
  return key === 'hermesagent' ? 'hermes' : key === 'claudeai' ? 'claude' : key === 'googlegemini' ? 'gemini' : key;
}
/** Words that say what is wanted, not which brand: "claude logo", "ícono de figma". */
const LOGO_FILLER = new Set(['logo', 'logos', 'icon', 'icons', 'icono', 'iconos', 'svg', 'de', 'del', 'la', 'el', 'the', 'of', 'app', 'and', 'y']);
/** At most one letter added, dropped or changed: "gemnini", "cluade" (a swap counts as one). */
function nearlySame(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length === b.length && a[i + 1] === b[j] && a[i] === b[j + 1]) { i += 2; j += 2; continue; }
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}
/**
 * A logo is found by what the query contains, not by its exact name: several brands in one query ("codex
 * openai") find each of them, a part of the name ("claud", "googlegemini") or one typo finds the brand, and
 * words such as "logo" or "ícono" do not count. Requiring every word exactly returned nothing, and the agent
 * gave up on a logo the library has.
 */
export function logoScore(query: string, brand: string, searchable: string): number {
  const words = (normalize(query).match(/[\p{L}\p{N}]{2,}/gu) ?? []).filter(word => !LOGO_FILLER.has(word));
  // A query of filler words alone ("logo") is searched as written.
  if (!words.length) return oneLogoScore(query, brand, searchable);
  const whole = oneLogoScore(words.join(' '), brand, searchable);
  if (whole) return whole + (words.length > 1 ? 20 : 0);
  const key = logoBrandKey(brand), aliases = (brandAliases[key] ?? []).map(logoBrandKey);
  return Math.max(0, ...words.map(word => {
    const exact = oneLogoScore(word, brand, searchable);
    if (exact) return exact;
    const names = [key, ...aliases].filter(name => name.length >= 3);
    // A short brand inside a longer word ("lua" in "cluade") is a coincidence, not a match.
    if (word.length >= 3 && names.some(name => name.includes(word) || name.length >= 4 && word.includes(name))) return 8;
    return word.length >= 4 && names.some(name => nearlySame(word, name)) ? 6 : 0;
  }));
}
function oneLogoScore(query: string, brand: string, searchable: string) {
  const key = logoBrandKey(brand), aliases = brandAliases[key] ?? [];
  const score = resourceScore(query, searchable + ' ' + aliases.join(' '));
  if (!score || !query.trim()) return score;
  const q = normalize(query).replace(/[^a-z0-9]/g, '');
  return score + (key === q || aliases.some(alias => logoBrandKey(alias) === q) ? 30 : key.startsWith(q) ? 10 : 0);
}
export function featuredLogoRank(brand: string) {
  const order = ['anthropic', 'claude', 'gemini', 'openai', 'higgsfield', 'deepseek', 'grok', 'cursor', 'opencode', 'hermes', 'huggingface'];
  const index = order.indexOf(logoBrandKey(brand));
  return index < 0 ? 0 : 100 - index;
}
export function resourceScore(query: string, searchable: string, audio = false): number {
  const q = normalize(query).trim(), haystack = normalize(searchable);
  if (!q) return 1;
  const compact = (value: string) => value.replace(/[\s_-]/g, '');
  if (haystack.includes(q) || compact(haystack).includes(compact(q))) return 12;
  const terms = [...new Set(q.match(/[\p{L}\p{N}]{2,}/gu) ?? [])].filter(term => !stop.has(term));
  if (!terms.length) return 0;
  // Generic music words cannot dominate a search for a specific mood/material.
  const specific = terms.filter(term => !groups[0].includes(term) && !(audio && ['quiero','busca','buscar','necesito','instrumental','fondo','sonido','sonidos','effect','audio','sin','voz','vocals'].includes(term)));
  const relevant = specific.length ? specific : terms;
  const scores = relevant.map(term => haystack.includes(term) ? 4 : groups.some(group => group.includes(term) && group.some(alias => haystack.includes(alias))) ? 2 : 0);
  if (!audio) return scores.every(score => score > 0) ? scores.reduce<number>((a, b) => a + b, 0) : 0;
  if (/\b(sin voz|no vocals|instrumental)\b/.test(q) && /\b(vocals|vocal|singing|cantado|canto|con voz)\b/.test(haystack)) return 0;
  const matched = scores.filter(score => score > 0);
  return matched.length ? matched.reduce<number>((a,b) => a+b,0) * (.5 + .5 * matched.length / relevant.length) : 0;
}

export function smallResponse<T extends { entries: unknown[]; nextOffset: number | null }>(result: T, maxChars = 6000, offset = 0) {
  // Count the actual serialized payload, with room for the budget metadata.
  while (JSON.stringify(result, null, 2).length > maxChars - 200 && result.entries.length > 1) {
    result.entries.pop(); result.nextOffset = offset + result.entries.length;
  }
  const response = { ...result, budget: { maxChars, characters: 0, tokenEstimate: 0, tokenEstimateIsApproximate: true } };
  for (let i = 0; i < 4; i++) {
    response.budget.characters = JSON.stringify(response, null, 2).length;
    response.budget.tokenEstimate = Math.ceil(response.budget.characters / 3);
  }
  if (response.budget.characters > maxChars) throw Error('Resource metadata exceeds the response budget. Use a narrower query or a larger maxChars (up to 12000).');
  return response;
}
