/**
 * Psychiatry of its day, outside the asylum walls (the asylum itself, its treatments and the
 * doors opening are health/Institutions.js; the care plan is health/MentalHealth.js):
 *
 *   The rest cure      "neurasthenia" in the nervous middle-class woman, 1873–1915: weeks in bed,
 *                      no books, no pen, a milk diet (S. Weir Mitchell's method, copied in Europe).
 *   A disease to cure  homosexuality as a mental disorder: in the WHO's classification from 1948
 *                      until ICD-10 was adopted on 17 May 1990, in the American DSM from 1952 until
 *                      the APA's vote of December 1973; the psychiatrist, the aversion therapy.
 *   Punitive psychiatry  the Soviet "sluggish schizophrenia" and the special psychiatric
 *                      hospitals, for dissidents, from about 1960 to the late 1980s.
 *   The doors open     Kennedy's Community Mental Health Act (1963), Italy's Basaglia law (Law
 *                      180, 1978), Britain's NHS and Community Care Act (1990) — and what
 *                      "community care" was for people who had no community.
 *   Prozac             fluoxetine in American pharmacies from January 1988, on Newsweek's cover
 *                      in 1990.
 *   Stigma             a "nervous breakdown" on the record costs you at work, far more so before
 *                      the 1990s.
 *   The law            attempted suicide as a crime, by country, until it was repealed.
 *
 * state.psychiatry = { seen: {} }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { activeConditions } from './Conditions.js';
import { gayCrimeIn } from '../legal/LawOfTheDay.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 6917) ^ (state.character.age * 613 + 0x5c + salt)) >>> 0);
const ensure = (state) => (state.psychiatry ??= { seen: {} });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('psychiatry.'));
const once = (state, k) => { const s = ensure(state); if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };
const mental = (state, min = 0) => activeConditions(state).filter((c) => ['depression', 'anxiety', 'ptsd'].includes(c.id) && c.diagnosed && c.severity >= min).sort((a, b) => b.severity - a.severity)[0] ?? null;

/** Attracted to your own sex (the same test as people/PrivateLives.js gay(), kept here so the UI needn't import that module). */
const gay = (state) => { const o = state.people?.orientation; const g = state.character.gender; return (g === 'male' && (o === 'men' || o === 'everyone')) || (g === 'female' && (o === 'women' || o === 'everyone')); };
export { gay as sameSexAttracted };

const REST_CURE = ['US', 'GB', 'CA', 'AU', 'NZ', 'IE', 'FR', 'DE'];
/** The Soviet republics (the Baltic states from 1940). */
const SOVIET = ['RU', 'UA', 'BY', 'GE', 'AM', 'AZ', 'KZ', 'UZ', 'KG', 'TJ', 'TM', 'MD', 'LT', 'LV', 'EE'];

/**
 * When attempted suicide stopped being a crime: England and Wales by the Suicide Act 1961, New
 * Zealand 1961, Canada 1972, Ireland 1993, India by the Mental Healthcare Act 2017 (in force 2018),
 * Singapore 2020, Pakistan at the end of 2022, Malaysia 2023. Where it was never or long since a
 * crime (most of continental Europe, after the French Revolution), nothing is listed.
 * Approximation: Britain stands for the whole of it (Scotland never made it a crime); Australia's
 * states repealed at different times (South Australia last, 1983).
 */
export const ATTEMPT_CRIME_UNTIL = { GB: 1961, NZ: 1961, CA: 1972, AU: 1983, IE: 1993, IN: 2018, SG: 2020, PK: 2023, MY: 2023, LK: 9999, KE: 9999, NG: 9999, UG: 9999, GH: 9999 };
export const attemptCriminal = (state) => yearNow(state) < (ATTEMPT_CRIME_UNTIL[cc(state)] ?? 0);

/** Homosexuality listed as a mental disorder: the DSM in America (1952–73), the WHO's ICD elsewhere (1948–90). */
export function homosexualityADisorder(state) {
  const y = yearNow(state);
  return cc(state) === 'US' ? y >= 1952 && y < 1974 : y >= 1948 && y < 1990;
}

/** The great steps out of the asylum, by country. */
const DOORS = {
  US: [1963, 'The Community Mental Health Act: President Kennedy promised clinics in every community to replace the state hospitals. The hospitals emptied; most of the clinics were never built.'],
  IT: [1978, 'Law 180, Franco Basaglia\'s law: Italy\'s asylums are to close, and no one new may be sent to one.'],
  GB: [1990, 'The NHS and Community Care Act: the old Victorian asylums are closing one by one, and "care in the community" is meant to take their place.'],
  CA: [1965, 'The provincial mental hospitals are emptying: patients sent back to their towns with a prescription and an outpatient card.'],
  AU: [1983, 'The Richmond Report in New South Wales: patients to move from the big hospitals into the community.'],
};

function restCure(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  if (state.character.gender !== 'female' || !REST_CURE.includes(cc(state)) || y < 1873 || y > 1915 || a < 18 || a > 50) return false;
  const c = mental(state);
  if (!(c || (state.stats.stress ?? 0) >= 75) || !rng.chance(0.15) || !once(state, 'restCure')) return false;
  ctx.log(rng.pick([
    'The doctor called it neurasthenia and prescribed the rest cure: six weeks in bed, no visitors, no books, no pen, and milk every two hours. You were not to think.',
    'A nervous complaint, said the specialist; in women, the womb. Rest, a darkened room and a strict diet. You counted the cracks in the ceiling for a month.',
  ]), '🛏️', 'warn');
  ctx.stat('happiness', -4);
  ctx.stat('stress', -6);
  if (c) c.severity = Math.max(0, c.severity - 5);
  return true;
}

function cure(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  if (!gay(state) || state.character.age < 16) return false;
  // The turning points, whether or not you were ever sent to anyone.
  if (c === 'US' && y === 1973 && once(state, 'dsm1973')) { ctx.log('December: the American Psychiatric Association voted to take homosexuality out of its manual of mental disorders. Overnight, millions were cured.', '📕', 'good'); ctx.stat('happiness', 4); return true; }
  if (c !== 'US' && y === 1990 && once(state, 'icd1990')) { ctx.log('17 May: the World Health Organization took homosexuality off its list of mental illnesses.', '📕', 'good'); ctx.stat('happiness', 3); return true; }
  if (!homosexualityADisorder(state) || y < 1950) return false;
  if (!rng.chance(gayCrimeIn(c, y) ? 0.05 : 0.025) || !once(state, 'cure')) return false;
  ctx.prompt({
    type: 'psychiatry.cure', icon: '🩺', title: 'The Cure',
    text: `${rng.chance(0.5) ? 'Your family found out, and made an appointment for you.' : 'Your doctor wrote to a psychiatrist.'} The textbooks call what you are a mental illness, and the psychiatrist promises a cure${y < 1976 ? ': perhaps "aversion therapy", pictures and electric shocks, or drugs to make you sick' : ''}.`,
    options: [
      { id: 'aversion', label: '⚡ Agree to the treatment', hint: 'To make them stop asking', tone: 'danger' },
      { id: 'talk', label: '🛋️ Weekly sessions with the analyst', hint: 'Talk, and keep quiet about the rest' },
      { id: 'refuse', label: '✋ Refuse to go', hint: 'And live with what that costs' },
    ],
    data: {},
  });
  return true;
}

function punitive(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  if (!SOVIET.includes(cc(state)) || y < 1960 || y > 1989 || (['LT', 'LV', 'EE'].includes(cc(state)) && y < 1941)) return false;
  // Dissidents: someone leading a movement under the Soviet state.
  if (!state.civic?.movement || state.character.age < 18 || !rng.chance(0.12) || !once(state, 'punitive')) return false;
  if (state.career?.job) ctx.emit('career:resign', { reason: 'Diagnosed with "sluggish schizophrenia"' });
  ctx.stat('happiness', -20);
  ctx.stat('smarts', -4);
  ctx.log('No trial: a commission at the Serbsky Institute found "sluggish schizophrenia, with delusions of reformism". Two years in a special psychiatric hospital, among the truly sick, on sulfazine and haloperidol. Your file follows you out.', '🏥', 'bad');
  return true;
}

function doors(ctx) {
  const { state } = ctx;
  const d = DOORS[cc(state)];
  const y = yearNow(state);
  const c = mental(state, 50);
  const inside = state.institutions?.committed;
  if (!d || y !== d[0] || !(c || inside) || !once(state, 'doors')) return false;
  ctx.log(d[1], '🚪', 'info');
  return true;
}

/** Community care, as lived by the very ill after the hospitals closed. */
function community(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const d = DOORS[cc(state)];
  const c = mental(state, 80);
  if (!d || y < d[0] + 5 || !c || state.career?.job || !rng.chance(0.12) || !once(state, `community${Math.floor(y / 10)}`)) return false;
  ctx.log(rng.pick([
    'The revolving door: a crisis, an emergency bed for three days, a prescription, the street, another crisis. Your caseworker had ninety other names.',
    'The hospital that would once have kept you is a housing development now. The day centre closes at four.',
  ]), '🔁', 'warn');
  ctx.stat('happiness', -3);
  return true;
}

function prozac(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  if (cc(state) !== 'US' || y < 1988 || y > 1994 || !activeConditions(state).some((c) => c.id === 'depression' && c.diagnosed) || !once(state, 'prozac')) return false;
  ctx.log('Everyone is talking about Prozac: a pill for depression with none of the old drugs\' misery, on the cover of Newsweek. Your doctor says it might be worth a try.', '💊', 'info');
  return true;
}

function stigma(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = mental(state, 40);
  if (!c || !state.career?.job || y >= 2000 || !rng.chance(y < 1960 ? 0.08 : y < 1990 ? 0.05 : 0.03) || !once(state, `stigma${Math.floor(y / 10)}`)) return false;
  const old = y < 1960;
  ctx.emit('career:adjust', { performance: old ? -10 : -6 });
  ctx.log(old ? 'Word got round at work that you had "had a breakdown". The manager stopped giving you anything that mattered.' : 'A form asked if you had ever been treated for a mental illness. You told the truth, and noticed the change in how they looked at you.', '🗂️', 'warn');
  if (old && rng.chance(0.3)) ctx.emit('career:resign', { reason: 'Let go after a "nervous breakdown"' });
  return true;
}

export const PsychiatryModule = {
  id: 'psychiatry',
  order: 43.5,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || !state.health || pending(state)) return;
    const rng = rngOf(state);
    restCure(ctx, rng) || cure(ctx, rng) || punitive(ctx, rng) || doors(ctx) || community(ctx, rng) || prozac(ctx) || stigma(ctx, rng);
  },
  resolvers: {
    cure(ctx, _data, optionId) {
      const { state } = ctx;
      const h = state.health;
      if (optionId === 'aversion') {
        ctx.stat('happiness', -12);
        ctx.stat('stress', 10);
        if (h) h.trauma = Math.min(100, (h.trauma ?? 0) + 15);
        return ctx.log('Weeks of it: the pictures, the shocks, the nausea. It cured nothing; it never cured anyone. It taught you to hate yourself a little more, for a while.', '⚡', 'bad');
      }
      if (optionId === 'talk') {
        ctx.spend(ctx.today(1500), 'Psychoanalysis', { allowDebt: true });
        ctx.stat('happiness', -3);
        return ctx.log('An hour a week on the couch, talking about your mother. You learned to say what the analyst wanted to hear.', '🛋️', 'warn');
      }
      ctx.stat('stress', 5);
      return ctx.log('You wouldn\'t go. Your family took it hard; you took it harder, and kept your own counsel.', '✋', 'info');
    },
  },
};
