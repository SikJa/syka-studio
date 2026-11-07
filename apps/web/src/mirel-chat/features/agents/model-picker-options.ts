export type PickerModel = {
  id: string; label: string; providerId?: string; providerLabel?: string; description?: string;
  routeLabel?: string; logoSvg?: string; disabled?: boolean; disabledReason?: string;
  /** Costs nothing to run (OpenRouter `:free`, OpenCode Zen `-free`, NVIDIA build, Groq). */
  free?: boolean;
};
export const modelProviderId = (model: PickerModel) => model.providerId ?? model.id.slice(0, model.id.indexOf(':'));
export function filterPickerModels(models: readonly PickerModel[], provider: string, search: string, favoritesOnly: boolean, favorites: readonly string[], freeOnly = false) {
  const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const query = normalize(search.trim());
  return models.filter(model => modelProviderId(model) === provider && (!favoritesOnly || favorites.includes(model.id)) && (!freeOnly || model.free === true) && normalize(`${model.label} ${model.providerLabel ?? ''} ${model.description ?? ''}`).includes(query));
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
