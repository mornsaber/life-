/**
 * Women at work, beyond the rules themselves (career/EraPay.js, career/WorkByEra.js):
 *
 *   A quiet marriage  a woman who kept her wedding secret to stay on under a marriage bar: her
 *                     maiden name on the staff list, the ring in her handbag, and dismissal if it
 *                     came out (likelier once a baby was on the way). When the bar went, she could
 *                     say so.
 *   The bar lifted    the year a bar on your work ended (the civil service 1946, teaching 1944,
 *                     Ireland's public service 1973, Australia's Commonwealth service 1966…).
 *   The laws          the year each law came in where you lived: Britain's Sex Disqualification
 *                     (Removal) Act 1919, the Dagenham machinists 1968, the Equal Pay Act 1970,
 *                     women on the Stock Exchange floor 1973, the Sex Discrimination Act 1975;
 *                     America's Title VII 1964, the end of "Help Wanted—Female" 1973, the Equal
 *                     Credit Opportunity Act in force 1975, the Pregnancy Discrimination Act 1978,
 *                     Meritor 1986; the Treaty of Rome's Article 119 (1957) and Defrenne (1976);
 *                     France 1965 (a wife's own bank account and job without her husband's consent);
 *                     West Germany 1958 and 1977; Japan's Equal Employment Opportunity Law 1986;
 *                     Australia's Sex Discrimination Act 1984.
 *   Your husband's say  in France before 1965 and West Germany before 1977 a husband could object
 *                     to his wife's job (Germany: her work had to fit her "duties in marriage and family").
 *   Harassment        before the law had a name for it, there was nowhere to go: put up with it,
 *                     leave, or speak up and likely be the one let go. America's claims from 1977
 *                     are career/WorkplaceClaims.js; elsewhere, from the year the courts or a law
 *                     made it sex discrimination.
 *   Policewomen       in America, women in the police could not sit the sergeants' examination
 *                     until Felicia Shpritzer's suit against the NYPD (won 1963; the first women
 *                     sergeants 1965). Approximation: 1965 is used for every American force.
 *
 * (Wartime work and the way back after children: career/WorkLife.js. The typing pool:
 * content/packs/careers-period.js. Women's corps in the forces: military/WomensServices.js.
 * Stewardesses' age rules: career/eras/Aviation.js.)
 *
 * Its own random stream. state.womenAtWork = { seen: {}, harassed }
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { spouseOf, minorChildren, ageOf } from '../people/People.js';
import { getProfession } from './JobTrees.js';
import { leaveJob, addLevelGate } from './CareerEngine.js';
import { marriageBar } from './EraPay.js';

const cc = (state) => state.character.countryId ?? 'US';
const female = (state) => state.character.gender === 'female';
const historic = (state) => Boolean(state.era) && yearNow(state) < PRESENT;
const ensure = (state) => (state.womenAtWork ??= { seen: {} });
const once = (state, id) => { const w = ensure(state); if (w.seen[id]) return false; w.seen[id] = yearNow(state); return true; };
const rngOf = (state) => new Random((((state.world?.seed ?? 7) * 6151) ^ (state.character.age * 1033 + 0x3a71)) >>> 0);
const EEC6 = ['FR', 'DE', 'IT', 'NL', 'BE', 'LU'];

/**
 * The laws and moments, once each, in the year they came: { id, cc, year, who, text }.
 * who: 'women' (any woman 16+), 'working' (a woman with a job), 'married' (a married woman).
 */
export const LAW_MOMENTS = [
  { id: 'gb1919', cc: ['GB'], year: 1919, who: 'women', text: 'The Sex Disqualification (Removal) Act: no one may be barred by sex or marriage from a profession or a civil post. The Inns of Court must take women; women may sit on juries. (The civil service kept its marriage bar.)' },
  { id: 'gb1968', cc: ['GB'], year: 1968, who: 'working', text: 'The sewing machinists at Ford\'s Dagenham works walked out over being graded as unskilled. Production stopped, and equal pay was on every front page.' },
  { id: 'gb1970', cc: ['GB'], year: 1970, who: 'working', text: 'The Equal Pay Act was passed: the women\'s rate is to go, though employers have until the end of 1975 to comply.' },
  { id: 'gb1973', cc: ['GB'], year: 1973, who: 'women', text: 'The London Stock Exchange admitted its first women members, after years of votes against.' },
  { id: 'gb1975', cc: ['GB'], year: 1975, who: 'women', text: 'The Sex Discrimination Act: it is now unlawful to turn a woman down for a job, a loan or a mortgage because she is a woman. The Equal Opportunities Commission opens its doors.' },
  { id: 'gb1986', cc: ['GB'], year: 1986, who: 'working', text: 'In Porcelli v Strathclyde Regional Council the Court of Session held that sexual harassment is sex discrimination under the 1975 Act.' },
  { id: 'us1964', cc: ['US'], year: 1964, who: 'working', text: 'The Civil Rights Act: Title VII forbids discrimination at work by sex as well as race. "Sex" went in by an amendment that some hoped would sink the bill.' },
  { id: 'us1973', cc: ['US'], year: 1973, who: 'women', text: 'The Supreme Court upheld the ban on newspapers\' "Help Wanted—Male" and "Help Wanted—Female" columns (Pittsburgh Press, 1973).' },
  { id: 'us1975', cc: ['US'], year: 1975, who: 'married', text: 'The Equal Credit Opportunity Act came into force: a bank may not ask about your marriage or demand your husband\'s signature. You opened a card in your own name.' },
  { id: 'us1978', cc: ['US'], year: 1978, who: 'working', text: 'The Pregnancy Discrimination Act: an employer can no longer fire a woman, or refuse to hire her, for being pregnant.' },
  { id: 'us1986', cc: ['US'], year: 1986, who: 'working', text: 'In Meritor Savings Bank v. Vinson the Supreme Court held, unanimously, that sexual harassment at work is sex discrimination under Title VII.' },
  { id: 'eec1957', cc: EEC6, year: 1957, who: 'working', text: 'The Treaty of Rome: Article 119 binds the six to equal pay for men and women. France insisted on it, so its industry would not be undercut. For years little came of it.' },
  { id: 'eec1976', cc: [...EEC6, 'GB', 'IE', 'DK'], year: 1976, who: 'working', text: 'Gabrielle Defrenne, a Sabena air hostess, won at the European Court: Article 119 can be relied on directly, against any employer.' },
  { id: 'fr1965', cc: ['FR'], year: 1965, who: 'married', text: 'The reform of the marriage law: a wife may now open a bank account of her own and take a job without her husband\'s consent.' },
  { id: 'de1958', cc: ['DE'], year: 1958, who: 'married', text: 'The Equal Rights Act came into force: your husband can no longer give notice on your job for you.' },
  { id: 'de1977', cc: ['DE'], year: 1977, who: 'married', text: 'The marriage law reform: a wife\'s work no longer has to fit her "duties in marriage and family". The housewife marriage is gone from the law books.' },
  { id: 'jp1986', cc: ['JP'], year: 1986, who: 'working', text: 'The Equal Employment Opportunity Law came into force. The firms opened a "career track" for women, and put most of them on the other one.' },
  { id: 'au1984', cc: ['AU'], year: 1984, who: 'women', text: 'The Sex Discrimination Act: discrimination at work by sex, marital status or pregnancy is unlawful, and sexual harassment with it.' },
];

/**
 * Where (outside America) the courts or a law first treated sexual harassment as sex
 * discrimination. Approximations: CA from Janzen v. Platy (1989); IE from the Labour Court's
 * 1985 ruling; FR the 1992 law; DE the 1994 Employee Protection Act; JP the 1997 amendment of the
 * equal opportunity law, in force 1999; IN Vishaka (1997); NZ the 1993 Human Rights Act.
 */
export const HARASSMENT_LAW = { US: 1977, GB: 1986, AU: 1984, CA: 1989, IE: 1985, NZ: 1993, FR: 1992, DE: 1994, JP: 1999, IN: 1997, default: 1995 };

/** Women in American police forces couldn't sit for sergeant before Shpritzer (approximation: 1965 everywhere). */
const POLICE = /^(?:[a-z]{2}_)?(police|sheriff|statePolice|transitPolice)$/;
const POLICE_RANKS = ['sergeant', 'lieutenant', 'captain', 'deputyChief', 'chief'];
addLevelGate((state, level) => {
  const job = state.career?.job;
  if (!female(state) || cc(state) !== 'US' || yearNow(state) >= 1965 || !POLICE.test(job?.professionId ?? '') || !POLICE_RANKS.includes(level.id)) return null;
  return ['a man (policewomen may not sit the promotion examinations until 1965)'];
});

const babyComing = (state) => Boolean(state.people?.expecting) || minorChildren(state).some((k) => ageOf(state, k) <= 1);

/** The secret marriage at work: lifted with the bar, or found out. */
function hiddenMarriage(ctx, rng) {
  const { state } = ctx;
  const job = state.career?.job;
  const h = job?.marriageHidden;
  if (!h) return;
  if (!spouseOf(state)) { delete job.marriageHidden; return; }
  if (!marriageBar(state, getProfession(job.professionId), job)) {
    delete job.marriageHidden;
    ctx.stat('stress', -4);
    return ctx.log('The marriage bar has gone. You put your married name on the staff list and your ring back on; one or two colleagues said they had always known.', '💍', 'good');
  }
  if (!rng.chance(0.1 + (babyComing(state) ? 0.35 : 0))) return;
  delete job.marriageHidden;
  leaveJob(ctx, `Dismissed when your marriage came out: the marriage bar in ${h.what}`, { fired: true });
  ctx.stat('happiness', -8);
  ctx.log(babyComing(state) ? 'There was no hiding the baby. You were called in, asked whether you were married, and dismissed without a gratuity.' : 'Someone saw the wedding notice in the paper. You were called in and dismissed for concealing your marriage, without a gratuity.', '📰', 'bad');
}

/** The year a bar on your work ended, for a woman in it. */
function barLifted(ctx) {
  const { state } = ctx;
  const job = state.career?.job;
  if (!job || job.marriageHidden) return;
  const prof = getProfession(job.professionId);
  const y = yearNow(state);
  const was = marriageBar(state, prof, job, y - 1);
  if (was && !marriageBar(state, prof, job, y) && once(state, `bar:${was.what}`)) {
    ctx.log(`The marriage bar in ${was.what} is gone: married women may stay on, and be taken on.`, '💍', 'good');
  }
}

function laws(ctx) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const working = Boolean(state.career?.job);
  const married = Boolean(spouseOf(state));
  for (const m of LAW_MOMENTS) {
    if (m.year !== y || !m.cc.includes(c)) continue;
    if ((m.who === 'working' && !working) || (m.who === 'married' && !married)) continue;
    if (once(state, m.id)) ctx.log(m.text, '⚖️', 'info');
  }
  // Your husband's say over your job.
  if (married && working && ((c === 'FR' && y < 1965) || (c === 'DE' && y >= 1900 && y < 1977)) && once(state, 'husbandsSay')) {
    ctx.log(c === 'FR' ? 'By law your husband may object to your taking a job; the bank would want his consent for an account in your name. He hasn\'t objected. Yet.' : 'By law your work must fit your "duties in marriage and family", and your husband has his say over it. The forms at work asked for his signature.', '✍️', 'warn');
  }
}

/** Harassment before (and outside) the law that named it; America from 1977 is WorkplaceClaims. */
function harassment(ctx, rng) {
  const { state } = ctx;
  const job = state.career?.job;
  const w = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  if (!job || y < 1900 || (c === 'US' && y >= HARASSMENT_LAW.US) || (w.harassed ?? 0) >= 2) return;
  if (state.prompts.some((p) => p.type === 'womenAtWork.harassed') || !rng.chance(0.025)) return;
  w.harassed = (w.harassed ?? 0) + 1;
  const law = y >= (HARASSMENT_LAW[c] ?? HARASSMENT_LAW.default);
  const who = rng.pick(['your manager', 'the senior partner', 'the foreman', 'a director', 'your supervisor']);
  ctx.stat('stress', 6);
  ctx.prompt({
    type: 'womenAtWork.harassed', icon: '🚩', title: 'Wandering Hands',
    text: law
      ? `${who[0].toUpperCase()}${who.slice(1)} won't keep his hands to himself, and won't take no for an answer. The law calls it sex discrimination now.`
      : `${who[0].toUpperCase()}${who.slice(1)} won't keep his hands to himself, and won't take no for an answer. ${y < 1975 ? 'There is no word for it yet' : 'The law has nothing to say about it yet'}: the other women just tell you to keep out of his way.`,
    options: [
      { id: 'endure', label: '😶 Keep out of his way' },
      { id: 'speak', label: law ? '⚖️ Complain, and take it to a tribunal if they won\'t act' : '🗣️ Complain to someone above him', hint: law ? 'The law is on your side, slowly' : 'Likely you will be the one let go' },
      { id: 'leave', label: '🚪 Find another job' },
    ],
    data: { law, who },
  });
}

export const WomenAtWorkModule = {
  id: 'womenAtWork',
  order: 30.7,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!female(state) || !historic(state) || state.character.age < 16) return;
    const rng = rngOf(state);
    hiddenMarriage(ctx, rng);
    barLifted(ctx);
    laws(ctx);
    harassment(ctx, rng);
  },
  resolvers: {
    harassed(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career?.job;
      if (!job || !data) return;
      const rng = rngOf(state);
      if (optionId === 'leave') {
        leaveJob(ctx, 'Left to get away from a man at work');
        return ctx.log('You handed in your notice rather than spend another year dodging him. The reference said you were "a good worker".', '🚪', 'warn');
      }
      if (optionId === 'endure') {
        ctx.stat('stress', 6);
        ctx.stat('happiness', -4);
        return ctx.log('You never went into the stockroom alone again, and warned every new girl.', '😶', 'warn');
      }
      if (data.law) {
        if (rng.chance(0.55)) {
          const award = Math.round(job.salary * rng.float(0.2, 0.6));
          ctx.earn(award, 'Sex discrimination award', { wage: false });
          ctx.stat('happiness', 4);
          return ctx.log(`Your complaint went to a tribunal and you won: an award of $${award.toLocaleString()}, and he was moved. Some colleagues stopped talking to you.`, '⚖️', 'good');
        }
        ctx.stat('stress', 8);
        return ctx.log('Your complaint went nowhere: his word against yours, and a year of cold shoulders.', '⚖️', 'warn');
      }
      if (rng.chance(0.6)) {
        leaveJob(ctx, 'Let go after complaining about a senior man', { fired: true });
        return ctx.log('You complained. Within the month you were let go for "attitude". He is still there.', '🚩', 'bad');
      }
      job.boss = Math.max(0, (job.boss ?? 50) - 15);
      return ctx.log('You complained. He was spoken to, quietly, and left you alone; the firm did not forgive you for making a fuss.', '🗣️', 'warn');
    },
  },
};
