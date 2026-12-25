/**
 * Living with a disability, era by era: what a deaf, blind, physically or intellectually disabled
 * person met at school, at work and in the law, and what war and polio left behind. (The asylum,
 * the sterilisation laws' other targets and the iron lung are health/Institutions.js; disability
 * benefits are health/SSDI.js; veterans' pensions are military/AfterService.js. This builds on
 * them and shares their records, so compensation in world/Aftermaths.js still finds you.)
 *
 *   Who        born deaf, blind, with cerebral palsy or an intellectual disability (rare rolls in
 *              infancy); paralysed by polio (PeriodHealth's polioParalysis); disabled in war
 *              (a serious service-connected injury).
 *   Childhood  the institution the doctor advised (to the 1970s), the Nazi "euthanasia" of
 *              disabled children (1939–45), Willowbrook (1972); the deaf school before and after
 *              the Milan congress (1880) banned signing from the classroom, until sign languages
 *              came back and were recognised in law; braille and the blind school; mainstream
 *              school once the law gave a right to it.
 *   Adulthood  the employers who did not write back, the sheltered workshop, the quota register;
 *              the Section 504 sit-in (1977), the Capitol Crawl and the ADA (1990), Britain's
 *              DDA (1995), the UN Convention (2006); the Paralympics (Stoke Mandeville 1948,
 *              Rome 1960); for the war-disabled, St Dunstan's, the limb-fitting centres and the
 *              King's Roll; for polio survivors, post-polio syndrome thirty years on.
 *
 * state.disability = { kind, since, cause, institution, seen: { id: year } }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { activeConditions } from './Conditions.js';
import { STERILISATION } from './Institutions.js';

const cc = (state) => state.character.countryId ?? 'US';
const age = (state) => state.character.age;
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 11) * 2246822519) ^ (state.character.age * 3571 + 0xd15a + salt)) >>> 0);
const once = (state, id) => { const d = state.disability; d.seen ??= {}; if (d.seen[id] != null) return false; d.seen[id] = yearNow(state); return true; };
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('disabilityLives.'));

export const KINDS = {
  deaf: { name: 'Deaf', icon: '🧏' },
  blind: { name: 'Blind', icon: '🦯' },
  mobility: { name: 'Physically disabled', icon: '♿' },
  intellectual: { name: 'Intellectually disabled', icon: '🧩' },
};

/** The year a disability discrimination law covering work came in. */
export const RIGHTS_LAW = {
  US: [1990, 'the Americans with Disabilities Act'], GB: [1995, 'the Disability Discrimination Act'], AU: [1992, 'the Disability Discrimination Act'], NZ: [1993, 'the Human Rights Act'],
  CA: [1985, 'the equality rights of the Charter'], IE: [1998, 'the Employment Equality Act'], IN: [1995, 'the Persons with Disabilities Act'], ZA: [1998, 'the Employment Equity Act'],
  SE: [1999, 'the law against disability discrimination in working life'], DE: [2006, 'the General Equal Treatment Act'], FR: [2005, 'the law of 11 February 2005'], KR: [2008, 'the Disability Discrimination Act'],
  JP: [2016, 'the Act for Eliminating Discrimination against Persons with Disabilities'], BR: [2016, 'the Brazilian Inclusion Law'], IT: [2003, 'the equal treatment decree'], ES: [2003, 'the LIONDAU equal opportunities law'], NL: [2003, 'the Equal Treatment (Disability) Act'],
};
/** Employment quota schemes: [from, name]. */
const QUOTA = { GB: [1944, 'the Disabled Persons Register (the "green card") and its 3% quota'], DE: [1920, 'the quota for the severely disabled (the Schwerbeschädigtengesetz)'], FR: [1957, 'the quota for disabled workers'], IT: [1968, 'the compulsory hiring quota'], JP: [1960, 'the employment quota law'], AT: [1946, 'the disabled employment quota'], PL: [1991, 'the disabled employment quota and levy'] };
/** The right to an ordinary school: [year, law]. */
const MAINSTREAM = { US: [1975, 'the Education for All Handicapped Children Act'], IT: [1977, 'the law closing the special classes'], GB: [1981, 'the Education Act after the Warnock report'], SE: [1980, 'the new national curriculum'], AU: [1992, 'the Disability Discrimination Act'], CA: [1985, 'the Charter'], FR: [2005, 'the 2005 law'], DE: [2009, 'the UN Convention\'s inclusion duty'], JP: [2007, 'the special-needs education reform'] };
/** When the big institutions closed (approximately: the last large ones). */
const CLOSED = { SE: 1999, NO: 1995, GB: 1995, US: 1990, IT: 1985, CA: 2009, AU: 2000, NZ: 2006, DK: 1998 };
/** Sign language recognised in law (or as a national language policy): [year, name]. */
export const SIGN_RECOGNISED = {
  SE: [1981, 'Swedish Sign Language'], FI: [1995, 'Finnish Sign Language'], AU: [1987, 'Auslan'], DE: [2002, 'German Sign Language'], BR: [2002, 'Libras'], GB: [2003, 'British Sign Language'],
  FR: [2005, 'French Sign Language'], NZ: [2006, 'New Zealand Sign Language'], ES: [2007, 'Spanish Sign Language'], NO: [2009, 'Norwegian Sign Language'], DK: [2014, 'Danish Sign Language'],
  IE: [2017, 'Irish Sign Language'], CA: [2019, 'ASL and LSQ'], ZA: [2023, 'South African Sign Language'], US: [1988, 'ASL'],
};
const signName = (state) => SIGN_RECOGNISED[cc(state)]?.[1] ?? 'sign language';

/** Who you are: born with it, or come to it through polio or war. */
function become(ctx, rng) {
  const { state } = ctx;
  if (state.disability) return false;
  const conds = activeConditions(state);
  if (conds.some((c) => c.id === 'polioParalysis')) { state.disability = { kind: 'mobility', since: yearNow(state), cause: 'polio', seen: {} }; return false; }
  const war = conds.find((c) => c.serviceConnected && ['backInjury', 'tbi'].includes(c.id) && c.severity >= 60);
  if (war) { state.disability = { kind: 'mobility', since: yearNow(state), cause: 'war', seen: {} }; return false; }
  if (age(state) > 1 || state.disabilityRolled) return false;
  state.disabilityRolled = true;
  const kind = rng.weighted([['deaf', 15], ['blind', 8], ['mobility', 20], ['intellectual', 30], [null, 9927]], ([, w]) => w)[0];
  if (kind) state.disability = { kind, since: yearNow(state), cause: 'birth', seen: {} };
  return false;
}

function childhood(ctx, rng) {
  const { state } = ctx;
  const d = state.disability;
  const y = yearNow(state);
  const a = age(state);
  // The institution the doctor advised.
  if (['intellectual', 'mobility'].includes(d.kind) && d.cause === 'birth' && a >= 3 && a <= 10 && y < 1975 && !d.institution && once(state, 'advised')) {
    if (rng.chance(d.kind === 'intellectual' ? 0.45 : 0.2)) {
      d.institution = { since: y };
      ctx.stat('happiness', -10);
      ctx.log(y < 1900 ? 'Your parents were told you belonged in the asylum for "idiots and imbeciles". The cart came for you in the spring.' : 'The doctor told your parents to put you in an institution and forget you, and to have another baby. They drove you there on a Sunday. Visiting was the first Sunday of the month.', '🏚️', 'bad');
    } else ctx.log(y < 1900 ? 'The neighbours said you should be "put away". Your mother kept you at home.' : 'The doctor said to put you in an institution. Your parents took you home instead.', '🏠', 'info');
    return true;
  }
  if (d.institution && !d.institution.left) {
    // The murder of disabled children under the Nazis: the Reich Committee's wards, 1939–45.
    if (cc(state) === 'DE' && y >= 1939 && y <= 1945 && rng.chance(0.25)) { ctx.die('Murdered in the Nazi "euthanasia" of disabled people'); return true; }
    if (cc(state) === 'US' && y === 1972 && once(state, 'willowbrook')) ctx.log('A television crew got into Willowbrook State School on Staten Island: naked children in day rooms, the smell, the noise. The country saw what places like yours were.', '📺', 'warn');
    const closed = CLOSED[cc(state)];
    if ((closed && y >= closed) || (y >= 1980 && rng.chance(0.1))) {
      d.institution.left = y;
      ctx.stat('happiness', 10);
      ctx.log(y >= 1975 ? 'The institution is closing. You moved into a group home in an ordinary street: your own room, a key, a bus pass.' : 'You came out of the institution at last.', '🏡', 'good');
      return true;
    }
    if (rng.chance(0.25)) ctx.log(rng.pick(['The ward: forty beds, the day room, the television bolted to the wall.', 'A new attendant learned your name. She left after a year.', 'Your family visited at Christmas.']), '🏚️', 'warn');
  }
  if (a < 5 || a > 12) return false;
  if (d.kind === 'deaf' && once(state, 'school')) {
    const recog = SIGN_RECOGNISED[cc(state)];
    if (y < 1880) ctx.log('The school for the deaf: a dormitory, a trade, and signing with the other children, in class and out. For the first time you had a language everyone around you shared.', '🧏', 'good');
    else if (y < 1970) { ctx.stat('happiness', -6); ctx.log(`The school for the deaf taught by the oral method, as the Milan congress of 1880 had decreed: lip-reading and speech, hour after hour. Signing was forbidden; teachers ${y < 1950 ? 'tied your hands or rapped them with a ruler' : 'made you sit on your hands'}. You signed in the dormitory after lights out.`, '🤐', 'bad'); }
    else if (recog && cc(state) !== 'US' && y >= recog[0]) { ctx.stat('smarts', 2); ctx.log(`School in ${recog[1]} and in writing: ${recog[1]} is recognised in law now, and your teachers sign.`, '🧏', 'good'); }
    else ctx.log('"Total communication" at the deaf school: signing allowed again in class, alongside speech. The old teachers still frowned at it.', '🧏', 'info');
    return true;
  }
  if (d.kind === 'blind' && once(state, 'school')) {
    ctx.log(y < 1830 ? 'There was no school for you. You learned by ear, and the parish found you work.' : `The school for the blind: ${y >= 1870 ? 'braille under your fingertips' : 'raised letters, Moon type and then braille'}, music, and a trade (basket-making, piano tuning, chair-caning).`, '🦯', y < 1830 ? 'bad' : 'info');
    return true;
  }
  const ms = MAINSTREAM[cc(state)];
  if (['mobility', 'intellectual'].includes(d.kind) && !d.institution && once(state, 'school')) {
    if (ms && y >= ms[0]) ctx.log(`You went to the ordinary school with everyone else: ${ms[1]} made it a right. A ramp, a classroom assistant, and the other children learning you were one of them.`, '🏫', 'good');
    else ctx.log(y < 1900 ? 'There was no school for you. You stayed home.' : 'The special school across town, a long bus ride with other "handicapped" children. The ordinary school said it had stairs.', '🚌', 'warn');
    return true;
  }
  return false;
}

/** Sterilisation under the eugenics laws: disabled people in institutions were their first targets. */
function sterilisation(ctx, rng) {
  const { state } = ctx;
  const d = state.disability;
  const law = STERILISATION[cc(state)];
  const y = yearNow(state);
  const a = age(state);
  const inst = (state.institutions ??= { treatments: [], seen: {} });
  if (!law || y < law[0] || y >= law[1] || state.health?.sterilised || inst.seen.sterilised || a < 15 || a > 40) return false;
  const odds = d.institution && !d.institution.left ? 0.25 : d.kind === 'intellectual' ? 0.05 : d.kind === 'deaf' && cc(state) === 'DE' ? 0.05 : 0;
  if (!rng.chance(odds)) return false;
  inst.seen.sterilised = y;
  (state.health ??= {}).sterilised = true;
  ctx.stat('happiness', -15);
  ctx.log(cc(state) === 'DE' ? 'A hereditary health court ruled on your case in ten minutes. You were sterilised the next month.' : cc(state) === 'SE' ? 'They said you could leave the institution after the operation. You signed. You were told it was for the good of the people\'s home.' : 'They called it an appendix operation. You found out years later what was done to you.', '🏥', 'bad');
  return true;
}

function adulthood(ctx, rng) {
  const { state } = ctx;
  const d = state.disability;
  const y = yearNow(state);
  const a = age(state);
  const k = KINDS[d.kind];
  if (a < 18) return false;
  const law = RIGHTS_LAW[cc(state)];
  // War: the institutions for the war-disabled.
  if (d.cause === 'war' && once(state, 'warDisabled')) {
    ctx.log(cc(state) === 'GB' && y >= 1915 && y < 1950 ? 'Roehampton fitted you with a limb, and your name went on the King\'s Roll of firms pledged to employ the war-disabled. The men from St Dunstan\'s, who had lost their eyes, learned braille and basket-making together.' : cc(state) === 'US' && y >= 1945 ? 'The VA hospital, the GI Bill and the rehabilitation counsellors: the country owed you, and for once it paid. The kerbs and the stairs did not care.' : y < 1914 ? 'A pension of a few shillings, a wooden leg and a street corner: the war-disabled begged or sold matches.' : 'The pension office, the artificial limb, the job at a firm that had to take a quota of the war-disabled.', '🎖️', 'warn');
    return true;
  }
  // Polio survivors: post-polio syndrome, recognised in the 1980s.
  if (d.cause === 'polio' && y >= 1985 && y - d.since >= 25 && rng.chance(0.08) && once(state, 'postPolio')) {
    ctx.stat('health', -6);
    ctx.stat('fitness', -5);
    ctx.log('Thirty years after the polio, the weakness is coming back: post-polio syndrome, the doctors have finally started calling it. The calipers you threw away, you need again.', '🦽', 'bad');
    return true;
  }
  // Work.
  if (a <= 30 && once(state, 'work')) {
    const q = QUOTA[cc(state)];
    if (law && y >= law[0]) ctx.log(`Interviews, and an employer who has to make "reasonable adjustments" under ${law[1]}. Most did; some found other reasons.`, k.icon, 'info');
    else if (q && y >= q[0]) ctx.log(`You went on ${q[1]}. Employers had to take their share; most paid the fine or found the post filled.`, k.icon, 'warn');
    else if (d.kind === 'blind' && y < 1990) ctx.log('The workshop for the blind: brushes, baskets, mattresses, a wage below the going rate and a roof over your head.', '🧺', 'warn');
    else if (d.kind === 'deaf' && y < 1980) ctx.log('The printing trade took deaf men: the noise of the presses didn\'t bother you, and the compositors signed. The other trades didn\'t write back.', '🖨️', 'info');
    else ctx.log('Letters, interviews, the moment their eyes went to the chair or the cane. Most employers didn\'t write back.', k.icon, 'bad');
    if (!(law && y >= law[0])) ctx.stat('happiness', -4);
    return true;
  }
  // Ugly laws: Chicago's (1881–1974) banned "unsightly" people from the streets.
  if (d.kind === 'mobility' && cc(state) === 'US' && state.character.regionId === 'chicago' && y < 1974 && once(state, 'ugly')) {
    ctx.log('Chicago still has its "unsightly beggar" ordinance on the books: anyone "diseased, maimed, mutilated or deformed" can be fined for showing themselves on the public way.', '🚫', 'bad');
    return true;
  }
  // The rights movement.
  if (cc(state) === 'US' && y === 1977 && d.kind !== 'intellectual' && once(state, 'sec504')) {
    ctx.prompt({ type: 'disabilityLives.rights', icon: '✊', title: 'The 504 Sit-In', text: 'Section 504 of the Rehabilitation Act (1973) bans discrimination in anything federal money pays for, but four years on the regulations are still unsigned. In April, disabled activists occupy the federal offices in San Francisco and say they will not leave until they are.', data: { id: '504' }, options: [
      { id: 'join', label: '✊ Join the occupation', hint: 'Weeks on the office floor' },
      { id: 'support', label: '📣 Send food, write letters' },
      { id: 'no', label: '🙂 Watch the news' },
    ] });
    return true;
  }
  if (cc(state) === 'US' && y === 1990 && once(state, 'crawl')) {
    ctx.prompt({ type: 'disabilityLives.rights', icon: '🏛️', title: 'The Capitol Crawl', text: 'The Americans with Disabilities Act is stuck in the House. In March, activists leave their wheelchairs and crutches at the foot of the Capitol steps and haul themselves up the steps, one at a time.', data: { id: 'ada' }, options: [
      { id: 'join', label: '✊ Go to Washington', hint: 'The steps, on your hands if you must' },
      { id: 'support', label: '📣 Call your congressman' },
      { id: 'no', label: '🙂 Watch the news' },
    ] });
    return true;
  }
  if (cc(state) === 'GB' && y >= 1993 && y <= 1995 && once(state, 'dan')) {
    ctx.prompt({ type: 'disabilityLives.rights', icon: '🚌', title: 'Rights Not Charity', text: 'The Disabled People\'s Direct Action Network is chaining wheelchairs to buses that no wheelchair can board, and blocking Whitehall. A civil rights bill has been talked out in Parliament again.', data: { id: 'dda' }, options: [
      { id: 'join', label: '⛓️ Chain yourself to a bus', hint: 'A night in a cell, perhaps' },
      { id: 'support', label: '📣 Write to your MP' },
      { id: 'no', label: '🙂 Watch the news' },
    ] });
    return true;
  }
  if (law && y >= law[0] && once(state, 'law')) {
    ctx.stat('happiness', 4);
    ctx.log(`${law[1][0].toUpperCase()}${law[1].slice(1)} is law: discrimination against disabled people at work ${y >= 1990 ? 'and in shops, buses and buildings' : ''} is illegal now. Ramps, lifts and kerb cuts started to appear; the old stairs took longer.`, '⚖️', 'good');
    return true;
  }
  if (d.kind === 'deaf' && SIGN_RECOGNISED[cc(state)] && y >= SIGN_RECOGNISED[cc(state)][0] && once(state, 'signLaw')) {
    ctx.log(cc(state) === 'US' ? 'Deaf President Now: Gallaudet\'s students shut the campus until the board appointed the university\'s first deaf president. ASL is taught as a language in high schools now.' : `${signName(state)} is recognised in law: interpreters on the news, in court and at the doctor's, a language and not a set of gestures.`, '🧏', 'good');
    return true;
  }
  if (y >= 2008 && cc(state) !== 'US' && once(state, 'crpd')) ctx.log('The UN Convention on the Rights of Persons with Disabilities is in force: "nothing about us without us", in international law.', '🇺🇳', 'info');
  return false;
}

/** The Paralympics: Stoke Mandeville (1948) for the paralysed war veterans, Rome 1960, and after. */
function sport(ctx, rng) {
  const { state } = ctx;
  const d = state.disability;
  const y = yearNow(state);
  if (!['mobility', 'blind'].includes(d.kind) || age(state) < 16 || age(state) > 35 || y < 1948 || (y < 1960 && !(cc(state) === 'GB' && d.cause === 'war')) || !rng.chance(0.08) || !once(state, 'sport')) return false;
  ctx.prompt({ type: 'disabilityLives.sport', icon: '🏅', title: y < 1960 ? 'The Stoke Mandeville Games' : 'Wheelchair Sport', text: y < 1960 ? 'The spinal unit at Stoke Mandeville holds its games on the lawn every July: archery, netball and table tennis from wheelchairs, teams from the other hospitals and, now, from abroad.' : `${d.kind === 'blind' ? 'Goalball and athletics with a guide runner' : 'Wheelchair basketball, racing, swimming'}: a club near you trains on Tuesday nights. The best go to the Paralympics, held after the Olympics ${y >= 1988 ? 'in the same city and the same venues' : 'when a host can be found'}.`, options: [
    { id: 'train', label: '🏋️ Train seriously', hint: 'The national squad, if you\'re good' },
    { id: 'fun', label: '🙂 Go along for fun' },
    { id: 'no', label: '🙅 Not for you' },
  ] });
  return true;
}

export const DisabilityLivesModule = {
  id: 'disabilityLives',
  order: 30.7,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const rng = rngOf(state);
    become(ctx, rng);
    if (!state.disability) return;
    if (childhood(ctx, rng) || sterilisation(ctx, rng)) return;
    if (state.legal?.incarceration) return;
    adulthood(ctx, rng) || sport(ctx, rng);
  },
  resolvers: {
    rights(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'no') return ctx.log('You followed it on the news.', '📺', 'muted');
      const a = state.civic?.activism;
      if (a) a.influence = Math.min(100, (a.influence ?? 0) + (optionId === 'join' ? 10 : 3));
      ctx.stat('happiness', optionId === 'join' ? 6 : 2);
      if (optionId === 'support') return ctx.log('You wrote, phoned and sent what you could.', '📣', 'good');
      return ctx.log({
        '504': 'Twenty-six days on the floor of the federal building. The Black Panthers brought hot meals; deaf protesters signed through the windows to the crowd. On 28 April the regulations were signed.',
        ada: 'You dragged yourself up the Capitol steps with the others while the crowd chanted. In July the President signed the ADA on the White House lawn.',
        dda: 'You chained your chair to a bus on Oxford Street and were carried off by police who didn\'t know how to lift you. The Disability Discrimination Act passed that year.',
      }[data.id], '✊', 'milestone');
    },
    sport(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'no') return ctx.log('You passed.', '🙂', 'muted');
      ctx.stat('fitness', optionId === 'train' ? 8 : 4);
      ctx.stat('happiness', 4);
      if (optionId === 'train' && rngOf(state, 4).chance(0.25)) {
        state.disability.paralympian = yearNow(state);
        ctx.emit('fame:buzz', { amount: 8 });
        return ctx.log(yearNow(state) < 1960 ? 'You won your event at Stoke Mandeville in front of the whole hospital.' : 'You made the national team and went to the Paralympics. A medal, a homecoming at the club, your photograph in the local paper.', '🏅', 'milestone');
      }
      return ctx.log('Tuesday nights at the sports hall: the fastest, loudest, most competitive people you know.', '🏀', 'good');
    },
  },
};
