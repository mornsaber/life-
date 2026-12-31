/**
 * "Auto-resolve routine decisions": prompts with one obviously safe answer
 * that players answer the same way every time. Anything with a real
 * trade-off (careers, crime you might want, combat, campaigns) is never
 * routine. A prompt with a single available option is always routine.
 */
export const ROUTINE = {
  'health.acute': 'treat',
  'health.driveDrunk': 'ride',
  'investing.meme': 'pass',
  'investing.pump': 'pass',
  'legal.temptation': 'decline',
  'campus.leakedExam': 'ignore',
  'housing.repair': 'contractor',
  'career.cbaVote': 'ratify',
  'politics.donorFavor': 'legal',
  'retirement.rollover': 'rollover',
  'k12.dropoutRisk': 'stay',
};

/** The option to pick automatically, or null when the player should decide. */
export function routineChoice(prompt) {
  const enabled = prompt.options.filter((o) => !o.disabled);
  if (enabled.length === 1) return enabled[0].id;
  const id = ROUTINE[prompt.type];
  return id && enabled.some((o) => o.id === id) ? id : null;
}

/**
 * Low-stakes moments: social and civic decisions that colour a year but rarely change a life
 * (a ballot, a neighbour's favour, a rival's jab, a reunion). When a year brings more decisions
 * than the player's chosen limit, these are the ones answered quietly, with the safe default.
 * Anything with real stakes — work, money at risk, health, the law, family crises — always asks.
 */
export const MINOR = new Set(['familyFeuds.reunion', 'disasterSeason.season', 'bonds.moment', 'civic.neighbor', 'party.ballot', 'civic.ballot', 'rivals.cross', 'neighbourhood.event', 'friends.reunion', 'world.refugees', 'rural.moment', 'stocks.ipo', 'investing.meme', 'investing.pump']);
/** Where the safe answer isn't the obvious 'skip' (skipping a family reunion costs you with the family). */
const PREFER = { 'familyFeuds.reunion': 'go', 'disasterSeason.season': 'kit' };
const QUIET = ['skip', 'pass', 'no', 'shrug', 'quiet', 'live', 'wait', 'concede', 'phone', 'brake', 'earplugs', 'ignore', 'delete', 'decline'];

/** The quiet answer to a low-stakes prompt (null when it isn't one, or has no safe answer). */
export function quietChoice(prompt) {
  if (!MINOR.has(prompt.type)) return null;
  const enabled = prompt.options.filter((o) => !o.disabled && o.tone !== 'danger' && !o.illegal);
  return [PREFER[prompt.type], ...QUIET].map((id) => enabled.find((o) => o.id === id)).find(Boolean)?.id ?? null;
}

/**
 * How much a decision matters, for a busy year: 3 for the ones that change a life (service and
 * war, the law, health, work, money at risk, office, family crises, history at your door), 1 for
 * the low-stakes moments above, 2 for everything else. A prompt with a risky or illegal option
 * counts as weighty.
 */
const HIGH_STAKES = /^(conscription|military|service|war|wars|legal|court|courts|trial|justice|crime|prison|police|health|medical|career|business|finances|debt|politics|campaign|peerage|crown|royal|inheritance|estate|livingHistory|revolution|occupation|holocaust|genocide|migration|asylum|marriage|relationships|divorce|pregnancy|childbirth|guardianship|family|bondage|unfreedom)\b/i;
export function stakes(prompt) {
  if (MINOR.has(prompt.type)) return 1;
  if (HIGH_STAKES.test(String(prompt.type)) || prompt.options.some((o) => o.tone === 'danger' || o.illegal)) return 3;
  return 2;
}

/** A safe answer for an everyday decision over the yearly limit (null: it waits for next year instead). */
export function safeChoice(prompt) {
  const quiet = quietChoice(prompt);
  if (quiet) return quiet;
  if (stakes(prompt) >= 3) return null;
  const enabled = prompt.options.filter((o) => !o.disabled && o.tone !== 'danger' && !o.illegal);
  return QUIET.map((id) => enabled.find((o) => o.id === id)).find(Boolean)?.id ?? null;
}

/** The most decisions a year ever asks of you; the rest are answered quietly or wait a year. */
export const MAX_DECISIONS = 5;

/** Decisions per year the player wants to see: a cap, with low-stakes ones handled quietly. */
export const DECISION_LEVELS = {
  all: { label: `Most (up to ${MAX_DECISIONS} a year)`, budget: MAX_DECISIONS },
  focused: { label: 'Focused (up to 3 a year)', budget: 3 },
  light: { label: 'Light (up to 2 a year)', budget: 2 },
};
