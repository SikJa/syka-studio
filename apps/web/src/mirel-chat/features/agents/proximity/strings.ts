/* Texts of the message rail, from Syka Code's i18n (es.thread.rail). */
export const rail = {
  label: "Mensajes del chat",
  goTo: "Ir a «{label}»",
  mark: "Marcar mensaje",
  unmark: "Quitar marcador",
  marked: "Mensajes marcados ({count})",
  markedTitle: "Marcados en este chat",
} as const;

export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
