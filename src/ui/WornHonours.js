/**
 * Honours as they are worn now: the one source of truth for the ribbon rack and the medal group,
 * wherever they are drawn (the Honours tab's rack and "As Awarded" card, the uniform figure's
 * ribbons and its parade medals). Each honour with a period pattern (ui/HonourPatterns.js) takes the
 * ribbon and badge its holder wears in the current year: a VC is crimson after 1920 for everyone, an
 * OBE worn after 1937 is rose-pink with grey edges, a 1939 Iron Cross is worn in its 1957 pattern.
 * One whose wear is forbidden now is left off; an honour with no period pattern is unchanged.
 */
import { familyOf, wornAt } from './HonourPatterns.js';
import { wearOrder } from './DressRules.js';
import { yearNow } from '../modules/world/Eras.js';

/** The service an honour was won in: recorded on it, else the tour it fell in, else the latest. */
function branchFor(state, h) {
  if (h.branch) return h.branch;
  if (h.source !== 'military') return null;
  const svc = state.military?.service;
  if (svc && (svc.joinedAge ?? 0) <= (h.age ?? 0)) return svc.branch;
  const tours = (state.military?.history ?? []).filter((t) => (t.startAge ?? 0) <= (h.age ?? 0));
  return (tours.at(-1) ?? state.military?.history?.at(-1) ?? svc)?.branch ?? null;
}
export const ctxFor = (state, h) => ({ branch: branchFor(state, h), military: h.source === 'military' || /\(Military\)/.test(h.baseName ?? h.name ?? '') });

/**
 * The honours with their ribbons as worn in the current year (`'worn'`) or as awarded (`'awarded'`),
 * for the ribbon rack and the medal case. Each patterned honour also carries `pattern` (the ribbon
 * and badge drawn: ui/HonourPatterns.js medalArt) and `banned` (not to be worn now).
 */
export function periodRibbons(state, honors, when = 'worn') {
  const y = yearNow(state);
  return (honors ?? []).map((h) => {
    const ctx = ctxFor(state, h);
    if (!familyOf(h, ctx)) return h;
    const w = wornAt(h, y, ctx);
    if (!w) return h;
    const pattern = when === 'awarded' ? w.awarded : w;
    return pattern?.ribbon ? { ...h, ribbon: pattern.ribbon, pattern, banned: when !== 'awarded' && w.banned } : h;
  });
}

/** What goes on the uniform now: the wearable honours in order of wear, as worn this year, none forbidden. */
export const wornHonours = (state, cc = state?.character?.countryId ?? 'US') => periodRibbons(state, wearOrder(state?.honors, cc)).filter((h) => !h.banned);
