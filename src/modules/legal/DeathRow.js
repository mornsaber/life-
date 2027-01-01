/**
 * Death row, deeper: the long wait, execution dates and stays, the rulings that emptied death
 * rows, the innocent freed by DNA, and the lawyers who take the appeals.
 *
 * Prison.js runs the yearly odds (appeals, commutation, execution where the state still
 * executes); LawOfTheDay.js the gallows and guillotine of earlier years and abolition by country
 * (Britain 1965, Canada 1976, France 1981 …). This module adds:
 *
 *   Furman v. Georgia  June 1972: the U.S. Supreme Court struck down every death-penalty law
 *                 in the country, and every American death sentence (some 600) became life.
 *                 California's own Supreme Court had done the same in February (People v.
 *                 Anderson). New laws came back in 1976 (Gregg v. Georgia), but not for those
 *                 already commuted.
 *   Execution dates  where executions are carried out, a warrant sets a date: a last habeas
 *                 petition, a plea for clemency to the governor (or the head of state), letters.
 *                 A stay lifts the date for a time. In Japan there are no dates: the condemned
 *                 are told on the morning itself.
 *   The long wait  years in a cell 23 hours a day; what it does to people.
 *   Exoneration  DNA freed its first wrongly convicted American in 1989 (the Innocence Project
 *                 from 1992); England's Criminal Cases Review Commission opened in 1997. The
 *                 wrongly convicted can walk out, with compensation.
 *   The other side of the glass  a lawyer in a state that executes may take a capital appeal.
 *
 * state.deathRow = { seed, furman, exonerated, capitalCases }
 * inc.deathRow gains: warrants (count), stayUntil (age), lastWait (age)
 * Its own random stream.
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { STATES } from '../life/States.js';
import { stateOf } from '../life/Regions.js';
import { clemencyFrom } from './Clemency.js';
import { deathPenaltyIn, deathPenaltyHere } from './JusticeSystem.js';
import { release, DEATH_ROW_YEARS_BEFORE_EXECUTION } from './Prison.js';
import { maxSecurityPrison } from './prisons/PrisonNames.js';

export const FURMAN_YEAR = 1972;
export const DNA_FROM = { US: 1989, GB: 1997, CA: 1992, AU: 2000, IE: 1993, NZ: 2020 };
/** Where the condemned are told only on the morning of the execution. */
const NO_DATE = ['JP'];

const drng = (state) => {
  state.deathRow ??= {};
  const d = state.deathRow;
  d.seed = ((d.seed ?? (((state.world?.seed ?? 13) * 3266489917) >>> 0)) * 1664525 + 1013904223) >>> 0;
  return new Random(d.seed);
};

/** The country a death sentence was passed in. */
export const rowCountry = (row) => (row?.state && STATES[row.state]?.country) || (row?.routine ? null : 'US');
/** Who can spare a condemned prisoner (lower-case, for the middle of a sentence). */
export const clemencyBy = (state, row) => clemencyFrom(state, row).replace(/^The /, 'the ');
const sentencedYear = (state, row) => yearNow(state) - (state.character.age - (row.sentencedAge ?? state.character.age));

/** Furman v. Georgia: an American death sentence passed before mid-1972 becomes life. */
export function furmanApplies(state, row) {
  if (!row || rowCountry(row) !== 'US') return false;
  return yearNow(state) >= FURMAN_YEAR && sentencedYear(state, row) <= FURMAN_YEAR;
}

function commuteToLife(ctx, text) {
  const inc = ctx.state.legal.incarceration;
  delete inc.deathRow;
  inc.yearsLeft = inc.total = 20;
  inc.facility = maxSecurityPrison(ctx.state) ?? 'a maximum-security prison';
  ctx.log(text, '⚖️', 'good');
  ctx.stat('happiness', 10);
}

/** Lines for the long wait, by place and time. */
function waitLine(state, row, years) {
  const c = rowCountry(row) ?? state.character.countryId ?? 'US';
  const y = yearNow(state);
  if (NO_DATE.includes(c)) return `Year ${years} in the detention house. Every morning you listen for the footsteps that stop at a door: in Japan the condemned are told on the day itself.`;
  if (c === 'US' && y >= 1980) return `Year ${years} on death row: a cell the size of a parking space, twenty-three hours a day, an hour alone in a cage outside. Men you knew have walked down the corridor and not come back.`;
  if (c === 'US') return `Year ${years} on death row. You count the men who have gone to the chair since you came.`;
  return `Year ${years} under sentence of death. The waiting is its own sentence.`;
}

function warrantPrompt(ctx, row) {
  const { state } = ctx;
  row.warrants = (row.warrants ?? 0) + 1;
  ctx.prompt({
    type: 'deathRow.warrant', icon: '📜', title: 'An Execution Date',
    text: `A warrant has been signed: your execution is set for thirty days from now${row.method ? `, by ${row.method}` : ''}. Your lawyer has one more petition in her; ${clemencyBy(state, row)} can still say no to the state.`,
    data: {},
    options: [
      { id: 'habeas', label: rowCountry(row) === 'US' ? '⚖️ A last habeas petition' : '⚖️ A last appeal', hint: 'A lawyer\'s fees, and a judge\'s mercy' },
      { id: 'clemency', label: '🕊️ Beg for clemency', hint: `Rarely granted by ${clemencyBy(state, row)}` },
      { id: 'letters', label: '✉️ Write your letters', hint: 'Make your peace' },
    ],
  });
}

function capitalCasePrompt(ctx) {
  const { state } = ctx;
  state.deathRow.capitalCases = (state.deathRow.capitalCases ?? 0) + 1;
  ctx.prompt({
    type: 'deathRow.capitalCase', icon: '⚖️', title: 'A Capital Appeal',
    text: `A man on death row in ${stateOf(state)?.name ?? 'the state'} has an execution date and no lawyer. His trial lawyer slept through parts of it. The resource center asks whether you'll take the appeal, unpaid.`,
    data: {},
    options: [
      { id: 'take', label: '⚖️ Take the case', hint: 'Hundreds of unpaid hours' },
      { id: 'decline', label: '🙅 Decline' },
    ],
  });
}

export const DeathRowModule = {
  id: 'deathRow',
  // Before the justice system's yearly tick (legal/index.js, order 35) so a commutation lands first.
  order: 34.8,
  init(state) { state.deathRow ??= {}; },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.legal || !state.character.alive) return;
    const rng = drng(state);
    const inc = state.legal.incarceration;
    const row = inc?.deathRow;
    const y = yearNow(state);
    if (row) {
      // Furman v. Georgia, June 1972.
      if (!row.routine && furmanApplies(state, row)) {
        state.deathRow.furman = y;
        return commuteToLife(ctx, `Furman v. Georgia: the Supreme Court struck down every death-penalty law in America. Your sentence, and those of six hundred others, became life imprisonment.`);
      }
      const years = state.character.age - (row.sentencedAge ?? state.character.age);
      // The wrongly condemned, freed by DNA.
      if (state.legal.flags?.wronglyConvicted && exonerationTick(ctx, rng, true)) return;
      const dp = row.routine ? null : deathPenaltyIn(row.state);
      const c = rowCountry(row);
      if (dp?.status === 'active' && !NO_DATE.includes(c) && years >= DEATH_ROW_YEARS_BEFORE_EXECUTION - 4 && !(row.stayUntil > state.character.age) && rng.chance(0.25) && !state.prompts.some((p) => p.type === 'deathRow.warrant')) {
        return warrantPrompt(ctx, row);
      }
      if (years >= 1 && (row.lastWait ?? -9) + 3 <= state.character.age) {
        row.lastWait = state.character.age;
        ctx.log(waitLine(state, row, years), '⛓️', 'bad');
        ctx.stat('stress', 4);
      }
      return;
    }
    // Wrongly convicted and serving a long term: DNA and review commissions.
    if (inc && state.legal.flags?.wronglyConvicted && (inc.total ?? 0) >= 5 && exonerationTick(ctx, rng, false)) return;
    // A lawyer in a state that executes.
    const job = state.career?.job;
    const law = String(job?.professionId ?? '').replace(/^[a-z]{2}_/, '') === 'law';
    if (law && !inc && (state.character.countryId ?? 'US') === 'US' && y >= 1976 && deathPenaltyHere(state)?.status === 'active' && !state.prompts.some((p) => p.type === 'deathRow.capitalCase') && rng.chance(0.04)) capitalCasePrompt(ctx);
  },
  resolvers: {
    warrant(ctx, data, optionId) {
      const { state, rng } = ctx;
      const inc = state.legal.incarceration;
      const row = inc?.deathRow;
      if (!row) return;
      if (optionId === 'habeas') {
        const paid = ctx.spend(ctx.today(15000), 'Habeas corpus petition', { credit: true });
        if (rng.chance(paid ? 0.55 : 0.35)) {
          row.stayUntil = state.character.age + 2;
          return ctx.log(`Six hours before the date, ${rowCountry(row) === 'US' ? 'a federal judge' : 'the appeal court'} granted a stay of execution${paid ? '' : ' on a petition you wrote yourself in the law library'}. You were walked back to your cell.`, '⚖️', 'good');
        }
        return ctx.log('The petition was denied, and the appeal from the denial. The date stands.', '⚖️', 'bad');
      }
      if (optionId === 'clemency') {
        if (rng.chance(0.04 + (state.legal.flags?.wronglyConvicted ? 0.08 : 0))) return commuteToLife(ctx, `${clemencyFrom(state, row)} commuted your sentence to life imprisonment.`);
        row.stayUntil = state.character.age + 1;
        return ctx.log(`${clemencyFrom(state, row)} refused clemency. A court granted a short reprieve on other grounds; the next date will come.`, '🕊️', 'bad');
      }
      ctx.stat('stress', -6);
      ctx.stat('happiness', 2);
      row.stayUntil = state.character.age + 1;
      ctx.log('You wrote to everyone you ever loved. Then the date was stayed while another case went up to the highest court.', '✉️', 'info');
    },
    capitalCase(ctx, data, optionId) {
      const { state, rng } = ctx;
      if (optionId !== 'take') return ctx.log('You said no. You read about the execution in the paper.', '📰', 'info');
      ctx.stat('stress', 10);
      const job = state.career?.job;
      if (job) job.performance = Math.max(0, (job.performance ?? 60) - 3);
      if (rng.chance(0.35)) {
        ctx.stat('happiness', 10);
        return ctx.log('Three years of unpaid nights. The appeals court found his trial lawyer ineffective and threw out the death sentence.', '⚖️', 'good');
      }
      ctx.stat('happiness', -8);
      ctx.log('You lost at every level. You were in the witness room when they executed him; he asked you to look after his mother.', '🕯️', 'bad');
    },
  },
};

/** The wrongly convicted may be freed by DNA evidence or a review commission. */
function exonerationTick(ctx, rng, deathRow) {
  const { state } = ctx;
  const inc = state.legal.incarceration;
  const c = deathRow ? rowCountry(inc.deathRow) ?? state.character.countryId ?? 'US' : state.character.countryId ?? 'US';
  const from = DNA_FROM[c];
  if (!from || yearNow(state) < from || !rng.chance(deathRow ? 0.08 : 0.05)) return false;
  const years = inc.served ?? 0;
  state.legal.flags.wronglyConvicted = false;
  const record = [...state.legal.record].reverse().find((r) => /prison|death/.test(r.sentence ?? ''));
  if (record) { record.vacated = true; record.sealed = true; }
  state.deathRow.exonerated = yearNow(state);
  const how = c === 'US' ? (yearNow(state) >= 1992 ? 'The Innocence Project tested the DNA from the crime scene' : 'A new DNA test on the crime-scene evidence') : c === 'GB' ? 'The Criminal Cases Review Commission sent your case back to the Court of Appeal' : 'New forensic evidence reopened your case';
  release(ctx, `${how}. It was not you. Exonerated after ${years} year${years === 1 ? '' : 's'}${deathRow ? ' on death row' : ''}, you walked out to cameras and your family.`);
  const award = ctx.today(50000) * Math.max(1, years) * (c === 'US' ? 1 : 0.6);
  ctx.earn(award, 'Compensation for wrongful conviction');
  ctx.stat('happiness', 15);
  return true;
}
