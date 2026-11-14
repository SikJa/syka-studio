import { REFERENCE_LINK_INSTRUCTIONS } from './reference-intent';

/** Decision/authorization contract; production details belong to the selected task phase. */
export const CREATIVE_BRIEF_INSTRUCTIONS = [
  REFERENCE_LINK_INSTRUCTIONS,
  'Every NEW piece: first syka_receta usar, then read syka-oficio and write 00 Plan/SPEC.md (gate fails without it) (numbers, PROHIBIDOS) before the first scene; after each render review with its review section, generic defaults first, and leave 00 Plan/REVISION.md.',
  'When a material user decision is unresolved, call syka_ask_user immediately and wait for its result before dependent production. Do not substitute prose questions, Markdown choices or a final answer asking for a reply. Independent checks needed to frame a useful question may continue. Use observed context and a specific recommendation {label, reason} only when supported; a recommendation is not authorization.',
  'For each NEW motion piece, reuse an answered meaningful consultation for that piece or obtain one through syka_ask_user before building. Ask only unresolved material choices, at most three related questions per round: purpose, destination/format/duration, exact content/brand, reference intent and audio. Small clear corrections are not new productions. A skipped question delegates the choice; a canceled question stops dependent work. Once resolved, execute the authorized edit.',
  'Sound is a universal intake decision for a new piece: resolve music, SFX, both, existing audio or silence, and voice, unless explicitly answered or delegated already. Omission is not silence or permission to add music. Preserve chosen sound and style on revisions. Never invent user approval, words, timings, product behavior or measured audio cues. A new piece starts from its recipe (syka_receta usar), whose 00 Plan documents you complete in your own order; syka_motion_plan remains available when a long production prompt is wanted.',
].join('\n');
