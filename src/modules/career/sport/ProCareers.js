/**
 * The professional athlete's career, sport by sport and era by era (on top of career/Sport.js,
 * the national team, and career/SportClubs.js, the club and its contract).
 *
 *   The way in     a scout at 14, the youth route of the day (the ground staff, an
 *                  apprenticeship, the academy; American Legion ball and the draft; the county
 *                  ground staff; the amateur boxing club), and most boys released at 16 to 18.
 *   The ladder     reserves / the minors / the Second XI, the first team, a star, a veteran;
 *                  the league you play in, by country and year (the Football League from 1888,
 *                  the National League from 1876, the J.League from 1993, the IPL from 2008).
 *   The money      pay against the ordinary wage of the day: the English maximum wage until
 *                  1961, the reserve clause until 1976, Bosman from 1996, agents, signing-on
 *                  fees, the testimonial and the cricketer's benefit year, Packer, the auction.
 *   Boxing         purses not wages, a manager's third, a record, titles, and the damage.
 *   The body       injuries that ended careers before the surgery to mend them existed.
 *   Afterwards     coach, manager (and the sack), scout, umpire, broadcaster; or the slide:
 *                  the schemes, the lifestyle, the bankrupt ex-pro.
 *
 * state.sport.pro = { code, debut, seasons, stage, agent, club, clubYears, injuries, peak,
 *                     earned, record, damage, titles, youth, retiredAt, gig, flags }
 */
import { Random, clamp } from '../../../core/Random.js';
import { addHonor } from '../../../core/State.js';
import { yearNow } from '../../world/Eras.js';
import { DISCIPLINES, rating } from '../Sport.js';
import { recalcSalary } from '../Compensation.js';
import { getProfession } from '../JobTrees.js';
import { createEmployer } from '../Employers.js';
import { hire, leaveJob } from '../CareerEngine.js';
import { addCondition } from '../../health/HealthEngine.js';
import { CODES, STAGES, codeLabel, leagueHere, payRatio, contractRules, CONTRACT_LABEL, agentsFrom } from './ProLeagues.js';

const PLAYING = ['minor', 'pro', 'rotation', 'starter', 'allStar'];
const STAFF = ['assistant', 'coordinator', 'headCoach', 'gm', 'president'];
const HOBBY_CODE = { running: 'athletics', football: 'football', boxing: 'boxing', cricket: 'cricket', baseball: 'baseball', basketball: 'basketball', rugby: 'rugby' };
const VETERAN_AT = { football: 31, baseball: 33, cricket: 34, boxing: 32, athletics: 30, basketball: 32, rugby: 31 };
const AVG = 60000;

// Baseball and boxing as national-team sports, unless career/Sport.js defines them itself.
// Approximation: no World Cup or Olympic entry here (pros were barred from Olympic boxing until 2016).
DISCIPLINES.baseball ??= { label: '⚾ Baseball', olympic: false, strong: { US: 1.8, JP: 1.4, DO: 1.4, CU: 1.4, VE: 1.2, KR: 1.1, PR: 1.0, MX: 0.9, TW: 0.8, CA: 0.7 } };
DISCIPLINES.boxing ??= { label: '🥊 Boxing', olympic: false, strong: { US: 1.5, CU: 1.6, MX: 1.3, GB: 1.2, RU: 1.1, PH: 1.0, UA: 1.0, KZ: 1.0, PR: 1.0, JP: 0.8 } };

const rngOf = (state) => new Random(((state.world?.seed ?? 1) * 92821 + state.character.age * 613 + 0x2b7) >>> 0);
const cc = (state) => state.character.countryId ?? 'US';
const job = (state) => state.career.job;
export const playing = (state) => job(state)?.professionId === 'athletics' && PLAYING.includes(job(state).levelId);
const staff = (state) => job(state)?.professionId === 'athletics' && STAFF.includes(job(state).levelId);
const sportOf = (state) => (state.sport ??= { discipline: null, caps: 0, captain: false, olympics: [], cups: [], doped: false, banUntil: null, federation: null, ioc: null, fifa: null });
export const proOf = (state) => state.sport?.pro ?? null;
const pro = (state) => (sportOf(state).pro ??= { code: null, seasons: 0, injuries: [], earned: 0, peak: 0, flags: {} });
const avg = (ctx) => ctx.today(AVG);
const once = (p, key) => { if (p.flags[key]) return false; p.flags[key] = true; return true; };
const asked = (state, type) => state.prompts.some((x) => x.type === `proSport.${type}`);

/** Your sport: what you trained at as a child, else what the national team calls you for, else what your country plays. */
export function codeFor(state, rng) {
  const best = Object.entries(state.hobbies ?? {}).filter(([id]) => HOBBY_CODE[id]).sort((a, b) => (b[1].skill ?? 0) - (a[1].skill ?? 0))[0];
  if (best && (best[1].skill ?? 0) >= 40) return HOBBY_CODE[best[0]];
  if (CODES[state.sport?.discipline]) return state.sport.discipline;
  const c = cc(state);
  const w = ['US', 'PR', 'DO', 'CU', 'VE', 'JP', 'KR', 'TW', 'NI', 'PA'].includes(c) ? { baseball: 3, basketball: c === 'US' ? 2 : 0, boxing: 1, football: 1 }
    : ['IN', 'PK', 'LK', 'BD', 'AF'].includes(c) ? { cricket: 5, football: 1 }
      : ['AU', 'NZ', 'ZA', 'JM', 'TT', 'BB', 'GY'].includes(c) ? { cricket: 2, rugby: 2, football: 1, athletics: c === 'JM' ? 2 : 0 }
        : ['KE', 'ET'].includes(c) ? { athletics: 4, football: 1 }
          : ['MX', 'PH'].includes(c) ? { boxing: 2, football: 2, baseball: 1 } : { football: 4, athletics: 1, boxing: 1, basketball: 0.5 };
  const list = Object.entries(w).filter(([, x]) => x > 0);
  return rng.weighted(list, ([, x]) => x)[0];
}

export function stageOf(state) {
  const p = proOf(state);
  const j = job(state);
  if (!p || !playing(state)) return null;
  if (state.character.age >= (VETERAN_AT[p.code] ?? 32) && j.levelId !== 'minor') return 4;
  return j.levelId === 'minor' ? 1 : j.levelId === 'allStar' || state.sport?.captain ? 3 : 2;
}
export const stageLabel = (state) => { const s = stageOf(state); const p = proOf(state); return s == null ? null : (STAGES[p.code] ?? STAGES.football)[s]; };

/** Pay of its day: the profession's salary re-priced to what this sport paid here and now. */
function reprice(ctx, p) {
  const { state } = ctx;
  const j = job(state);
  if (!j || !j.employer) return;
  j.payAdjust = 1;
  const base = recalcSalary(state, j) || 1;
  const target = avg(ctx) * payRatio(state, p.code, j.levelId, state.sport?.club?.tier ?? 1) * (p.agent ? 1.15 : 1) * (p.raise ?? 1);
  j.payAdjust = clamp(target / base, 0.02, 120);
  recalcSalary(state, j);
  p.peak = Math.max(p.peak ?? 0, j.salary ?? 0);
}

/* ---------------- the way in ---------------- */

function youthYear(ctx, p) {
  const { state, rng } = ctx;
  const age = state.character.age;
  const h = Object.entries(state.hobbies ?? {}).filter(([id]) => HOBBY_CODE[id]).sort((a, b) => (b[1].skill ?? 0) - (a[1].skill ?? 0))[0];
  if (!p?.youth && age >= 14 && age <= 15 && h && (h[1].skill ?? 0) >= 55 && state.stats.fitness >= 55 && !asked(state, 'scout')) {
    const code = HOBBY_CODE[h[0]];
    const lg = leagueHere(state, code);
    if (lg?.status !== 'pro' || rng.next() > 0.35) return undefined;
    const route = lg.youth ?? (code === 'boxing' ? 'the amateur boxing club and the junior championships' : yearNow(state) >= 1990 ? 'the club academy' : 'the youth team');
    return ctx.prompt({ type: 'proSport.scout', icon: '🔭', title: 'A Scout in the Crowd', text: `A man with a notebook has been watching you play ${codeLabel(state, code)}. He wants you in for a trial — a place in ${route} if you're good enough. Most boys who go in are let go before they're eighteen.`, data: { code, route }, options: [
      { id: 'trial', label: '👟 Go for the trial' }, { id: 'school', label: '📚 Stay in school' },
    ] });
  }
  const y = p?.youth;
  if (!y || y.done) return undefined;
  ctx.stat('fitness', 2);
  if (age < 17) {
    if (rng.chance(0.18)) { y.done = 'released'; ctx.stat('happiness', -10); return ctx.log(`${y.route.replace(/^./, (c) => c.toUpperCase())} let you go. The coach said you'd grow into it somewhere else. You cried on the bus home.`, '🪑', 'bad'); }
    return undefined;
  }
  y.done = 'offer';
  if (rng.chance(0.45)) { ctx.stat('happiness', -12); return ctx.log('No professional contract. At seventeen, the game you\'d given everything to was finished with you. Most boys\' careers end exactly here.', '🪑', 'bad'); }
  return ctx.prompt({ type: 'proSport.signPro', icon: '✍️', title: 'A Professional Contract', text: `After ${age - y.since} years in ${y.route}, they're offering you a professional contract.`, data: {}, options: [
    { id: 'sign', label: '✍️ Sign it' }, { id: 'no', label: '🎓 Go to college instead' },
  ] });
}

/* ---------------- clubs, contracts, agents ---------------- */

function clubChange(ctx, p) {
  const { state, rng } = ctx;
  const c = state.sport?.club;
  if (!c || c.retired) return;
  if (!p.club) { p.club = c.name; p.clubYears = 0; return; }
  if (p.club === c.name) { p.clubYears = (p.clubYears ?? 0) + 1; return testimonial(ctx, p); }
  const rules = contractRules(state, p.code);
  const free = (p.lastYears ?? 1) <= 0;
  const y = yearNow(state);
  p.club = c.name; p.clubYears = 0;
  let fee;
  if (p.code === 'football' && cc(state) === 'GB' && y < 1961) {
    fee = Math.round(avg(ctx) * 0.02);
    ctx.log(`Your move to ${c.name}: the transfer fee went club to club; the rules allowed you a £10 signing-on fee.`, '✍️', 'info');
  } else if (free && ['bosman', 'freeAgency'].includes(rules)) {
    fee = Math.round((c.wage || avg(ctx)) * rng.float(0.4, 1.0) * (p.agent ? 1.3 : 1));
    ctx.log(rules === 'bosman' ? `Out of contract, you joined ${c.name} on a Bosman free — and the transfer fee they didn't pay went into your signing-on fee.` : `Free agency: you signed with ${c.name}, and a signing bonus came with the contract.`, '💰', 'good');
  } else {
    fee = Math.round((c.wage || avg(ctx)) * rng.float(0.05, 0.2));
    ctx.log(`${c.name} paid a transfer fee for you; your share was a signing-on fee.`, '✍️', 'info');
  }
  ctx.earn(fee, 'Signing-on fee', { wage: true });
  if (p.agent) ctx.spend(Math.round(fee * 0.1), 'Agent\'s commission', { allowDebt: true });
  return undefined;
}

/** Long service at one club: the footballer's testimonial, the county cricketer's benefit year (tax-free after Seymour v Reed, 1927). */
function testimonial(ctx, p) {
  const { state, rng } = ctx;
  if (p.clubYears === 10 && p.code === 'football' && ['GB', 'IE'].includes(cc(state)) && once(p, `testimonial.${p.club}`)) {
    const gate = ctx.today(AVG * rng.float(0.5, 3) * (yearNow(state) >= 1992 ? 3 : 1));
    ctx.earn(gate, 'Testimonial match', { informal: true });
    ctx.emit('fame:buzz', { amount: 2 });
    return ctx.log(`Ten years at ${p.club}: a testimonial match, a full ground, and the gate money for you.`, '🏟️', 'good');
  }
  if (p.clubYears === 9 && p.code === 'cricket' && ['GB', 'AU', 'NZ', 'ZA'].includes(cc(state)) && once(p, 'benefit')) {
    ctx.earn(Math.round(avg(ctx) * rng.float(0.8, 2.5)), 'Benefit year: collections and dinners', { informal: true });
    return ctx.log('The county granted you a benefit year: buckets passed round the boundary, golf days, dinners, and the money tax-free.', '🏏', 'good');
  }
  return undefined;
}

function contractYear(ctx, p) {
  const { state, rng } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const j = job(state);
  // The changes everyone in the game lived through.
  if (p.code === 'football' && c === 'GB' && y === 1961 && once(p, 'maxWage')) ctx.log('The players\' union threatened to strike, and the maximum wage was abolished. A forward at Fulham became the first £100-a-week footballer.', '📰', 'milestone');
  if (p.code === 'football' && c === 'GB' && y === 1963 && once(p, 'eastham')) ctx.log('The High Court ruled in the Eastham case that retain-and-transfer was an unreasonable restraint of trade. The club no longer owns you for life.', '⚖️', 'milestone');
  if (p.code === 'football' && contractRules(state, 'football') === 'bosman' && once(p, 'bosman')) ctx.log('The European Court\'s Bosman ruling: out of contract, a player in the EU can move for nothing. The power has swung to you and your agent.', '⚖️', 'milestone');
  if (p.code === 'baseball' && ['US', 'CA'].includes(c) && y === 1976 && once(p, 'freeAgency')) ctx.log('An arbitrator struck down the reserve clause. Free agency: for the first time a big-leaguer can sell himself to the highest bidder.', '⚖️', 'milestone');
  const strike = p.code === 'baseball' && ['US', 'CA'].includes(c) && j.levelId !== 'minor' ? { 1981: 0.33, 1994: 0.3 }[y] : null;
  if (strike && once(p, `strike${y}`)) {
    ctx.spend(Math.round((j.salary ?? 0) * strike), 'Pay lost to the players\' strike', { allowDebt: true });
    ctx.log(y === 1994 ? 'The players struck in August. The owners cancelled the World Series for the first time in ninety years. No games, no pay.' : 'The players struck for fifty days over free-agent compensation. No games, no pay.', '✊', 'warn');
  }
  // Salary arbitration (MLB, from 1974): three years in, before free agency.
  if (p.code === 'baseball' && ['US', 'CA'].includes(c) && y >= 1974 && j.levelId !== 'minor' && p.seasons >= 3 && p.seasons <= 6 && !p.flags.arbitration && rng.chance(0.3)) {
    p.flags.arbitration = true;
    return ctx.prompt({ type: 'proSport.arbitration', icon: '⚖️', title: 'Salary Arbitration', text: 'The club\'s offer is low. You can file for arbitration: each side names a figure and the arbitrator picks one of them.', data: {}, options: [{ id: 'file', label: '📄 File' }, { id: 'take', label: '🤝 Take their offer' }] });
  }
  // Agents.
  if (!p.agent && j.levelId !== 'minor' && y >= agentsFrom(state) && p.code !== 'boxing' && !asked(state, 'agent') && rng.chance(0.3)) {
    return ctx.prompt({ type: 'proSport.agent', icon: '🕴️', title: 'An Agent Calls', text: 'An agent wants to represent you: he\'ll negotiate your contracts and your boots deal for a cut. Some agents look after their players for life. Some look after themselves.', data: {}, options: [
      { id: 'sign', label: '🤝 Sign with him', hint: 'Better contracts; a commission every year' }, { id: 'no', label: '🙅 Negotiate yourself' },
    ] });
  }
  // The maximum-wage years' brown envelopes (the Sunderland illegal-payments affair of 1957 was the famous one).
  if (p.code === 'football' && c === 'GB' && y < 1961 && j.levelId !== 'minor' && !asked(state, 'boot') && rng.chance(0.08)) {
    return ctx.prompt({ type: 'proSport.boot', icon: '✉️', title: 'Something Extra', text: 'A director presses an envelope into your hand after the match: "For your trouble. Nothing to the League about it." You\'re on the maximum wage.', data: {}, options: [{ id: 'take', label: '✉️ Take it', tone: 'danger' }, { id: 'no', label: '🙅 Hand it back' }] });
  }
  if (p.code === 'athletics' && leagueHere(state, 'athletics')?.status === 'amateur' && j.levelId !== 'minor' && !asked(state, 'envelope') && rng.chance(0.15)) {
    return ctx.prompt({ type: 'proSport.envelope', icon: '✉️', title: 'Appearance Money', text: 'A meeting promoter offers cash to run at his meet — "expenses", in a brown envelope. You\'re an amateur: if the federation finds out, you\'re banned for life.', data: {}, options: [{ id: 'take', label: '✉️ Take the envelope', tone: 'danger' }, { id: 'no', label: '🏅 Stay amateur' }] });
  }
  return cricketMoney(ctx, p);
}

function cricketMoney(ctx, p) {
  const { state, rng } = ctx;
  if (p.code !== 'cricket') return undefined;
  const y = yearNow(state);
  const c = cc(state);
  const star = ['starter', 'allStar'].includes(job(state).levelId);
  if (y === 1977 && star && ['GB', 'AU', 'PK', 'ZA', 'JM', 'TT', 'BB', 'GY'].includes(c) && !p.flags.packer) {
    p.flags.packer = true;
    return ctx.prompt({ type: 'proSport.packer', icon: '📺', title: 'World Series Cricket', text: 'An Australian television magnate is signing the world\'s best cricketers for his own floodlit series, in coloured clothes. The money is several times what the boards pay. The boards are furious.', data: {}, options: [{ id: 'sign', label: '✍️ Sign for Packer' }, { id: 'no', label: '🏏 Stay loyal to the board' }] });
  }
  const lg = leagueHere(state, 'cricket');
  const auction = ['IN', 'AU', 'GB', 'NZ', 'ZA', 'LK', 'BD', 'AF', 'JM', 'TT', 'BB', 'GY'].includes(c) && y >= 2008;
  if (star && auction && rng.chance(0.4) && once(p, `auction${y}`)) {
    if (!rng.chance(job(state).levelId === 'allStar' ? 0.7 : 0.3)) return ctx.log('Your name went under the hammer at the IPL auction. Nobody bid.', '🔨', 'warn');
    // Approximation: franchise fees in today's US dollars, a global market.
    const fee = rng.int(job(state).levelId === 'allStar' ? 400 : 60, job(state).levelId === 'allStar' ? 2000 : 400) * 1000;
    ctx.earn(fee, 'Franchise T20 contract (auction fee)', { wage: true });
    ctx.emit('fame:buzz', { amount: 4 });
    return ctx.log(`A franchise bought you at the IPL auction. Seven weeks of twenty-over cricket for $${fee.toLocaleString()}${lg?.t20 && c !== 'IN' ? `, and ${lg.t20} in your own summer` : ''}.`, '🔨', 'good');
  }
  return undefined;
}

/* ---------------- boxing ---------------- */

function fightYear(ctx, p) {
  const { state, rng } = ctx;
  const y = yearNow(state);
  const lg = leagueHere(state, 'boxing');
  if (lg?.status === 'banned') { if (once(p, `banned${y}`)) ctx.log('Professional boxing is against the law here. You fight abroad, or not at all.', '🚫', 'warn'); return; }
  const r = rating(state) || 60;
  const stage = stageOf(state);
  const fights = y < 1920 ? rng.int(8, 18) : y < 1960 ? rng.int(5, 12) : y < 1990 ? rng.int(3, 6) : rng.int(2, 4);
  const rec = (p.record ??= { w: 0, l: 0, d: 0, ko: 0 });
  let purse = 0;
  for (let i = 0; i < fights; i++) {
    const win = rng.chance(clamp(0.5 + (r - 60) / 70 - (stage >= 3 ? 0.08 : 0), 0.15, 0.9));
    const draw = !win && rng.chance(0.08);
    if (win) { rec.w++; if (rng.chance(0.5)) rec.ko++; } else if (draw) rec.d++; else { rec.l++; p.damage = (p.damage ?? 0) + rng.int(2, 7); }
    p.damage = (p.damage ?? 0) + 1;
    const scale = [0.01, 0.02, 0.15, 0.6, 0.08][stage ?? 1];
    purse += avg(ctx) * scale * rng.float(0.7, 1.6);
    // A detached retina cost a boxer his licence.
    if (rng.chance(0.004)) return retireHurt(ctx, p, 'a detached retina, and the board withdrew your licence');
  }
  if (rec.w + rec.l + rec.d) {
    // A manager's third and the trainer's tenth.
    ctx.earn(Math.round(purse * 0.57), 'Purses (after your manager\'s third and your trainer\'s tenth)', { selfEmployed: true });
    ctx.log(`${fights} fights this year. Your record: ${rec.w}–${rec.l}${rec.d ? `–${rec.d}` : ''} (${rec.ko} KOs).`, '🥊', 'info');
  }
  if (stage === 3 && r >= 70 && rng.chance(0.35)) titleFight(ctx, p, r);
  if (p.damage > 45 && once(p, 'slur')) { addCondition(ctx, 'tbi', { severity: 25 }); ctx.log('Your words have started to slur after a hard fight. The doctor used the old phrase: punch-drunk.', '🧠', 'bad'); }
  if (p.damage > 80 && rng.chance(0.4)) retireHurt(ctx, p, 'too many hard nights; the commission\'s doctor refused to renew your licence');
}

function titleFight(ctx, p, r) {
  const { state, rng } = ctx;
  const y = yearNow(state);
  const lg = leagueHere(state, 'boxing');
  const titles = (p.titles ??= []);
  const national = lg?.title ?? 'the national title';
  const world = y < 1921 ? 'the world championship' : y < 1962 ? 'the world title (NBA and New York)' : rng.pick(['the WBA world title', 'the WBC world title', ...(y >= 1983 ? ['the IBF world title'] : []), ...(y >= 1988 ? ['the WBO world title'] : [])]);
  const name = titles.includes(national) ? world : national;
  const won = rng.chance(clamp((r - 60) / 50, 0.15, 0.7));
  const big = name === world ? (y < 1960 ? rng.float(5, 30) : y < 1990 ? rng.float(10, 50) : rng.float(20, 150)) : rng.float(0.5, 2);
  ctx.earn(Math.round(avg(ctx) * big * 0.6), `Purse: a fight for ${name}`, { selfEmployed: true });
  if (!won) return ctx.log(`You fought for ${name} and lost on points over fifteen hard rounds.`, '🥊', 'warn');
  titles.push(name);
  ctx.emit('fame:buzz', { amount: name === world ? 18 : 6 });
  if (name === world) addHonor(state, { id: `sport.boxing.world.${y}`, source: 'sport', name: 'World boxing champion', icon: '🏆', prestige: 25, precedence: 12, citation: `${name}, ${y}.`, sport: true, year: y });
  return ctx.log(`You won ${name}. ${name === world ? 'Champion of the world: they raised your arm and the place went mad.' : 'A belt round your waist and your name in the papers.'}`, '🏆', 'milestone');
}

/* ---------------- the body ---------------- */

const INJURY = {
  football: ['a torn cruciate ligament', 1985], baseball: ['a torn elbow ligament', 1974], cricket: ['a stress fracture of the back', 1990], athletics: ['a ruptured Achilles tendon', 1990],
  basketball: ['a torn cruciate ligament', 1985], rugby: ['a broken neck', 9999],
};
function injuryYear(ctx, p) {
  const { state, rng } = ctx;
  if (p.code === 'boxing' || asked(state, 'injury')) return undefined;
  const [what, mendable] = INJURY[p.code] ?? INJURY.football;
  if (!rng.chance(p.code === 'rugby' ? 0.03 : 0.022)) return undefined;
  const y = yearNow(state);
  const surgery = y >= mendable;
  const fix = p.code === 'baseball' ? 'Tommy John surgery and eighteen months of rehab' : 'reconstruction and a year of rehab';
  p.injuries.push({ what, age: state.character.age });
  return ctx.prompt({ type: 'proSport.injury', icon: '🩼', title: 'The Injury', text: `${what.replace(/^./, (c) => c.toUpperCase())}. ${surgery ? `The surgeons can try ${fix}; most players come back.` : 'In these years, the surgeons can do little for it. Players rarely come back from this.'}`, data: { what, surgery }, options: [
    { id: 'rehab', label: surgery ? '🏥 Surgery and rehab' : '💪 Try to come back' }, { id: 'retire', label: '🎽 Retire' },
  ] });
}
function retireHurt(ctx, p, why) {
  const { state } = ctx;
  if (state.sport?.club) state.sport.club.retired = true;
  leaveJob(ctx, 'Retired through injury');
  p.flags.hurt = true;
  return ctx.log(`Your career is over: ${why}.`, '🩼', 'bad');
}

/* ---------------- afterwards ---------------- */

function retired(ctx, p) {
  const { state, rng } = ctx;
  p.retiredAt = state.character.age;
  p.active = false;
  if (['football', 'rugby', 'boxing'].includes(p.code) && rng.chance(0.4)) addCondition(ctx, 'arthritis', { severity: rng.int(15, 35), quiet: true });
  ctx.log(`You played your last ${p.code === 'boxing' ? 'fight' : 'game'} as a professional after ${p.seasons} season${p.seasons === 1 ? '' : 's'}.`, '🎽', 'milestone');
}

function afterYear(ctx, p) {
  const { state, rng } = ctx;
  const since = state.character.age - p.retiredAt;
  const y = yearNow(state);
  if (p.gig && state.character.age < (p.gig === 'umpire' ? 65 : 70)) ctx.earn(Math.round(avg(ctx) * (p.gig === 'umpire' ? 0.8 : p.gig === 'scout' ? 0.5 : clamp((state.fame?.score ?? 10) / 40, 0.2, 2))), { umpire: 'Umpiring fees', scout: 'Scouting fees', speaker: 'After-dinner speaking' }[p.gig], { selfEmployed: true });
  if (since === 1 && !state.career.job && state.character.age < 60 && !p.gig && !asked(state, 'second')) {
    const opts = [
      { id: 'coach', label: p.code === 'boxing' ? '🥊 Become a trainer' : p.code === 'football' && y >= 1990 ? '📋 Take your coaching badges' : '📋 Coach' },
      { id: 'scout', label: '🔭 Scout for a club', hint: 'Part-time: wet Tuesday nights at youth games' },
      p.code === 'cricket' ? { id: 'umpire', label: '🧑‍⚖️ Stand as a first-class umpire', hint: 'What many old pros did' } : null,
      y >= 1927 ? { id: 'media', label: y >= 1950 ? '🎙️ Broadcasting' : '📻 Radio commentary' } : null,
      (state.fame?.score ?? 0) >= 25 && y >= 1950 ? { id: 'speaker', label: '🍽️ The after-dinner circuit' } : null,
      { id: 'none', label: '🏡 Leave the game behind' },
    ].filter(Boolean);
    return ctx.prompt({ type: 'proSport.second', icon: '🧭', title: 'After the Game', text: 'A year out of the game. The phone rings less. What now?', data: {}, options: opts });
  }
  // The slide.
  if (since >= 1 && since <= 6 && !asked(state, 'slide') && rng.chance(0.25 + ((p.peak ?? 0) > avg(ctx) * 5 ? 0.1 : 0))) {
    const kind = rng.pick(['scheme', 'lifestyle', 'lost']);
    if (kind === 'lost') {
      ctx.stat('happiness', -8);
      return ctx.prompt({ type: 'proSport.slide', icon: '🌧️', title: 'Who Are You Now?', text: 'No dressing room, no crowd, no reason to get up. You\'ve been drinking more than you\'d admit.', data: { kind }, options: [
        { id: 'help', label: cc(state) === 'GB' && y >= 2000 ? '🤝 Call the Sporting Chance clinic' : '🤝 Get help' }, { id: 'drift', label: '🍺 Carry on' },
      ] });
    }
    return ctx.prompt({ type: 'proSport.slide', icon: kind === 'scheme' ? '📈' : '💸', title: kind === 'scheme' ? 'A Sure Thing' : 'The Wages Stopped', text: kind === 'scheme' ? `A former team-mate's adviser has a ${rng.pick(['nightclub', 'restaurant', 'property scheme', y >= 1995 ? 'film tax scheme' : 'pub chain'])} that can't lose. He wants your savings in it.` : 'The wages stopped; the cars, the house and the friends didn\'t.', data: { kind }, options: kind === 'scheme'
      ? [{ id: 'in', label: '💷 Put your money in', tone: 'danger' }, { id: 'no', label: '🙅 No' }]
      : [{ id: 'cut', label: '✂️ Sell the cars, downsize' }, { id: 'keep', label: '🏎️ Keep it all up', tone: 'danger' }] });
  }
  return undefined;
}

/** The manager's chair (British football says manager) and the sack. */
function staffYear(ctx, p) {
  const { state, rng } = ctx;
  const j = job(state);
  if (p.code === 'football' && j.levelId === 'headCoach' && ['GB', 'IE'].includes(cc(state)) && j.title !== 'Manager') j.title = 'Manager';
  if (j.levelId === 'headCoach' && rng.chance(0.15)) {
    ctx.earn(Math.round((j.salary ?? 0) * 0.5), 'Compensation for the rest of your contract', { wage: true });
    leaveJob(ctx, 'Sacked after a run of bad results');
    p.flags.sacked = (p.flags.sacked ?? 0) + 1;
    return ctx.log('Six defeats in eight and a vote of confidence from the board. A week later, the sack.', '🪓', 'bad');
  }
  return undefined;
}

export function proTick(main) {
  const { state } = main;
  if (!state.character.alive) return;
  const rng = rngOf(state);
  const ctx = { ...main, rng };
  const s = state.sport;
  if (playing(state)) {
    const p = pro(state);
    p.code ??= codeFor(state, rng);
    if (DISCIPLINES[p.code] && !s?.caps && sportOf(state).discipline !== p.code) state.sport.discipline = p.code;
    if (!p.active) {
      p.active = true; p.debut ??= state.character.age;
      const lg = leagueHere(state, p.code);
      main.log(lg?.status === 'pro' ? (job(state).levelId === 'minor' ? `A professional at last, in ${STAGES[p.code]?.[1] ?? 'the reserves'}: the first team in ${lg.top} is the next step.` : `Your professional debut in ${lg.top}.`) : lg ? `You play in ${lg.top}${lg.status === 'semi' ? ': match fees, and a day job besides' : lg.status === 'amateur' ? ', as an amateur: expenses and nothing more' : lg.status === 'none' ? ', but there is no paid game here for women yet' : ''}.` : `There is no professional ${codeLabel(state, p.code)} here: you play for what the gate will pay.`, CODES[p.code]?.icon ?? '🏟️', 'milestone');
    }
    p.seasons += 1;
    reprice(ctx, p);
    p.earned += job(state).salary ?? 0;
    if (p.code === 'boxing') fightYear(ctx, p);
    if (!playing(state)) return;
    clubChange(ctx, p);
    p.lastYears = state.sport?.club?.years;
    // Released from the reserves: most never make the first team.
    if (job(state).levelId === 'minor' && state.character.age >= 23 && (rating(state) || 50) < 60 && rng.chance(0.2)) {
      if (state.sport?.club) state.sport.club.retired = true;
      leaveJob(ctx, 'Released by the club');
      return main.log(`Released at ${state.character.age}. You never made the first team. ${yearNow(state) >= 1950 ? 'A few years in the lower leagues, then a proper job' : 'Back to the pit, the mill or the shop floor'}.`, '🪑', 'bad');
    }
    if (injuryYear(ctx, p)) return;
    contractYear(ctx, p);
    return;
  }
  const p = proOf(state);
  if (!p) { if (state.character.age <= 17) youthYear(ctx, null); return; }
  if (p.active) retired(ctx, p);
  if (!p.debut && state.character.age <= 17) return youthYear(ctx, p);
  if (staff(state)) return staffYear(ctx, p);
  if (p.retiredAt != null) afterYear(ctx, p);
}

const hireAthletics = (ctx, levelId, title = null) => {
  const prof = getProfession('athletics');
  return hire(ctx, { professionId: 'athletics', levelId, employer: createEmployer(ctx.rng, ctx.state, prof, ctx.state.character.regionId), ...(title ? { title } : {}) });
};

export const ProSportResolvers = {
  scout(ctx, data, optionId) {
    const p = pro(ctx.state);
    if (optionId !== 'trial') return ctx.log('You stayed in school and kept playing for fun.', '📚', 'info');
    if (!ctx.rng.chance(0.55)) return ctx.log('A morning\'s trial on a muddy pitch. They took two boys. Not you.', '🪑', 'warn');
    p.code = data.code;
    p.youth = { route: data.route, since: ctx.state.character.age };
    return ctx.log(`You were taken on: ${data.route}.`, '👟', 'milestone');
  },
  signPro(ctx, data, optionId) {
    if (optionId !== 'sign') return ctx.log('You turned the contract down for an education.', '🎓', 'info');
    if (!hireAthletics(ctx, 'minor')) return ctx.log('The contract was put off until you turned eighteen; by then they\'d signed someone else.', '🪑', 'warn');
    return ctx.log('You signed professional forms. Your first wage packet from the game.', '✍️', 'milestone');
  },
  agent(ctx, data, optionId) {
    if (optionId !== 'sign') return ctx.log('You kept doing your own contracts across the manager\'s desk.', '🤝', 'info');
    const p = pro(ctx.state);
    p.agent = { since: ctx.state.character.age, crooked: ctx.rng.chance(0.15) };
    return ctx.log('You signed with an agent. Your next contract will be bigger; ten per cent of it is his.', '🕴️', 'good');
  },
  arbitration(ctx, data, optionId) {
    const p = pro(ctx.state);
    if (optionId !== 'file') return ctx.log('You took the club\'s figure.', '🤝', 'info');
    if (ctx.rng.chance(0.45)) { p.raise = (p.raise ?? 1) * 1.3; return ctx.log('The arbitrator picked your figure. A big raise, and a frosty spring training.', '⚖️', 'good'); }
    return ctx.log('The arbitrator picked the club\'s figure, after their lawyer spent an hour listing your faults to your face.', '⚖️', 'warn');
  },
  boot(ctx, data, optionId) {
    if (optionId !== 'take') return ctx.log('You handed it back. The director didn\'t look at you again.', '🙅', 'info');
    ctx.earn(Math.round(ctx.today(1500)), 'Illegal payment', { informal: true });
    if (!ctx.rng.chance(0.15)) return ctx.log('You took it. Nobody said a word.', '✉️', 'warn');
    ctx.emit('fame:scandal', { severity: 6, headline: 'illegal payments at the club' });
    if (ctx.state.sport?.club) ctx.state.sport.club.retired = true;
    leaveJob(ctx, 'Suspended by the League over illegal payments', { fired: true });
    return ctx.log('A League commission found the club\'s secret payments. You were suspended along with the directors.', '⚖️', 'bad');
  },
  envelope(ctx, data, optionId) {
    if (optionId !== 'take') return ctx.log('You ran for nothing but the medal.', '🏅', 'info');
    ctx.earn(Math.round(ctx.today(3000)), 'Appearance money (under the table)', { informal: true });
    if (!ctx.rng.chance(0.1)) return ctx.log('Everyone at the meet had an envelope. Nobody said a word.', '✉️', 'warn');
    if (ctx.state.sport?.club) ctx.state.sport.club.retired = true;
    leaveJob(ctx, 'Banned for life for professionalism', { fired: true });
    return ctx.log('The federation found out. Banned from amateur athletics for life, for being paid to run.', '⚖️', 'bad');
  },
  packer(ctx, data, optionId) {
    if (optionId !== 'sign') return ctx.log('You stayed with the board. Some team-mates didn\'t.', '🏏', 'info');
    ctx.earn(Math.round(ctx.today(60000) * 2), 'World Series Cricket contract', { wage: true });
    ctx.emit('fame:buzz', { amount: 6 });
    return ctx.log(`You signed for World Series Cricket: night games, white balls, helmets, and real money.${cc(ctx.state) === 'GB' ? ' The authorities tried to ban you; the High Court said they couldn\'t.' : ' The board left you out of its Test side until the peace of 1979.'}`, '📺', 'milestone');
  },
  injury(ctx, data, optionId) {
    const { state, rng } = ctx;
    const p = pro(state);
    if (optionId === 'retire') return retireHurt(ctx, p, data.what);
    if (!rng.chance(data.surgery ? 0.8 : 0.25)) return retireHurt(ctx, p, `${data.what}; you never got back`);
    const j = job(state);
    if (j) j.performance = Math.max(0, (j.performance ?? 60) - 20);
    ctx.stat('fitness', -8);
    return ctx.log('A long year of rehab, alone in the gym while the others played. Then you were back.', '💪', 'good');
  },
  second(ctx, data, optionId) {
    const p = pro(ctx.state);
    if (optionId === 'coach') { hireAthletics(ctx, 'assistant', p.code === 'boxing' ? 'Boxing Trainer' : null); return ctx.log(p.code === 'boxing' ? 'You opened a gym and started teaching the next lot to keep their hands up.' : 'You went back into the game as a coach.', '📋', 'milestone'); }
    if (['scout', 'umpire', 'speaker'].includes(optionId)) { p.gig = optionId; return ctx.log({ scout: 'You became a scout: motorway service stations, youth games, and a notebook of names.', umpire: 'You went on the first-class umpires\' list. Same grounds, a white coat instead of whites.', speaker: 'You went on the after-dinner circuit, telling the same ten stories to a different room each week.' }[optionId], '🧭', 'good'); }
    if (optionId === 'media') {
      const prof = getProfession('contentCreator');
      hire(ctx, { professionId: 'contentCreator', levelId: (ctx.state.fame?.score ?? 0) >= 45 ? 'established' : 'fullTime', employer: createEmployer(ctx.rng, ctx.state, prof, ctx.state.character.regionId) });
      return ctx.log('You went into broadcasting, describing the game you used to play.', '🎙️', 'milestone');
    }
    return ctx.log('You walked away from the game.', '🏡', 'info');
  },
  slide(ctx, data, optionId) {
    const { state, rng } = ctx;
    const p = pro(state);
    if (data.kind === 'lost') {
      if (optionId === 'help') { ctx.stat('happiness', 6); return ctx.log('You talked to someone, for the first time. It helped more than you expected.', '🤝', 'good'); }
      ctx.stat('health', -4);
      return ctx.log('You carried on. The drinking didn\'t stop.', '🍺', 'bad');
    }
    if (data.kind === 'scheme') {
      if (optionId !== 'in') return ctx.log('You said no. Two years later, the papers ran a story about who lost money in it.', '🙅', 'good');
      const stake = Math.max(0, Math.round(state.finances.cash * rng.float(0.3, 0.6)));
      ctx.spend(stake, 'An investment', { allowDebt: true });
      if (rng.chance(0.3)) { ctx.earn(Math.round(stake * 1.3), 'Investment returns'); return ctx.log('Against the odds, it paid.', '📈', 'good'); }
      return ctx.log('It went bust inside two years, and your money with it.', '📉', 'bad');
    }
    if (optionId === 'cut') { ctx.stat('happiness', -3); return ctx.log('You sold the cars and moved somewhere smaller. It hurt, and it saved you.', '✂️', 'good'); }
    ctx.spend(Math.round(Math.max(avg(ctx), (p.peak ?? 0)) * 0.6), 'Keeping up the lifestyle', { allowDebt: true });
    return ctx.log(`You kept it all up.${state.finances.cash < 0 ? ' The money ran out, as it does for so many ex-pros; the creditors started calling.' : ''}`, '💸', 'bad');
  },
};

export const ProSportModule = { id: 'proSport', order: 31.45, onAgeUp: proTick, resolvers: ProSportResolvers };
