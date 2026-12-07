/**
 * Protection: one account of who keeps you safe and what you do about it, for anyone worth
 * guarding — a head of government, a royal, a star, a fortune.
 *
 *   Cover      the state's (a protection detail for heads of government and the sovereign;
 *              officers for ministers and royals near the throne), your own (a private team, your
 *              bodyguards on the staff), and the hardware (an armoured car, a secured home), times
 *              your posture: low profile, standard, or a ring of steel. 0–95.
 *   Threat     how much danger your name draws: fame, office, the crown, money; kidnapping where
 *              and when it was an industry (Italy in the 1970s, Colombia in the 1990s, Mexico now).
 *   Incidents  kidnap attempts (with a ransom to decide on), extortion letters, and for icons an
 *              attack. Office (politics/OfficeLife.js) and the crown (world/CourtLife.js) keep their
 *              own threats, and read cover from here.
 *   Options    posture, a private team (three tiers), an armoured car (from 1930), securing the
 *              house, vetting the household, and turning down state protection.
 *
 * State cover is an assessment, reviewed every year: the base your role carries, scaled by the
 * threat to you, the police budget (which follows the economy), the country's alert level (the
 * terror campaigns of the day), the regime (autocrats guard their leaders heavily) and any recent
 * attack or plot. Someone without office under a grave threat can be given protection too.
 *
 * state.protection = { posture, firm, armoured, secureHome, vetted, declined, kidnaps, seed, raisedUntil, stateLast }
 */
import { Random, clamp } from '../../core/Random.js';
import { netWorth, randomName } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';
import { priceLevel } from '../world/Countries.js';
import { fameScore } from './Fame.js';
import { bodyguards } from './Property.js';
import { protectionOf as officeProtection, detailHere } from '../politics/OfficeLife.js';
import { stateProtected, PROTECTION_COST } from '../world/CourtLife.js';
import { OFFICES } from '../politics/Offices.js';
import { regimeOf } from '../world/Regimes.js';
import { budgetOf } from '../publicsafety/ServiceBudget.js';

const pr = (state) => (state.protection ??= { posture: 'standard', firm: 0 });
const cc = (state) => state.character?.countryId ?? 'US';

export const POSTURES = {
  low: { label: '🧢 Low profile', note: 'Fewer officers, more freedom: happier, less safe', cover: 0.6, happy: 1, stress: 0 },
  standard: { label: '🛡️ Standard', note: 'What your advisers recommend', cover: 1, happy: 0, stress: 0 },
  heavy: { label: '🧱 A ring of steel', note: 'Safer; no privacy, no spontaneity', cover: 1.25, happy: -2, stress: 1 },
};
/** Private protection, by tier: [cover, yearly cost today in US dollars]. */
export const FIRMS = [null, { cover: 15, cost: 40000 }, { cover: 30, cost: 140000 }, { cover: 45, cost: 450000 }];
/** What a private team was called in its day. */
export function firmName(tier, y) {
  if (!tier) return 'None';
  if (y < 1900) return ['', 'a watchman at the door', 'private detectives on retainer', 'an agency\'s men round the clock'][tier];
  if (y < 1960) return ['', 'a private detective on call', 'two plain-clothes guards', 'a security agency\'s team'][tier];
  return ['', 'a driver-bodyguard', 'a close-protection team', 'a security company: a team, cars and a control room'][tier];
}
export const ARMOUR_FROM = 1930;
const ARMOUR_COST = 180000;
const SECURE_COST = 120000;
const secureName = (y) => (y < 1950 ? 'walls, dogs and a night watchman' : y < 1980 ? 'alarms, floodlights and a gatehouse' : 'CCTV, a safe room and a gatehouse');

/** Kidnapping as an industry: [country, from, until, multiplier]. */
const KIDNAP = [['IT', 1970, 1992, 3], ['CO', 1980, 2010, 4], ['MX', 1990, 9999, 3], ['BR', 1985, 2006, 2.5], ['VE', 2000, 9999, 3], ['NG', 2005, 9999, 3], ['PH', 1990, 9999, 2], ['LB', 1982, 1992, 3], ['AR', 1970, 1982, 2.5], ['US', 1920, 1940, 1.5], ['HT', 2005, 9999, 3], ['EC', 2000, 9999, 2], ['IQ', 2004, 2012, 4]];
export const kidnapFactor = (country, y) => KIDNAP.find(([c, a, b]) => c === country && y >= a && y < b)?.[3] ?? 1;

/** National alert: the campaigns of political violence of their day, [country, from, until, factor, what]. */
const ALERTS = [
  ['GB', 1970, 1998, 1.2, 'the Troubles'], ['GB', 2005, 2019, 1.1, 'the terror threat level'], ['IE', 1970, 1998, 1.1, 'the Troubles'],
  ['IT', 1969, 1988, 1.3, 'the Years of Lead'], ['IT', 1979, 1995, 1.15, 'the Mafia\'s war on the state'], ['ES', 1975, 2011, 1.2, 'ETA'],
  ['DE', 1970, 1993, 1.2, 'the Red Army Faction'], ['FR', 1982, 1996, 1.1, 'bombings in Paris'], ['FR', 2015, 2019, 1.15, 'the attacks of 2015'],
  ['US', 2001, 2012, 1.2, 'the years after 9/11'], ['US', 1963, 1972, 1.15, 'the assassinations of the 1960s'], ['IN', 1984, 1995, 1.25, 'the Punjab and the Tamil Tigers'],
  ['IL', 1995, 2006, 1.25, 'the intifadas'], ['CO', 1984, 2002, 1.35, 'the cartels\' war'], ['PE', 1980, 1993, 1.3, 'the Shining Path'], ['TR', 1976, 1980, 1.3, 'the street war'],
  ['RU', 1878, 1914, 1.25, 'the anarchists and terrorists'], ['DE', 1878, 1914, 1.1, 'the anarchists'], ['FR', 1892, 1900, 1.15, 'the anarchists'], ['ES', 1890, 1923, 1.15, 'the anarchists'],
  ['LK', 1983, 2009, 1.3, 'the civil war'], ['PK', 2001, 2015, 1.3, 'the attacks'], ['NG', 2009, 9999, 1.2, 'the insurgency'], ['MX', 2006, 9999, 1.25, 'the drug war'],
];
export const alertOf = (country, y) => ALERTS.filter(([c, a, b]) => c === country && y >= a && y < b).sort((x, z) => z[3] - x[3])[0] ?? null;

/** The role the state protects, and its base cover. */
function baseCover(state) {
  const o = officeProtection(state);
  if (o?.tier === 'detail') return { base: 60, agency: o.agency };
  const r = state.royal;
  if (r && stateProtected(r)) {
    const y = yearNow(state);
    const agency = cc(state) === 'GB' ? (y >= 1883 ? 'the Metropolitan Police\'s royal protection officers' : 'the Household Cavalry and the palace police') : y < 1918 ? 'the palace guard' : detailHere(state);
    return { base: r.reigning ? 65 : 45, agency };
  }
  if (o?.tier === 'officers') return { base: 35, agency: o.agency };
  if (o) return { base: 30, agency: o.agency ?? 'a protection team' };
  if (state.holySee?.pope) return { base: 70, agency: 'the Swiss Guard and the Vatican Gendarmerie' };
  // Anyone under a grave threat (a writer under a death sentence, a witness, a judge): a threat assessment.
  const y = yearNow(state);
  if (y >= 1970 && threatOf(state).threat >= 70) return { base: 22, agency: cc(state) === 'GB' ? 'Special Branch, after a threat assessment' : 'the police, after a threat assessment', assessed: true };
  return null;
}

/**
 * The state's assessment of you this year: { base, cover, agency, factors: [[label, ×]] } or null.
 */
export function stateAssessment(state) {
  if (pr(state).declined) return null;
  const b = baseCover(state);
  if (!b) return null;
  const y = yearNow(state);
  const { threat } = threatOf(state);
  const factors = [];
  const t = clamp(0.75 + threat / 200, 0.75, 1.25);
  factors.push([threat >= 50 ? 'A high threat against you' : threat >= 25 ? 'The threat against you' : 'A low threat against you', t]);
  const budget = budgetOf(state, 'police');
  if (Math.abs(budget - 1) >= 0.03) factors.push([budget < 1 ? 'Police budget cuts' : 'A generous police budget', clamp(0.7 + 0.3 * budget, 0.85, 1.1)]);
  const alert = alertOf(cc(state), y);
  if (alert) factors.push([`The national alert (${alert[4]})`, alert[3]]);
  const kind = regimeOf(cc(state))?.kind;
  if (['junta', 'oneParty', 'personal', 'absolute', 'fragile'].includes(kind) && !b.assessed) factors.push([kind === 'fragile' ? 'A fragile state: a coup or a bullet' : 'A regime that guards its rulers heavily', kind === 'fragile' ? 1.2 : 1.15]);
  const p = pr(state);
  if ((p.raisedUntil ?? -1) > state.character.age) factors.push(['Raised after an attack or plot', 1.25]);
  const mult = factors.reduce((a, [, f]) => a * f, 1);
  return { base: b.base, cover: Math.round(clamp(b.base * mult, 5, 88)), agency: b.agency, factors };
}

/** Who the state sends, if anyone: { cover, agency } or null. */
export function stateCover(state) {
  const a = stateAssessment(state);
  return a ? { cover: a.cover, agency: a.agency } : null;
}

/**
 * Your state detail as people: a principal protection officer (the detail leader), officers, a driver.
 * They rotate out after a few years; a loyal one saves you, a sour one talks to the papers.
 */
const DETAIL_ROLES = ['Principal protection officer', 'Protection officer', 'Driver', 'Protection officer', 'Protection officer', 'Advance officer'];
function syncDetail(state, cover, rng, ctx) {
  const p = pr(state);
  const size = cover ? clamp(Math.round(cover / 12), 1, 6) : 0;
  p.detail = (p.detail ?? []).filter((m) => (m.years ?? 0) < m.tour || (ctx && ctx.log(`${m.name}, your ${m.role.toLowerCase()} of ${m.years} years, rotated out to another post.`, '🛡️', 'info') && false));
  while (p.detail.length > size) p.detail.pop();
  while (p.detail.length < size) {
    const role = DETAIL_ROLES[p.detail.length] ?? 'Protection officer';
    const g = rng.chance(yearNow(state) >= 1975 ? 0.25 : 0.03) ? 'female' : 'male';
    const n = randomName(rng, g);
    p.detail.push({ name: `${n.firstName} ${n.lastName}`, role, years: 0, tour: rng.int(3, 7), loyalty: rng.int(45, 75) });
  }
  for (const m of p.detail) m.years += 1;
}
export const detailOf = (state) => pr(state).detail ?? [];

/** All your cover, 0–95, with its parts. */
export function coverOf(state) {
  const p = pr(state);
  const parts = [];
  const s = stateCover(state);
  if (s) parts.push(['State protection', s.cover]);
  const firm = FIRMS[p.firm ?? 0];
  if (firm) parts.push(['Your own team', firm.cover]);
  if (state.royal?.protection === 'private' && !stateProtected(state.royal)) parts.push(['Private protection officers', 40]);
  const bg = Math.min(3, bodyguards(state));
  if (bg) parts.push(['Bodyguards on the staff', bg * 8]);
  if (p.armoured) parts.push(['An armoured car', 10]);
  if (p.secureHome) parts.push(['A secured house', 10]);
  if (p.vetted) parts.push(['A vetted household', 5]);
  const raw = parts.reduce((a, [, v]) => a + v, 0);
  return { cover: Math.round(clamp(raw * (POSTURES[p.posture ?? 'standard']?.cover ?? 1), 0, 95)), parts };
}

/**
 * Enemies you made yourself (0–40), with their sources: laws you pushed through in the last ten years,
 * strikes you broke and riots you put down, and the people you convicted or put away.
 */
export function enmityOf(state) {
  const parts = [];
  const age = state.character.age;
  const y = yearNow(state);
  const laws = (state.laws?.enacted ?? []).filter((r) => r.sponsor === 'you' && age - (r.age ?? 0) <= 10).length;
  if (laws) parts.push(['Laws you pushed through', Math.min(18, laws * 5)]);
  const broken = (state.civilPower?.strikes ?? []).filter((yy) => y - yy <= 10).length;
  if (broken) parts.push(['Strikes and riots you put down', Math.min(12, broken * 4)]);
  const convicted = (state.docket?.closed ?? []).filter((d) => ['prosecutor', 'judge', 'detective', 'officer'].includes(d.role) && /convict|guilty|sentenc/i.test(d.result ?? '') && age - (d.age ?? 0) <= 10).length + Math.min(10, state.investigations?.solved ?? 0);
  if (convicted) parts.push(['People you put away', Math.min(14, convicted * 2)]);
  return { enmity: Math.min(40, parts.reduce((a, [, v]) => a + v, 0)), parts };
}

/** How much danger your name draws (0–100), and how much of it is kidnap risk. */
export function threatOf(state) {
  const y = yearNow(state);
  const worth = netWorth(state);
  const money = worth >= 1e9 ? 55 : worth >= 1e8 ? 40 : worth >= 2e7 ? 25 : worth >= 5e6 ? 12 : 0;
  const level = OFFICES[state.politics?.office?.id]?.level ?? 0;
  const r = state.royal;
  const royal = r ? (r.reigning ? 60 : r.line != null && r.line <= 3 ? 45 : 25) : 0;
  // The anarchists' decades: kings, empresses and presidents shot and bombed (1878–1914).
  const anarchy = y >= 1878 && y <= 1914 && (r?.reigning || level >= 5) ? 15 : 0;
  const base = Math.max(fameScore(state) * 0.8, money, level * 10, royal) + anarchy + enmityOf(state).enmity;
  const kidnap = clamp(Math.max(money, fameScore(state) * 0.5, royal * 0.5) * kidnapFactor(cc(state), y), 0, 100);
  return { threat: Math.round(clamp(base, 0, 100)), kidnap: Math.round(kidnap) };
}

/** Is there anything to protect? (For the card.) */
export const worthGuarding = (state) => state.character.age >= 16 && (threatOf(state).threat >= 12 || coverOf(state).cover > 0);

const rngOf = (state) => { const p = pr(state); p.seed = ((p.seed ?? ((state.world?.seed ?? 5) * 2246822519) >>> 0) * 1664525 + 1013904223) >>> 0; return new Random(p.seed); };

export const ProtectionModule = {
  id: 'protection',
  order: 96.5,
  init(state) { pr(state); },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || state.character.age < 16) return;
    const p = pr(state);
    const y = yearNow(state);
    const rng = rngOf(state);
    // A star's security team (Fame) is your private team now.
    if (state.fame?.security) { p.firm = Math.max(p.firm ?? 0, 2); state.fame.security = false; }
    // The bills.
    const firm = FIRMS[p.firm ?? 0];
    if (firm && !ctx.spend(Math.round(firm.cost * priceLevel(state) * (y < 1950 ? 0.4 : 1)), `Private protection (${firmName(p.firm, y)})`, { credit: false })) {
      p.firm = 0;
      ctx.log('You could no longer pay for your protection. The team left.', '🛡️', 'warn');
    }
    if (p.armoured) ctx.spend(Math.round(12000 * priceLevel(state)), 'Armoured car: upkeep and a trained driver', { allowDebt: true });
    const post = POSTURES[p.posture ?? 'standard'];
    if (post.happy) ctx.stat('happiness', post.happy);
    if (post.stress) ctx.stat('stress', post.stress);
    // The yearly review of state protection: say so when it changes, and why.
    const a = stateAssessment(state);
    if (a && p.stateLast != null && Math.abs(a.cover - p.stateLast) >= 8) {
      const why = [...a.factors].sort((x, z) => Math.abs(z[1] - 1) - Math.abs(x[1] - 1))[0]?.[0] ?? 'the annual review';
      ctx.log(a.cover > p.stateLast ? `Your protection was stepped up at the annual review (${why.toLowerCase()}): more officers, more cars.` : `Your protection was scaled back at the annual review (${why.toLowerCase()}): fewer officers, and the night shift gone.`, '🛡️', a.cover > p.stateLast ? 'info' : 'warn');
    } else if (a && p.stateLast == null && a.factors.length && baseCover(state)?.assessed) ctx.log(`After a threat assessment, ${a.agency.replace(/, after a threat assessment$/, '')} gave you protection.`, '🛡️', 'info');
    p.stateLast = a?.cover ?? null;
    syncDetail(state, a?.cover ?? 0, rng, a ? ctx : null);
    // A sour officer talks to the papers; a devoted one becomes something like family.
    const sour = (p.detail ?? []).find((m) => m.loyalty < 30);
    if (sour && rng.chance(0.2)) { sour.left = true; p.detail = p.detail.filter((m) => m !== sour); ctx.stat('stress', 4); ctx.emit('fame:buzz', { amount: -3 }); ctx.log(`${sour.name}, once on your detail, sold a story about your private life to a newspaper and was removed.`, '📰', 'warn'); }
    for (const m of p.detail ?? []) m.loyalty = clamp(m.loyalty + (post.happy > 0 ? 2 : post.stress > 0 ? -3 : 0) + rng.int(-2, 2), 0, 100);
    const { cover } = coverOf(state);
    const { threat, kidnap } = threatOf(state);
    // Kidnap: an attempt, then whether your cover stops it.
    if (kidnap >= 15 && !state.prompts.some((x) => x.type === 'protection.kidnap') && rng.chance(kidnap / 2500)) {
      if (rng.chance(cover / 100)) {
        ctx.stat('stress', 4);
        p.raisedUntil = state.character.age + 3;
        const ppo = detailOf(state)[0];
        if (ppo) { ppo.loyalty = clamp(ppo.loyalty + 10, 0, 100); ctx.log(`It was ${ppo.name}, your ${ppo.role.toLowerCase()}, who saw it coming.`, '🛡️', 'info'); }
        return ctx.log(rng.pick(['Your driver spotted the same van three days running and changed the route. The police later arrested a gang who had been watching you.', 'Men tried to stop your car at a junction. Your team rammed through and were gone in seconds.', 'An informer told the police of a plan to take you. Your security had already changed everything.']), '🛡️', 'warn');
      }
      const ransom = Math.max(50000, Math.round(Math.min(netWorth(state) * 0.12, 2e7) / 1000) * 1000);
      p.kidnaps = (p.kidnaps ?? 0) + 1;
      ctx.stat('stress', 30);
      ctx.stat('health', -rng.int(5, 15));
      return ctx.prompt({
        type: 'protection.kidnap', icon: '⛓️', title: 'Kidnapped',
        text: `You were taken on your way ${rng.pick(['home', 'to work', 'from a dinner'])} and held for weeks in a room with no window. Your captors want ${ransom.toLocaleString()}.`,
        data: { ransom },
        options: [
          { id: 'pay', label: '💰 Pay the ransom', hint: ransom.toLocaleString() },
          ...(y >= 1975 ? [{ id: 'negotiate', label: '🤝 A kidnap-and-ransom negotiator', hint: 'Slower; usually far less' }] : []),
          { id: 'refuse', label: '🙅 Refuse to pay (the police way)', tone: 'danger', hint: 'A rescue, or worse' },
        ],
      });
    }
    // Extortion: a letter, a threat, a price.
    if (threat >= 30 && rng.chance(0.04)) {
      ctx.stat('stress', cover >= 30 ? 1 : 4);
      ctx.log(cover >= 30 ? 'An extortion letter came, threatening your family. Your security handed it to the police; nothing came of it.' : 'An extortion letter came, threatening your family unless you paid. You lay awake for weeks.', '✉️', 'warn');
    }
    // An icon's fan with a gun: not office, not the crown (those keep their own), just fame.
    if (fameScore(state) >= 70 && !state.politics?.office && !state.royal && rng.chance(0.0025)) {
      p.raisedUntil = state.character.age + 3;
      if (rng.chance(cover / 100 + 0.3)) {
        ctx.stat('stress', 12);
        return ctx.log('A man with a gun waited outside your building. Your protection team saw him first.', '🛡️', 'bad');
      }
      if (rng.chance(0.4)) { ctx.log('A deranged fan shot you outside your home.', '🕯️', 'death'); return ctx.die('Shot by an obsessed fan'); }
      ctx.stat('health', -rng.int(15, 35));
      ctx.log('An obsessed fan attacked you outside your home. You survived the surgery.', '🚑', 'bad');
    }
    return undefined;
  },
  actions: {
    /** Your posture: low | standard | heavy. */
    posture(ctx, arg) {
      if (!POSTURES[arg]) return undefined;
      pr(ctx.state).posture = arg;
      return ctx.log(`Your security posture: ${POSTURES[arg].label.slice(3)}.`, '🛡️', 'info');
    },
    /** Hire (or let go of) a private team: tier 0–3. */
    firm(ctx, arg) {
      const { state } = ctx;
      const tier = clamp(Number(arg) || 0, 0, 3);
      const p = pr(state);
      if (tier && state.finances.cash < Math.round(FIRMS[tier].cost * priceLevel(state) * (yearNow(state) < 1950 ? 0.4 : 1))) return ctx.toast('You\'d need a year\'s fees in hand.', 'warn');
      p.firm = tier;
      return ctx.log(tier ? `You took on ${firmName(tier, yearNow(state))}.` : 'You let your protection team go.', '🛡️', 'info');
    },
    armour(ctx) {
      const { state } = ctx;
      const p = pr(state);
      if (yearNow(state) < ARMOUR_FROM) return ctx.toast('Armoured cars come later.', 'warn');
      if (p.armoured) return undefined;
      if (!ctx.spend(Math.round(ARMOUR_COST * priceLevel(state)), 'An armoured car', { credit: false })) return ctx.toast('Not enough cash.', 'warn');
      p.armoured = true;
      return ctx.log('An armoured car, with a driver trained to get you out of an ambush.', '🚙', 'good');
    },
    secureHome(ctx) {
      const { state } = ctx;
      const p = pr(state);
      if (p.secureHome) return undefined;
      if (!ctx.spend(Math.round(SECURE_COST * priceLevel(state) * (yearNow(state) < 1950 ? 0.4 : 1)), 'Securing the house', { credit: false })) return ctx.toast('Not enough cash.', 'warn');
      p.secureHome = true;
      return ctx.log(`The house is secured: ${secureName(yearNow(state))}.`, '🏰', 'good');
    },
    /** Background checks on everyone who works for you. */
    vet(ctx) {
      const { state } = ctx;
      const p = pr(state);
      if (p.vetted) return undefined;
      if (!ctx.spend(Math.round(15000 * priceLevel(state)), 'Background checks on the household', { credit: false })) return ctx.toast('Not enough cash.', 'warn');
      p.vetted = true;
      for (const s of state.property?.staff ?? []) s.loyalty = Math.min(100, (s.loyalty ?? 65) + 5);
      return ctx.log('Everyone who works for you has been checked. One driver turned out to have a second name.', '🔍', 'info');
    },
    /** A gesture to your detail: Christmas gifts, a dinner, remembering their children's names. */
    thankDetail(ctx) {
      const { state } = ctx;
      const d = detailOf(state);
      if (!d.length) return undefined;
      if (!ctx.spend(Math.round(300 * d.length * priceLevel(state)), 'Gifts for your protection detail', { credit: false })) return ctx.toast('Not enough cash.', 'warn');
      for (const m of d) m.loyalty = clamp(m.loyalty + 8, 0, 100);
      return ctx.log('You took your detail and their families to dinner. Officers notice who treats them as furniture and who does not.', '🍽️', 'good');
    },
    /** Turn down (or accept again) the state's protection. */
    decline(ctx) {
      const { state } = ctx;
      const p = pr(state);
      p.declined = !p.declined;
      return ctx.log(p.declined ? 'You told the government you would do without its protection officers.' : 'You accepted the state\'s protection again.', '🛡️', p.declined ? 'warn' : 'info');
    },
  },
  resolvers: {
    kidnap(ctx, data, optionId) {
      const { state, rng } = ctx;
      if (optionId === 'pay') {
        ctx.spend(data.ransom, 'Ransom', { allowDebt: true });
        return ctx.log('The ransom was paid, and you were left blindfolded by a roadside at dawn.', '⛓️', 'bad');
      }
      if (optionId === 'negotiate') {
        const paid = Math.round(data.ransom * rng.float(0.15, 0.45));
        ctx.spend(paid + ctx.today(40000), 'Ransom and the negotiator\'s fee', { allowDebt: true });
        ctx.stat('stress', 10);
        return ctx.log(`Weeks of calls, proofs of life and silences. They settled for ${paid.toLocaleString()}. You came home thinner, and changed.`, '🤝', 'warn');
      }
      if (rng.chance(0.12)) { ctx.log('The rescue went wrong.', '🕯️', 'death'); return ctx.die('Killed by kidnappers'); }
      ctx.stat('health', -rng.int(5, 20));
      return ctx.log(rng.chance(0.6) ? 'Police special forces stormed the farmhouse where you were held. You were free in ninety seconds.' : 'Your captors gave up and let you go. The police never found them.', '🚓', 'warn');
    },
  },
};

export const PROTECTION_FACTS = { ARMOUR_COST, SECURE_COST, secureName, PROTECTION_COST };
