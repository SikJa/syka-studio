export type PickerModel = {
  id: string; label: string; providerId?: string; providerLabel?: string; description?: string;
  routeLabel?: string; logoSvg?: string; disabled?: boolean; disabledReason?: string;
  /** Costs nothing to run (OpenRouter `:free`, OpenCode Zen `-free`, NVIDIA build, Groq). */
  free?: boolean;
  /** The engine announced fast mode for this model (the bolt in its row). */
  supportsFast?: boolean;
};
export const modelProviderId = (model: PickerModel) => model.providerId ?? model.id.slice(0, model.id.indexOf(':'));
export function filterPickerModels(models: readonly PickerModel[], provider: string, search: string, favoritesOnly: boolean, favorites: readonly string[], freeOnly = false) {
  const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const query = normalize(search.trim());
  return models.filter(model => (!provider || modelProviderId(model) === provider) && (!favoritesOnly || favorites.includes(model.id)) && (!freeOnly || model.free === true) && normalize(`${model.label} ${model.providerLabel ?? ''} ${model.description ?? ''}`).includes(query));
}
/**
 * Services whose every model has a free tier (with usage limits), after Syka
 * Code's `freeTier` in `core/features/providers/catalog.ts`: NVIDIA build and Groq.
 */
export function isFreeTierBaseUrl(baseUrl: string | undefined): boolean {
  return /(^|\.)integrate\.api\.nvidia\.com|(^|\.)groq\.com/iu.test((baseUrl ?? '').replace(/^https?:\/\//iu, ''));
}
/**
 * A model without cost, like Syka Code's `isFreeModel`. Studio has no prices
 * in its catalogs, so it reads the marks the services put in the model itself:
 * OpenRouter's `:free` variants and OpenCode Zen's `-free` / «Free» models.
 * Models of an NVIDIA or Groq provider (`p:<provider>:<model>`) are all free.
 */
export function isFreeModel(modelId: string, label: string, freeProviders: ReadonlySet<string> = new Set()): boolean {
  const provider = /^p:([a-z0-9][a-z0-9-]{0,62}):/u.exec(modelId)?.[1];
  if (provider !== undefined && freeProviders.has(provider)) return true;
  return /[:-]free$/iu.test(modelId) || /(^|[\s(·-])(free|gratis)\)?$/iu.test(label.trim());
}
export function declaredEffortDefault(efforts: readonly { id: string }[], value?: string) {
  return value !== undefined && efforts.some(e => e.id === value) ? value : undefined;
}

/** Claude family of a model id after its harness prefix: «opus», «sonnet»… */
function familyOf(modelId: string): string | null {
  return /^(?:claude-)?(opus|sonnet|haiku|fable)\b/u.exec(modelId.replace(/\[[^\]]*\]$/u, ''))?.[1] ?? null;
}
/**
 * The current generation on top and the pinned older versions apart, after Syka Code's
 * `splitModelGenerations`: an alias («opus», «haiku»…) follows the newest of its family, so a
 * full id (`claude-opus-5`) of a family that has an alias is an older version. The rest stays on top.
 */
export function splitModelGenerations<T extends { id: string }>(models: readonly T[]): { latest: T[]; older: T[] } {
  const raw = (model: T) => model.id.slice(model.id.indexOf(':') + 1);
  const aliased = new Set(models.filter(m => !raw(m).startsWith('claude-') && raw(m) !== 'default').map(m => familyOf(raw(m))).filter(Boolean));
  const older = models.filter(m => raw(m).startsWith('claude-') && aliased.has(familyOf(raw(m))));
  return { latest: models.filter(m => !older.includes(m)), older };
}
/** Shown, disabled, when the model has no effort levels: the control stays in its place. */
export const NO_EFFORT_LEVELS: readonly { id: string; label: string }[] = [
  { id: 'low', label: 'Bajo' }, { id: 'medium', label: 'Medio' }, { id: 'high', label: 'Alto' }, { id: 'max', label: 'Máximo' },
];
/** «Predeterminado · claude-opus-5-5» → «Predeterminado» and «Opus 5.5», as Syka Code shows it. */
export function splitDefaultLabel(label: string): { name: string; detail?: string } {
  const match = /^(Predeterminado)\s*·\s*(.+)$/u.exec(label);
  if (!match) return { name: label };
  const id = match[2]!.trim(), pretty = /^claude-([a-z]+)-(\d+)(?:-(\d+))?/u.exec(id);
  const detail = pretty ? `${pretty[1]!.charAt(0).toUpperCase()}${pretty[1]!.slice(1)} ${pretty[2]}${pretty[3] ? `.${pretty[3]}` : ''}` : id;
  return { name: match[1]!, detail };
}
