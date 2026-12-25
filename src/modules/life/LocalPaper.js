/**
 * The local paper, and you in it: the wedding notice, the birth announcement, the court report,
 * the promotion, the cup you won, the shop you opened. Each goes on the year's front page
 * (News.js, local tier) in the paper's own voice for its day, and is kept as a clipping.
 *
 *   Before 1900  the close-set columns: "MARRIAGE.—On the 12th inst., at the parish church...",
 *                "AT THE POLICE COURT.—", "BIRTHS.—the wife of Mr. ... of a son."
 *   1900–1949    "Pretty wedding at...", "Local lad's triumph", "Success of a local scholar".
 *   1950–1994    "Wedding bells for...", "Named manager at...".
 *   From 1995    "...tie the knot", and fewer birth notices: the paper is thinner.
 *
 * The world's news and your famous moments stay with News.js; this is the parish pump.
 *
 * state.localPaper = { clippings: [{ year, paper, headline, icon }], wins: { [hobbyId]: [wins, bestTier] } }
 */
import { Random } from '../../core/Random.js';
import { addStory, paperOf } from './News.js';
import { REGIONS } from './Regions.js';
import { fameScore } from './Fame.js';
import { PURSUITS } from './pursuits/registry.js';

const MAX_CLIPS = 40;
const yr = (s) => (s.character.birthYear ?? 0) + s.character.age;
const sideRng = (state, salt) => new Random(((state.world?.seed ?? 1) * 52571 + state.character.age * 733 + salt) >>> 0);
const era = (y) => (y < 1900 ? 'victorian' : y < 1950 ? 'early' : y < 1995 ? 'postwar' : 'modern');
const cc = (s) => s.character.countryId ?? 'US';
const town = (s) => REGIONS[s.character.regionId]?.name?.split(',')[0] ?? 'the town';
const female = (s) => s.character.gender === 'female';
const ord = (n) => `${n}${[11, 12, 13].includes(n % 100) ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
const ofMe = (s) => s.localPaper ?? { clippings: [], wins: {} };
const ensure = (s) => (s.localPaper ??= { clippings: [], wins: {} });
/** The way the paper names you: "Mr. John Smith" in the old days, plain names later. */
function styled(s, first, last, isFemale, married = false) {
  if (era(yr(s)) !== 'victorian') return `${first} ${last}`;
  return `${isFemale ? (married ? 'Mrs.' : 'Miss') : 'Mr.'} ${first} ${last}`;
}
const me = (s, married = false) => styled(s, s.character.firstName, s.character.lastName, female(s), married);
const lad = (s) => (s.character.age < 25 ? (female(s) ? 'girl' : 'lad') : (female(s) ? 'woman' : 'man'));
const spouseOf = (s) => (s.people?.list ?? []).find((p) => p.alive && p.relation === 'spouse');

/** Where a wedding happens, by faith and day. */
function venue(s, rng) {
  const t = s.community?.faith?.traditionId ?? '';
  if (/Jewish|hasidic/.test(t)) return 'the synagogue';
  if (['sunni', 'shia', 'salafi'].includes(t)) return 'the mosque';
  if (['hindu', 'sikh'].includes(t)) return t === 'sikh' ? 'the gurdwara' : 'the bride\'s family home';
  if (['buddhist', 'shinto', 'chineseFolk'].includes(t)) return 'a family ceremony';
  const y = yr(s);
  const civil = ['GB', 'IE', 'AU', 'NZ'].includes(cc(s)) ? (y >= 1837 ? 'the register office' : null) : cc(s) === 'US' ? 'city hall' : y >= 1884 ? 'the town hall' : null;
  if (civil && y >= 1960 && rng.chance(y >= 1990 ? 0.45 : 0.25)) return civil;
  if (y >= 1995 && rng.chance(0.3)) return rng.pick(['a country hotel', 'a converted barn', 'a hotel by the sea']);
  return ['GB', 'IE', 'AU', 'NZ'].includes(cc(s)) ? 'the parish church' : 'the church';
}

/** Put it in the paper and the scrapbook. */
function print(ctx, headline, icon, weight = 2) {
  const { state } = ctx;
  const s = ensure(state);
  addStory(state, { tier: 'local', headline: headline.slice(0, 160), weight, icon, you: true });
  const paper = paperOf(state).name;
  if (!s.clippings.length) ctx.log(`Your name was in the ${paper.replace(/^The /, 'the ')} for the first time. ${state.character.age < 30 && (state.people?.list ?? []).some((p) => p.alive && p.relation === 'parent') ? 'Your mother cut it out and kept it.' : 'You cut it out and kept it.'}`, '✂️', 'info');
  s.clippings.push({ year: yr(state), paper, headline, icon });
  if (s.clippings.length > MAX_CLIPS) s.clippings.splice(1, 1); // the first clipping is always kept
}

export function weddingNotice(state, spouse, rng) {
  const y = yr(state);
  const at = venue(state, rng);
  const sf = spouse.gender === 'female';
  const them = styled(state, spouse.firstName, spouse.lastName ?? state.character.lastName, sf);
  const mine = me(state);
  // The man's name first in the old notices.
  const [a, b] = female(state) && !sf ? [them, mine] : [mine, them];
  switch (era(y)) {
    case 'victorian': return `MARRIAGE.—On the ${ord(rng.int(1, 28))} inst., at ${at}, ${a} to ${b}`;
    case 'early': return female(state) || sf ? `Pretty wedding at ${at}: ${b} and ${a}` : `Wedding at ${at}: ${a} and ${b}`;
    case 'postwar': return `Wedding bells for ${a} and ${b}`;
    default: return `${a} and ${b} tie the knot at ${at}`;
  }
}

function birthNotice(state, child, rng) {
  const y = yr(state);
  const sp = spouseOf(state);
  const kind = child.gender === 'female' ? 'daughter' : 'son';
  const e = era(y);
  if (e === 'victorian' || e === 'early') {
    // The old notices announced a birth to a married couple, through the father's name.
    if (!sp) return null;
    const father = female(state) ? (sp.gender === 'female' ? null : `${sp.firstName} ${state.character.lastName}`) : `${state.character.firstName} ${state.character.lastName}`;
    if (!father) return null;
    return `BIRTHS.—${state.character.lastName.toUpperCase()}: on the ${ord(rng.int(1, 28))} inst., the wife of ${e === 'victorian' ? 'Mr. ' : ''}${father}, of a ${kind}`;
  }
  if (e === 'modern' && !rng.chance(0.3)) return null;
  return sp ? `Births: to ${state.character.firstName} and ${sp.firstName} ${state.character.lastName}, a ${kind}, ${child.firstName}` : `Births: to ${state.character.firstName} ${state.character.lastName}, a ${kind}, ${child.firstName}`;
}

function courtReport(state, { name, severity }) {
  const y = yr(state);
  const off = String(name ?? 'an offence').replace(/\s*\(.*\)$/, '').toLowerCase();
  const commonLaw = ['GB', 'IE', 'AU', 'NZ', 'IN', 'ZA', 'CA'].includes(cc(state));
  const court = severity === 'felony'
    ? ({ GB: y < 1972 ? 'the Assizes' : 'the Crown Court', IE: y < 1924 ? 'the Assizes' : 'the Circuit Court', AU: 'the Supreme Court', NZ: 'the Supreme Court', ZA: 'the Supreme Court', IN: 'the Sessions Court', US: 'the county court' }[cc(state)] ?? 'the criminal court')
    : (commonLaw ? (y < 1950 ? 'the police court' : 'the magistrates\' court') : cc(state) === 'US' ? (y < 1950 ? 'the police court' : 'municipal court') : 'the local court');
  const job = state.career?.job?.title;
  switch (era(y)) {
    case 'victorian': return `${court.replace(/^the /, 'AT THE ').toUpperCase()}.—${me(state, Boolean(spouseOf(state)))}${job ? `, ${job.toLowerCase()},` : ''} was charged with ${off}`;
    case 'early': return `${town(state)} ${lad(state)} before ${court}: ${off}`;
    case 'postwar': return `${state.character.firstName} ${state.character.lastName}${job ? `, ${job.toLowerCase()},` : ''} found guilty of ${off}`;
    default: return `${town(state)} ${lad(state)} convicted of ${off}`;
  }
}

function promotionNotice(state, job) {
  const at = job.employer?.name ? ` at ${job.employer.name}` : '';
  switch (era(yr(state))) {
    case 'victorian': return `We understand that ${me(state, Boolean(spouseOf(state)))} has been appointed ${job.title}${at}`;
    case 'early': return `Local ${lad(state)}'s promotion: ${state.character.firstName} ${state.character.lastName} made ${job.title}${at}`;
    case 'postwar': return `${state.character.firstName} ${state.character.lastName} named ${job.title}${at}`;
    default: return `${state.character.firstName} ${state.character.lastName} appointed ${job.title}${at}`;
  }
}

function winNotice(state, def, event) {
  const what = event ?? `the ${def.label.toLowerCase()}`;
  switch (era(yr(state))) {
    case 'victorian': return `${me(state)} carries off the prize at ${what}`;
    case 'early': return `Local ${lad(state)}'s triumph at ${what}`;
    case 'postwar': return `${state.character.firstName} ${state.character.lastName} wins at ${what}`;
    default: return `${state.character.firstName} ${state.character.lastName} takes the honours at ${what}`;
  }
}

/** A win since last year: the best event if it's a new best, else just the sport. */
function winsTick(ctx) {
  const { state } = ctx;
  const s = ensure(state);
  for (const [id, h] of Object.entries(state.hobbies ?? {})) {
    const def = PURSUITS[id];
    if (!def) continue;
    const tier = h.bestTier ?? -1;
    // Wins from before this module saw the hobby (an old save) aren't news; a new hobby's are.
    if (!s.wins[id] && (h.since ?? 0) < state.character.age - 1) { s.wins[id] = [h.wins ?? 0, tier]; continue; }
    const [wins, best] = s.wins[id] ?? [0, -1];
    if ((h.wins ?? 0) > wins && tier >= 1) {
      // Approximation: a new best names its event; another win is told by the sport.
      print(ctx, winNotice(state, def, tier > best ? h.best : null), def.icon ?? '🏆', tier >= 3 ? 4 : 2);
    }
    s.wins[id] = [h.wins ?? 0, tier];
  }
}

export const clippingsOf = (state) => ofMe(state).clippings;

export const LocalPaperModule = {
  id: 'localPaper',
  order: 97, // before the paper is printed (News.js, 98)

  setup(engine) {
    engine.bus.on('people:married', ({ ctx, personId }) => {
      if (!ctx) return;
      const sp = (ctx.state.people?.list ?? []).find((p) => p.id === personId);
      if (sp) print(ctx, weddingNotice(ctx.state, sp, sideRng(ctx.state, 1)), '💒', 3);
    });
    engine.bus.on('people:born', ({ ctx, person, adopted }) => {
      if (!ctx || adopted || !person) return;
      const line = birthNotice(ctx.state, person, sideRng(ctx.state, 2));
      if (line) print(ctx, line, '👶', 1);
    });
    engine.bus.on('legal:convicted', ({ ctx, courtMartial, ...o }) => {
      if (!ctx || courtMartial) return;
      // The famous are on the national pages already (News.js).
      if (o.severity === 'felony' && fameScore(ctx.state) >= 10) return;
      const rng = sideRng(ctx.state, 3);
      // The old papers reported every police-court case; the modern ones only the serious ones.
      const odds = o.severity === 'felony' ? 0.85 : yr(ctx.state) < 1950 ? 0.7 : 0.25;
      if (rng.chance(odds)) print(ctx, courtReport(ctx.state, o), '⚖️', o.severity === 'felony' ? 4 : 2);
    });
    engine.bus.on('career:promoted', ({ ctx, job }) => {
      if (!ctx || !job?.title || (job.grade ?? 0) < 6) return;
      if (sideRng(ctx.state, 4).chance(0.6)) print(ctx, promotionNotice(ctx.state, job), '⬆️', 2);
    });
    engine.bus.on('business:started', ({ ctx, biz }) => {
      if (!ctx || !biz?.name || !sideRng(ctx.state, 5).chance(0.6)) return;
      const y = yr(ctx.state);
      print(ctx, y < 1900 ? `${me(ctx.state)} begs to inform the public of the opening of ${biz.name}` : y < 1995 ? `New in ${town(ctx.state)}: ${biz.name} opens its doors` : `${biz.name} opens in ${town(ctx.state)}`, '🏪', 2);
    });
    engine.bus.on('education:graduated', ({ ctx, degree }) => {
      if (!ctx || !degree?.type || degree.type === 'highschool') return;
      const y = yr(ctx.state);
      // A degree was news when few took one.
      if (!sideRng(ctx.state, 6).chance(y < 1960 ? 0.8 : 0.15)) return;
      const what = { bachelor: 'a degree', master: 'a master\'s degree', doctorate: 'a doctorate', professional: 'a professional degree', associate: 'a diploma' }[degree.type] ?? 'a diploma';
      print(ctx, y < 1950 ? `Success of a local scholar: ${me(ctx.state)} takes ${what}` : `${ctx.state.character.firstName} ${ctx.state.character.lastName} graduates with ${what}`, '🎓', 1);
    });
  },

  onAgeUp(ctx) {
    if (ctx.state.character.age >= 6) winsTick(ctx);
  },
};
