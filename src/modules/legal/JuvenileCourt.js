/**
 * Juvenile justice: a child charged with a crime goes to a juvenile (youth) court, which is
 * meant to rehabilitate rather than punish.
 *
 *   Diversion     A first, minor offence admitted: a youth caution, a restorative-justice meeting
 *                 with the victim and community service. No record.
 *   Adjudication  Denied, it goes to a hearing before a judge (no jury). Found responsible, the
 *                 court "adjudicates you delinquent" — not a conviction, but a juvenile record.
 *   Disposition   Probation, or for serious and repeat offending, a youth detention centre.
 *   Waiver        At 16–17, prosecutors can move a serious violent case to adult court, where the
 *                 sentence is an adult one (but never death, and rarely life).
 *   Sealing       At 18, a juvenile record is sealed — except for serious violence.
 */
import { addRecord } from '../../core/State.js';
import { clamp } from '../../core/Random.js';
import { OFFENSES } from './Offenses.js';
import { regionOf } from '../life/Regions.js';
import { priceLevel } from '../world/Countries.js';
import { ageOfResponsibility, doliIncapax, youthCourtHere, transferFactor, counselRight, youthFacility, birchHere, probationHere } from './YouthJustice.js';
import { yearNow } from '../world/Eras.js';

/** Offences serious enough to be waived to adult court at 16 or 17. */
const WAIVABLE = new Set(['murder', 'firstDegreeMurder', 'felonyMurder', 'manslaughter', 'armedRobbery', 'carjacking', 'kidnapping', 'rape', 'sexualAssault', 'aggravatedAssault', 'bankRobbery', 'drugTrafficking']);
const juvenileRecord = (state) => state.legal.record.filter((r) => r.juvenile);

/**
 * Called by charge() for anyone under 18. Returns true when the youth court handles it, false
 * when prosecutors have moved the case to adult court.
 */
export function juvenileCourt(ctx, { offenseId, context, evidence }) {
  const { state, rng } = ctx;
  const offense = OFFENSES[offenseId];
  const age = state.character.age;
  // Below the age of criminal responsibility no court can try you (legal/YouthJustice.js).
  const minAge = ageOfResponsibility(state);
  if (age < minAge) {
    ctx.log(`At ${Math.floor(age)} you are below the age of criminal responsibility here (${minAge}). The police took you home; ${yearNow(state) >= 1950 ? 'a social worker came round the next week' : 'your father dealt with it'}.`, '🧒', 'warn');
    ctx.stat('happiness', -3);
    return true;
  }
  // Before the youth courts, a child stood in the dock with adults.
  if (!youthCourtHere(state)) {
    state.legal.flags.tryAsAdult = true;
    ctx.log(`There is no court for children here yet. At ${Math.floor(age)} you stood in the dock with grown men, ${age < 14 ? 'your head barely over the rail' : 'and were tried as one of them'}.`, '⚖️', 'bad');
    return false;
  }
  if (age >= 16 && WAIVABLE.has(offenseId) && rng.chance(Math.min(0.95, (offenseId.includes('urder') || offenseId === 'rape' ? 0.8 : 0.4) * transferFactor(state)))) {
    state.legal.flags.tryAsAdult = true;
    ctx.log(`Prosecutors moved your case to adult court. At ${Math.floor(age)}, you will be tried — and sentenced — as an adult.`, '⚖️', 'bad');
    return false;
  }
  const first = !juvenileRecord(state).length && !state.legal.record.some((r) => r.severity !== 'infraction');
  const divertable = first && !(offense.violent && offense.severity === 'felony');
  const fee = counselRight(state) ? 0 : Math.round(3500 * priceLevel(state));
  ctx.prompt({
    type: 'legal.juvenile',
    icon: '🧒',
    title: 'Youth Court',
    text: `${context ? `${context[0].toUpperCase()}${context.slice(1)}. ` : ''}You're ${Math.floor(age)}, so the charge of ${offense.name.toLowerCase()} goes to the youth court. Your ${state.people?.list?.some((p) => p.alive && ['mother', 'father'].includes(p.relation)) ? 'parents sit' : 'social worker sits'} beside you.${divertable ? ' Because it\'s a first offence, the prosecutor will offer diversion if you admit it.' : ''}`,
    options: [
      { id: 'admit', label: divertable ? '🙇 Admit it and take diversion' : '🙇 Admit it', hint: divertable ? 'Community service and a meeting with the victim; no record' : 'A lighter disposition' },
      { id: 'deny', label: '🙅 Deny it: a hearing before the judge', hint: 'The court must prove it' },
      fee ? { id: 'lawyer', label: `👔 Parents hire a lawyer (${fee.toLocaleString()})`, hint: 'Better odds at the hearing' } : { id: 'lawyer', label: '👔 Take the lawyer the court appoints', hint: yearNow(state) >= 1967 && (state.character.countryId ?? 'US') === 'US' ? 'Your right since In re Gault (1967)' : 'Legal aid' },
    ],
    data: { offenseId, context, evidence, divertable, fee, doli: doliIncapax(state) },
  });
  return true;
}

/** How the youth court disposes of a case it has found proven. */
function dispose(ctx, data, { admitted }) {
  const { state, rng } = ctx;
  const offense = OFFENSES[data.offenseId];
  const priors = juvenileRecord(state).length;
  const serious = offense.severity === 'felony' && (offense.violent || priors >= 2 || (offense.prison?.[1] ?? 0) >= 8);
  const rec = { offenseId: data.offenseId, name: offense.name, severity: offense.severity, age: state.character.age, juvenile: true };
  if (serious && rng.chance(admitted ? 0.5 : 0.75)) {
    const years = clamp(Math.round(rng.int(1, 3) + priors * 0.5), 1, Math.max(1, 21 - Math.floor(state.character.age)));
    const city = regionOf(state).name.split(',')[0];
    const placed = youthFacility(state, { years, city });
    rec.sentence = `${years} yr youth detention`;
    addRecord(state, rec);
    state.legal.incarceration = { yearsLeft: years, total: years, facility: placed.facility, kind: 'juvenile', served: 0, youthEra: placed.era };
    ctx.log(`The court committed you to ${placed.facility} for ${years} year${years === 1 ? '' : 's'}.`, '🔒', 'death');
    ctx.stat('happiness', -18);
    ctx.emit('health:trauma', { amount: 8, source: 'youth detention' });
    ctx.emit('legal:incarcerated', { years, juvenile: true });
    return;
  }
  // The birch, where a court could still order it, instead of supervision.
  const birch = birchHere(state);
  if (birch && state.character.age < 16 && !offense.violent && rng.chance(0.5)) {
    rec.sentence = 'birched';
    addRecord(state, rec);
    ctx.stat('health', -3);
    ctx.stat('happiness', -10);
    ctx.emit('health:trauma', { amount: 4, source: 'a judicial birching' });
    ctx.log(`Found guilty of ${offense.name.toLowerCase()}. The court ordered ${birch}.`, '🪵', 'bad');
    return;
  }
  if (!probationHere(state)) {
    rec.sentence = 'bound over';
    addRecord(state, rec);
    ctx.stat('happiness', -5);
    ctx.log(`Found guilty of ${offense.name.toLowerCase()}. With no probation officers yet, the magistrate bound your father over to keep you in order, and let you go with a warning.`, '🧒', 'bad');
    return;
  }
  const probation = offense.severity === 'felony' ? 2 : 1;
  rec.sentence = `${probation} yr juvenile probation`;
  addRecord(state, rec);
  state.legal.probationYears = Math.max(state.legal.probationYears, probation);
  ctx.log(`Adjudicated delinquent: ${offense.name}. ${probation} year${probation === 1 ? '' : 's'} of juvenile probation — curfew, school every day, a probation officer who calls your parents.`, '🧒', 'bad');
  ctx.stat('happiness', -8);
}

export const JuvenileResolvers = {
  juvenile(ctx, data, optionId) {
    const { state, rng } = ctx;
    if (optionId === 'admit' && data.divertable) {
      state.legal.flags.diversions = (state.legal.flags.diversions ?? 0) + 1;
      // Restorative justice is a creature of the 1990s; before it, a caution or a warning.
      if (yearNow(state) < 1990) {
        ctx.stat('happiness', -2);
        return ctx.log(yearNow(state) < 1950 ? 'You admitted it. The magistrate gave you a talking-to from the bench and let you go: a first offence.' : 'You admitted it. A police caution at the station, your mother beside you. No court.', '🧹', 'warn');
      }
      ctx.log('You admitted it. Diversion: sixty hours of community service and a restorative-justice meeting where you had to look the victim in the eye. No record.', '🧹', 'warn');
      ctx.stat('happiness', -3);
      return;
    }
    if (optionId === 'admit') return dispose(ctx, data, { admitted: true });
    if (optionId === 'lawyer' && data.fee) ctx.spend(data.fee, 'Juvenile defence lawyer', { allowDebt: true });
    // Doli incapax: under 14 the prosecution must also prove you knew it was seriously wrong.
    const proven = rng.chance(clamp(data.evidence * (optionId === 'lawyer' ? 0.65 : 0.85) * (data.doli ? 0.7 : 1), 0.05, 0.95));
    if (!proven) {
      ctx.log('The judge found the case against you not proven. Dismissed.', '🧑‍⚖️', 'good');
      ctx.stat('happiness', 6);
      return;
    }
    return dispose(ctx, data, { admitted: false });
  },
};

/** At 18: the juvenile record is sealed, except for serious violence. */
export function sealJuvenileRecords(ctx) {
  const { state } = ctx;
  if (Math.floor(state.character.age) !== 18 || state.legal.flags.juvenileSealed) return;
  state.legal.flags.juvenileSealed = true;
  const list = juvenileRecord(state).filter((r) => !r.sealed && !(OFFENSES[r.offenseId]?.violent && r.severity === 'felony'));
  for (const r of list) r.sealed = true;
  if (list.length) ctx.log(`You turned 18 and your juvenile record (${list.length} matter${list.length === 1 ? '' : 's'}) was sealed. A fresh start, on paper.`, '🗃️', 'good');
}
