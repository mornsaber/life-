/**
 * Your spouse's working life, as the household lived it (the job itself climbs in
 * people/NpcCareers.js; the pay is earned into the household in PeopleEngine's partnerTick).
 *
 *   Who works    a married woman's odds of paid work, and of part-time work, by country and
 *                year: few before the Second World War, the long rise of the two-income
 *                household from the 1960s to the 1980s, near-universal work under Soviet-style
 *                regimes, Japan's custom of leaving work on marriage or the first child.
 *                Husbands (and wives of wives, husbands of husbands) follow their own sex's odds.
 *   Children     a newborn is a career break for many mothers (fewer as the century goes on);
 *                the youngest starting school (5) or secondary school (12) is the moment to go
 *                back, often part-time.
 *   The bar      under a marriage bar (career/EraPay.js: British teachers to 1944 and the civil
 *                service to 1946, Ireland's public service to 1973, Australia's to 1966,
 *                American airlines to 1968…) a wife can't keep, or take, that work.
 *   The gap      before an equal pay act a wife earns the women's rate (EraPay womensRate).
 *   Choices      ask your spouse to stay home or go back to work, part-time or full; move for
 *                their job; a joint purse or separate accounts, where the law lets a wife have
 *                money of her own (coverture; French wives' bank accounts from 1965).
 *   Her husband  a married woman in France needed her husband's consent to work until the law
 *                of 13 July 1965; in West Germany he could end her job until 1958, and she
 *                could work only "if compatible with her duties in marriage and family" until
 *                the 1977 marriage reform.
 *
 * person.work = { status: 'full'|'part'|'home'|'seeking'|'barred'|'retired', fte, asked, hours,
 *   employer, youngest, since }
 * state.people.purse = 'joint' | 'separate'
 *
 * Its own random stream, so none of this reshuffles the rest of your life.
 */
import { Random, clamp } from '../../core/Random.js';
import { ageOf, spouseOf, livingChildren, clampRel } from './People.js';
import { pickProfession, startCareer } from './NpcCareers.js';
import { PROFESSIONS } from '../career/JobTrees.js';
import { marriageBar, womensRate } from '../career/EraPay.js';
import { leaveJob } from '../career/CareerEngine.js';
import { yearNow, cityStateOfDay } from '../world/Eras.js';
import { successionLaw } from '../world/SuccessionLaw.js';
import { regionsHere } from '../life/Regions.js';

const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 4813) ^ (state.character.age * 3121 + 0x5b0e + salt)) >>> 0);
const cc = (state) => state.character.countryId ?? 'US';
const profOf = (id) => (id ? PROFESSIONS[id] ?? null : null);

/*
 * Married women in paid work, and the share of those working part-time, at census years.
 * Approximation: rounded from national censuses and labour-force surveys (US Census/BLS,
 * Britain's censuses and Labour Force Survey, the ABS, Statistics Sweden, the Japanese Labour
 * Force Survey, Soviet and Comecon statistics); farm wives and family helpers are left out
 * where the figures allow, and years between anchors are interpolated.
 */
const WIVES = {
  US: [[1890, 0.05, 0.1], [1920, 0.09, 0.1], [1940, 0.14, 0.15], [1950, 0.22, 0.2], [1960, 0.31, 0.25], [1970, 0.41, 0.3], [1980, 0.5, 0.28], [1990, 0.58, 0.26], [2000, 0.62, 0.25], [2020, 0.6, 0.24]],
  GB: [[1901, 0.1, 0.08], [1931, 0.1, 0.1], [1951, 0.26, 0.2], [1961, 0.35, 0.3], [1971, 0.49, 0.45], [1981, 0.62, 0.5], [1991, 0.71, 0.45], [2001, 0.72, 0.42], [2020, 0.75, 0.36]],
  IE: [[1926, 0.06, 0.1], [1961, 0.05, 0.15], [1971, 0.08, 0.2], [1981, 0.17, 0.25], [1991, 0.3, 0.3], [2001, 0.5, 0.33], [2020, 0.65, 0.3]],
  AU: [[1933, 0.06, 0.1], [1954, 0.13, 0.2], [1966, 0.26, 0.3], [1976, 0.42, 0.4], [1986, 0.49, 0.45], [2000, 0.6, 0.45], [2020, 0.7, 0.42]],
  NZ: [[1936, 0.05, 0.1], [1956, 0.12, 0.2], [1966, 0.24, 0.3], [1976, 0.38, 0.4], [1991, 0.57, 0.4], [2020, 0.7, 0.35]],
  CA: [[1931, 0.04, 0.1], [1951, 0.11, 0.15], [1961, 0.22, 0.2], [1971, 0.37, 0.25], [1981, 0.52, 0.25], [1991, 0.62, 0.25], [2020, 0.7, 0.2]],
  DE: [[1925, 0.15, 0.08], [1950, 0.25, 0.15], [1961, 0.33, 0.2], [1970, 0.36, 0.3], [1980, 0.48, 0.4], [1990, 0.55, 0.45], [2000, 0.65, 0.55], [2020, 0.73, 0.6]],
  FR: [[1950, 0.32, 0.15], [1962, 0.33, 0.15], [1975, 0.47, 0.17], [1990, 0.62, 0.25], [2000, 0.7, 0.3], [2020, 0.76, 0.27]],
  NL: [[1960, 0.07, 0.3], [1971, 0.14, 0.4], [1985, 0.35, 0.6], [2000, 0.6, 0.7], [2020, 0.75, 0.7]],
  SE: [[1950, 0.15, 0.2], [1965, 0.37, 0.4], [1975, 0.6, 0.5], [1985, 0.82, 0.45], [2000, 0.8, 0.33], [2020, 0.82, 0.25]],
  JP: [[1955, 0.5, 0.1], [1975, 0.45, 0.25], [1990, 0.52, 0.4], [2005, 0.5, 0.5], [2020, 0.65, 0.55]],
  CN: [[1949, 0.2, 0.05], [1958, 0.6, 0.03], [1980, 0.8, 0.03], [2000, 0.75, 0.05], [2020, 0.65, 0.07]],
  SOVIET: [[1913, 0.1, 0.05], [1928, 0.25, 0.05], [1940, 0.6, 0.05], [1960, 0.8, 0.03], [1970, 0.88, 0.03], [1990, 0.88, 0.05], [1995, 0.72, 0.08], [2020, 0.72, 0.08]],
  EAST: [[1938, 0.2, 0.05], [1955, 0.55, 0.04], [1970, 0.75, 0.04], [1989, 0.8, 0.05], [1995, 0.62, 0.08], [2020, 0.65, 0.1]],
  '*': [[1900, 0.08, 0.1], [1940, 0.12, 0.12], [1960, 0.25, 0.15], [1980, 0.42, 0.2], [2000, 0.56, 0.22], [2020, 0.62, 0.22]],
};
const SOVIET = ['RU', 'UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'KG', 'TJ', 'TM', 'UZ', 'EE', 'LV', 'LT'];
const EAST = ['PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'AL'];

function curve(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (SOVIET.includes(c) && y >= 1918) return WIVES.SOVIET;
  if (EAST.includes(c) && y >= 1946) return WIVES.EAST;
  if (c === 'DE' && y >= 1949 && y < 1991 && /East Germany/.test(cityStateOfDay(state, state.character.regionId)?.name ?? '')) return WIVES.EAST;
  return WIVES[c] ?? WIVES['*'];
}
function interp(rows, y) {
  if (y <= rows[0][0]) return rows[0].slice(1);
  for (let i = 1; i < rows.length; i++) {
    const [y1, w1, p1] = rows[i];
    if (y <= y1) {
      const [y0, w0, p0] = rows[i - 1];
      const t = (y - y0) / (y1 - y0);
      return [w0 + (w1 - w0) * t, p0 + (p1 - p0) * t];
    }
  }
  return rows.at(-1).slice(1);
}

/** Minor children at home: the youngest's age, or null. */
export function youngestAtHome(state) {
  const ages = livingChildren(state).filter((c) => c.custody !== 'ex' && ageOf(state, c) >= 0 && ageOf(state, c) < 18).map((c) => ageOf(state, c));
  return ages.length ? Math.min(...ages) : null;
}
const statist = (state) => SOVIET.includes(cc(state)) && yearNow(state) >= 1930 && yearNow(state) < 1991;

/** { work, part }: odds this spouse is in paid work, and of that, part-time. */
export function spouseWorkOdds(state, p) {
  const y = yearNow(state);
  const youngest = youngestAtHome(state);
  if (p.gender !== 'female') {
    // Husbands worked; a few stayed home with the children from the 1980s, more today.
    const home = y < 1970 ? 0.03 : y < 1990 ? 0.04 : y < 2010 ? 0.05 : 0.07;
    return { work: 1 - home - (youngest != null && youngest < 5 && y >= 1990 ? 0.02 : 0), part: y < 1980 ? 0.03 : y < 2000 ? 0.05 : 0.08 };
  }
  let [work, part] = interp(curve(state), y);
  // The curves are all married women: those without small children worked more than the average.
  if (youngest == null || youngest >= 12) work = Math.min(0.95, work * 1.15);
  else if (youngest < 5) {
    const c = cc(state);
    const soviet = statist(state) || curve(state) === WIVES.EAST;
    work *= soviet ? 0.85 : c === 'JP' ? (y < 2000 ? 0.45 : 0.65) : y < 1950 ? 0.3 : y < 1970 ? 0.45 : y < 1990 ? 0.65 : y < 2010 ? 0.8 : 0.85;
    if (!soviet) part = Math.min(0.85, part + 0.15);
  } else {
    work *= y < 1970 ? 0.75 : 0.92;
    if (!statist(state)) part = Math.min(0.85, part + 0.1);
  }
  return { work: clamp(work, 0, 0.97), part: clamp(part, 0, 0.9) };
}

/** The marriage bar on this spouse's trade (a wife only), or null. */
export function spouseBar(state, p, profession = profOf(p.career?.professionId)) {
  return p.gender === 'female' && profession ? marriageBar(state, profession) : null;
}

/** What the spouse earns this year at their hours and rate (in today's money). */
export function spouseEarnings(state, p) {
  if (!p?.job) return 0;
  if (ageOf(state, p) >= 65) return p.income ?? 0;
  const prof = profOf(p.career?.professionId);
  // The women's rate before equal pay (career/EraPay.js), read as it would be for her.
  const rate = p.gender === 'female' ? womensRate({ ...state, character: { ...state.character, gender: 'female' } }, { sector: prof?.sector ?? p.sector }) : 1;
  return Math.round((p.careerIncome ?? p.income ?? 0) * (p.work?.fte ?? 1) * rate);
}

/** Money a wife (or, in law, a husband) can't hold apart: why separate accounts aren't open, or null. */
export function purseBlock(state) {
  const s = spouseOf(state);
  if (!s) return 'You need a spouse';
  const her = state.character.gender === 'female';
  const wife = her || s.gender === 'female';
  const y = yearNow(state);
  if (wife && successionLaw(state).coverture) return 'Under coverture a wife\'s money and wages belong to her husband in law';
  if (her && cc(state) === 'FR' && y < 1966) return 'A French wife needs her husband\'s consent to open a bank account (until the law of 13 July 1965)';
  // Approximation: West German wives could open their own accounts from about 1962.
  if (her && cc(state) === 'DE' && y < 1962) return 'The bank wants your husband\'s signature to open an account';
  return null;
}
const purseOf = (state) => (state.people?.purse === 'separate' && !purseBlock(state) ? 'separate' : 'joint');

/**
 * What the spouse keeps of their pay (spent on themselves, or saved in their own name); the
 * rest goes into the household. Joint: half. Separate: they pay half the household's living
 * costs and keep the rest.
 */
export function spouseKept(state, p) {
  const pay = p.income ?? 0;
  if (purseOf(state) === 'joint') return Math.round(pay * 0.5);
  const half = Math.round((state.finances?.lastYear?.living ?? pay) * 0.5);
  return Math.round(pay - Math.min(pay * 0.5, half));
}

/** The law that a wife needs her husband's leave to work (you, a married woman), or null. */
export function wifeWorkLaw(state) {
  if (state.character.gender !== 'female' || !spouseOf(state) || spouseOf(state).gender !== 'male') return null;
  const y = yearNow(state);
  if (cc(state) === 'FR' && y < 1966) return { until: 1965, strong: true, text: 'Under the Code civil your husband may forbid you a job (until the law of 13 July 1965)' };
  if (cc(state) === 'DE' && y < 1958) return { until: 1958, strong: true, text: 'Under the Civil Code your husband can give notice on your job for you (until the Equal Rights Act, 1958)' };
  if (cc(state) === 'DE' && y < 1977) return { until: 1977, strong: false, text: 'In law you may work only "if it is compatible with your duties in marriage and family" (until the 1977 marriage reform)' };
  return null;
}

const ON_JOB = ['full', 'part'];
/** Their work record, or (before their first year married) what it would read as. */
export const workOf = (p) => p.work ?? { status: p.retired ? 'retired' : p.job ? 'full' : 'home', fte: 1, asked: null, hours: null };
const skip = (state, p) => !p || p.service || p.royal || p.enslaved || state.royal || /family business|^Owner, /.test(p.job ?? '');
const their = (p) => (p.gender === 'female' ? 'her' : p.gender === 'male' ? 'his' : 'their');
const aJob = (t) => `${/^[AEIOU]/i.test(t) ? 'an' : 'a'} ${t.replace(/\s+(?:I{1,3}|IV|V)$/, '').toLowerCase()}`;

/** Where they work, in the words of the year and place. */
export function employerFor(state, p, rng) {
  const prof = profOf(p.career?.professionId);
  const id = prof?.id ?? '';
  const c = cc(state);
  const y = yearNow(state);
  const brit = ['GB', 'IE', 'AU', 'NZ', 'ZA', 'IN'].includes(c);
  if (id === 'education') return y < 1900 ? 'the village school' : 'a local school';
  if (['nursing', 'medical', 'caregiving', 'pharmacy'].includes(id)) return 'the local hospital';
  if (id === 'police') return 'the police';
  if (id === 'postal') return 'the post office';
  if (['railroad', 'steamRailway'].includes(id)) return c === 'US' ? 'the railroad' : 'the railway';
  if (id === 'retail') return c === 'US' ? 'a store downtown' : 'a shop in town';
  if (['millWork', 'manufacturing'].includes(id)) return y < 1940 ? 'the mill' : 'a factory in town';
  if (id === 'domesticService') return 'a family in town';
  if (id === 'agriculture') return 'a farm nearby';
  if (id === 'library') return 'the public library';
  if (prof?.sector === 'municipal') return brit ? 'the council' : 'the city';
  if (['federal', 'state', 'public'].includes(prof?.sector)) return c === 'US' ? 'the government' : 'the civil service';
  const name = rng.pick(['Harbour', 'Summit', 'Meridian', 'Standard', 'Northern', 'Atlas', 'Westbrook', 'Allied']);
  return `${name} ${y < 1920 ? '& Co.' : c === 'US' ? 'Inc.' : brit ? 'Ltd' : '& Co.'}`;
}

/** Back to work: their own trade where it's open to them, or something new of their day. */
function findWork(ctx, rng, p) {
  const { state } = ctx;
  const age = ageOf(state, p);
  const own = profOf(p.career?.professionId);
  let started = false;
  if (own && !spouseBar(state, p, own) && !p.career.lostAt) {
    const ladder = own.levels.filter((l) => !l.appointed);
    const was = Math.max(0, ladder.findIndex((l) => l.id === p.career.levelId));
    const out = state.character.age - (p.work?.since ?? state.character.age);
    startCareer(rng, state, p, own, { age, levelIdx: Math.max(0, was - (out >= 4 ? 1 : 0)) });
    started = true;
  } else {
    for (let i = 0; i < 6 && !started; i++) {
      const prof = pickProfession(rng, state, p, p.life?.edu ?? p.edu ?? 'highschool');
      if (prof && !spouseBar(state, p, prof)) { startCareer(rng, state, p, prof, { age }); started = true; }
    }
  }
  if (!started) return false;
  p.homemaker = false;
  p.work.employer = employerFor(state, p, rng);
  p.work.employerOf = p.career?.professionId ?? null;
  return true;
}

/** Put the spouse into a status, saying so. */
function setStatus(ctx, rng, p, status, why = '') {
  const { state } = ctx;
  const w = p.work;
  const was = w.status;
  const name = p.firstName;
  if (status === 'home') {
    const job = p.job;
    if (job) { p.job = null; p.income = 0; }
    p.homemaker = true;
    w.status = 'home';
    w.since = state.character.age;
    if (job && was) ctx.log(`${name} gave up ${their(p)} job as ${aJob(job).replace(/^an? /, '')} ${why || (youngestAtHome(state) != null && youngestAtHome(state) < 12 ? 'to stay home with the children' : 'to keep house')}.`, '🏠', 'info');
    return;
  }
  if (!p.job && !findWork(ctx, rng, p)) { w.status = 'seeking'; return; }
  w.fte = status === 'part' ? 0.5 : 1;
  w.status = status;
  if (['home', 'barred', 'seeking'].includes(was)) ctx.log(`${name} went back to work${status === 'part' ? ' part-time' : ''}: ${aJob(p.job)} at ${w.employer ?? 'a new place'}.`, '💼', 'good');
  else if (was === 'full' && status === 'part') ctx.log(`${name} went part-time as ${aJob(p.job)}.`, '⏱️', 'info');
  else if (was === 'part' && status === 'full') ctx.log(`${name} went back to full-time hours.`, '⏰', 'info');
}

/** Roll where a spouse stands this year, from the odds and any choice you made together. */
export function rollWork(state, p, rng) {
  const w = p.work ?? {};
  const { work, part } = spouseWorkOdds(state, p);
  if (w.asked === 'home') return 'home';
  const working = w.asked === 'work' || rng.chance(work);
  if (!working) return 'home';
  if (w.hours) return w.hours;
  return rng.chance(part) ? 'part' : 'full';
}

/** A spouse's year: job loss, the bar, a newborn, the children starting school, retirement. */
export function spouseYear(ctx, rng = rngOf(ctx.state)) {
  const { state } = ctx;
  const p = spouseOf(state);
  if (skip(state, p)) return;
  const age = ageOf(state, p);
  if (age < 18) return;
  const w = (p.work ??= { status: null, fte: 1, asked: null, hours: null, since: state.character.age });
  p.homemakerAsked = true;
  if (age >= 65 || p.retired) {
    if (w.status !== 'retired' && w.status) w.status = 'retired';
    w.status ??= 'retired';
    return;
  }
  // Their year as it came out of NpcLives and CastAtWork: a lost job, a new one.
  if (ON_JOB.includes(w.status) && !p.job) {
    w.status = 'seeking';
    ctx.log(`${p.firstName} is out of work and looking for a job.`, '📦', 'warn');
  } else if (['seeking', 'home'].includes(w.status) && p.job) {
    w.status = (w.fte ?? 1) < 1 ? 'part' : 'full';
    p.homemaker = false;
  }
  if (p.job && (!w.employer || (w.employerOf && w.employerOf !== p.career?.professionId))) { w.employer = employerFor(state, p, rng); w.employerOf = p.career?.professionId ?? null; }
  // The marriage bar: a wife can't keep that work.
  const bar = spouseBar(state, p);
  if (bar && p.job) {
    const job = p.job;
    p.job = null; p.income = 0;
    w.status = 'barred';
    w.since = state.character.age;
    ctx.log(`${p.firstName} had to give up ${their(p)} post as ${aJob(job).replace(/^an? /, '')}: married women aren't kept on in ${bar.what} (until ${bar.until}).`, '💍', 'warn');
    return;
  }
  if (w.status === 'barred' && !bar) w.status = 'home';
  const youngest = youngestAtHome(state);
  const turned = youngest !== w.youngest && youngest != null && [0, 5, 12].includes(youngest);
  w.youngest = youngest;
  const first = !w.status;
  if (!first && !turned && !rng.chance(0.1)) return;
  let next = rollWork(state, p, rng);
  // A working spouse doesn't give up work on a whim: half the passing urges to stay home come to nothing.
  if (!first && !turned && next === 'home' && ON_JOB.includes(w.status) && !w.asked && rng.chance(0.5)) next = w.status;
  if (next === w.status) return;
  if (first && next === 'home') { w.status = 'home'; if (p.job) { p.job = null; p.income = 0; } p.homemaker = true; return; }
  if (w.status === 'barred' && next !== 'home' && rng.chance(0.6)) return;
  setStatus(ctx, rng, p, next, youngest === 0 && turned ? 'when the baby came' : '');
}

/** Now and then a better job for your spouse in another city: the family decides (castAtWork.transfer). */
function relocationOffer(ctx, rng) {
  const { state } = ctx;
  const p = spouseOf(state);
  if (!p?.job || p.work?.status !== 'full' || state.prompts.some((x) => x.type === 'castAtWork.transfer')) return;
  const prof = profOf(p.career?.professionId);
  const grade = prof?.levels.find((l) => l.id === p.career?.levelId)?.grade ?? 1;
  // Head-office moves for the senior private staff are CastAtWork's own; this is the rest.
  if (prof?.sector === 'private' && grade >= 5) return;
  // Families seldom moved for a wife's job before the 1970s.
  const odds = (p.gender === 'female' && yearNow(state) < 1970 ? 0.006 : 0.02);
  if (!rng.chance(odds)) return;
  const cities = regionsHere(state).filter((r) => r.id !== state.character.regionId);
  if (!cities.length) return;
  const to = rng.pick(cities);
  ctx.prompt({
    type: 'castAtWork.transfer',
    icon: '📬',
    title: `A job for ${p.firstName} in ${to.name}`,
    text: `${p.firstName} has been offered a better post in ${to.name}: more money, more responsibility, and a move.`,
    options: [
      { id: 'move', label: `🚚 Move to ${to.name} for ${p.firstName}'s job`, hint: 'Their pay rises; you start again there' },
      { id: 'apart', label: '🚆 Live apart in the week', hint: 'More money, less of each other' },
      { id: 'decline', label: '🏠 Ask them to turn it down', hint: 'You stay put; they may resent it' },
    ],
    data: { personId: p.id, regionId: to.id },
  });
}

/** You, a married woman, where your husband had a say over your job in law. */
function husbandsSay(ctx, rng) {
  const { state } = ctx;
  const law = wifeWorkLaw(state);
  const s = spouseOf(state);
  if (!law || !state.career.job || !s || (s.relationship ?? 60) >= 55 || s.work?.objected || state.prompts.some((x) => x.type === 'spouseWork.husband')) return;
  if (!rng.chance(0.06)) return;
  s.work = { ...(s.work ?? {}), objected: true };
  ctx.prompt({
    type: 'spouseWork.husband',
    icon: '⚖️',
    title: `${s.firstName} wants you home`,
    text: `${s.firstName} says a wife's place is at home and wants you to give up your job. ${law.text}.`,
    options: [
      { id: 'quit', label: '🏠 Give up the job', hint: 'Peace at home' },
      { id: 'refuse', label: '💼 Keep working', hint: law.strong ? 'He has the law on his side' : 'He could take it to court' },
    ],
    data: { strong: law.strong },
  });
}

/** Your answer on asking: do they agree? */
function agrees(state, p, ask, rng) {
  const y = yearNow(state);
  const youngest = youngestAtHome(state);
  const rel = (p.relationship ?? 60) >= 70 ? 0.1 : (p.relationship ?? 60) < 35 ? -0.2 : 0;
  if (ask === 'home') {
    // Where a husband decided in law, his wife had no choice.
    if (p.gender === 'female' && state.character.gender === 'male' && ((cc(state) === 'FR' && y < 1966) || (cc(state) === 'DE' && y < 1958))) return true;
    const base = p.gender === 'male' ? (y < 1980 ? 0.1 : 0.35) : y < 1960 ? 0.85 : y < 1980 ? 0.6 : y < 2000 ? 0.4 : 0.3;
    return rng.chance(clamp(base + (youngest != null && youngest < 5 ? 0.25 : 0) + rel, 0.05, 0.98));
  }
  const base = p.gender === 'male' ? 0.95 : y < 1960 ? 0.55 : 0.85;
  return rng.chance(clamp(base - (youngest != null && youngest < 5 && p.gender === 'female' ? 0.15 : 0) + rel, 0.05, 0.98));
}

export const SpouseWorkModule = {
  id: 'spouseWork',
  // After the people's own year (NpcLives 8.5), before the news from their work (CastAtWork 8.6).
  order: 8.55,
  setup(engine) {
    // Japan and Korea: a bride at a big firm was expected to leave on marriage (kotobuki taisha).
    engine.bus.on('people:married', ({ ctx }) => {
      if (!ctx) return;
      const { state } = ctx;
      const p = spouseOf(state);
      const until = { JP: 1986, KR: 1988 }[cc(state)];
      if (!p?.job || p.gender !== 'female' || !until || yearNow(state) >= until || profOf(p.career?.professionId)?.sector !== 'private') return;
      if (!rngOf(state, 77).chance(0.6)) return;
      p.work = { status: 'home', fte: 1, asked: null, hours: null, since: state.character.age };
      p.job = null; p.income = 0; p.homemaker = true;
      ctx.log(`${p.firstName} left ${their(p)} firm on your marriage, as women there were expected to.`, '🎎', 'info');
    });
  },
  onAgeUp(ctx) {
    const rng = rngOf(ctx.state);
    spouseYear(ctx, rng);
    relocationOffer(ctx, rng);
    husbandsSay(ctx, rng);
  },
  actions: {
    /** Ask your spouse to stay home (if working) or go back to work (if not). */
    ask(ctx) {
      const { state } = ctx;
      const p = spouseOf(state);
      if (skip(state, p) || ageOf(state, p) < 18) return;
      p.work ??= { ...workOf(p), since: state.character.age };
      if (p.work.status === 'retired') return;
      if (state.yearly['spouseWork.ask']) return ctx.toast('You talked about it this year already.', 'warn');
      state.yearly['spouseWork.ask'] = 1;
      const rng = rngOf(state, 13);
      const w = p.work;
      const toHome = ON_JOB.includes(w.status) || w.status === 'seeking';
      if (!toHome) {
        const own = spouseBar(state, p);
        if (!agrees(state, p, 'work', rng)) {
          p.relationship = clampRel((p.relationship ?? 60) - 3);
          return ctx.log(`${p.firstName} would rather stay home for now.`, '🏠', 'info');
        }
        w.asked = 'work';
        setStatus(ctx, rng, p, w.hours ?? (youngestAtHome(state) != null && youngestAtHome(state) < 12 ? 'part' : 'full'));
        if (w.status === 'seeking') ctx.log(`${p.firstName} is looking for work${own ? `: married women aren't taken on in ${own.what} (until ${own.until})` : ''}.`, '🔎', 'info');
        return;
      }
      if (!agrees(state, p, 'home', rng)) {
        p.relationship = clampRel((p.relationship ?? 60) - 5);
        return ctx.log(`${p.firstName} said no: ${p.gender === 'female' ? 'she' : p.gender === 'male' ? 'he' : 'they'} is keeping ${their(p)} job.`, '💼', 'warn');
      }
      w.asked = 'home';
      w.hours = null;
      p.relationship = clampRel((p.relationship ?? 60) - (yearNow(state) < 1960 ? 1 : 4));
      setStatus(ctx, rng, p, 'home', 'at your asking');
    },
    /** Part-time or full-time hours. */
    hours(ctx) {
      const { state } = ctx;
      const p = spouseOf(state);
      if (!p?.job || !ON_JOB.includes(p.work?.status)) return;
      if (state.yearly['spouseWork.ask']) return ctx.toast('You talked about it this year already.', 'warn');
      state.yearly['spouseWork.ask'] = 1;
      const to = p.work.status === 'full' ? 'part' : 'full';
      if (!rngOf(state, 29).chance(0.75)) return ctx.log(`${p.firstName}'s employer wouldn't change ${their(p)} hours.`, '🙅', 'info');
      p.work.hours = to;
      setStatus(ctx, rngOf(state, 31), p, to);
    },
    /** Joint purse or separate accounts. */
    purse(ctx) {
      const { state } = ctx;
      const p = spouseOf(state);
      const block = purseBlock(state);
      if (block) return ctx.toast(`${block}.`, 'warn');
      const to = purseOf(state) === 'joint' ? 'separate' : 'joint';
      state.people.purse = to;
      const theyEarnMore = (p.income ?? 0) > (state.career.job?.salary ?? 0);
      if (to === 'separate') p.relationship = clampRel((p.relationship ?? 60) + (theyEarnMore ? 2 : -4));
      ctx.log(to === 'separate' ? `You and ${p.firstName} keep separate accounts now: each pays half the household bills and keeps the rest.` : `You and ${p.firstName} pooled your money into a joint account.`, '👛', 'info');
    },
  },
  resolvers: {
    husband(ctx, data, optionId) {
      const { state } = ctx;
      const s = spouseOf(state);
      if (optionId === 'quit') {
        leaveJob(ctx, 'Gave up work at your husband\'s wish');
        if (s) s.relationship = clampRel((s.relationship ?? 60) + 8);
        return;
      }
      ctx.stat('stress', 8);
      if (s) s.relationship = clampRel((s.relationship ?? 60) - 10);
      if (data.strong && rngOf(state, 41).chance(0.4)) {
        leaveJob(ctx, 'Your husband gave your employer notice for you, as the law allowed');
        return ctx.log('Your husband went to your employer, and the law was on his side. You lost the job.', '⚖️', 'bad');
      }
      ctx.log('You kept working. The arguments at home did not stop.', '💼', 'warn');
    },
  },
};
