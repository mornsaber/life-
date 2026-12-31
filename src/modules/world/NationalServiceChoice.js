/**
 * National service and its alternatives: what a call-up let you do, by country and era, beyond
 * reporting. The call-up prompts themselves stay where they are (world/Conscription.js for a
 * country's own scheme, world/War.js for a wartime draft); this file gives them their choices
 * and settles them, and runs the years after.
 *
 *   Object      a conscientious objection, before the body of the day: Britain's tribunals
 *               (Military Service Act 1916; 1939; National Service to 1960), America's local
 *               boards (peace churches only in 1917; IV-E and Civilian Public Service 1940–47;
 *               1-O from 1951, widened by Seeger 1965 and Welsh 1970), West Germany's
 *               Art. 4(3) Basic Law and its oral conscience exam until 1984 (Zivildienst from
 *               1961), East Germany's Bausoldaten (1964), France's statute of 1963 and law of
 *               1983, Italy 1972, Spain 1984/1988, Portugal 1976, Austria 1975, Switzerland 1996
 *               (the hearing until 2009), Greece 1997, Russia (the 1919 decree; the 2004 law),
 *               Ukraine 1991 (and the jailing of objectors under martial law), Taiwan 2000,
 *               South Korea 2020 (prison before), and the places with no right at all:
 *               Singapore, Turkey, Israel (the conscience committee, and the refuseniks'
 *               military prison), the Soviet Union after 1939, France before 1963.
 *   Evade       a doctor's certificate; America's commutation fee ($300, 1863 to July 1864) and
 *               the substitute; Turkey's bedelli askerlik (paid service, from 1987); a West
 *               German moving to West Berlin, where the Bundeswehr could not call anyone up.
 *   Flee        Canada for Americans (landed immigrants, 1965–73), Mexico for the "slackers"
 *               of 1917, France for Portuguese youths dodging the colonial wars (the salto),
 *               Switzerland for French réfractaires of the Algerian war, Georgia, Kazakhstan
 *               or Armenia for Russians after September 2022; and Ukraine's men barred from
 *               leaving from February 2022 (the Tisza).
 *   Not called  Haredi yeshiva students in Israel (Torato Umanuto, 1948 to the High Court's
 *               ruling of June 2024), Israel's Arab citizens, West Berliners.
 *   After       America's peacetime draft, 1948–72 (Elvis's draft): a call-up of its own,
 *               between the wars that War.js drafts for. Ford's clemency (16 September 1974)
 *               and Carter's pardon (21 January 1977, evaders, not deserters); Lincoln's
 *               amnesty for returning deserters (10 March 1863). How each choice was looked on.
 *
 * state.nationalService = { us, status, cc, year, warrant, exile, seen: {} }
 */
import { Random } from '../../core/Random.js';
import { yearNow, cityStateOfDay } from './Eras.js';
import { COUNTRIES, isCitizen } from './Countries.js';
import { statuteIn } from '../politics/StatuteBook.js';
import { arrive } from './Migration.js';
import { ASYLUM } from './Immigration.js';
import { changeRegion } from '../life/Regions.js';

const here = (state) => state.character.countryId ?? 'US';
const ensure = (state) => (state.nationalService ??= { seen: {} });
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 7) * 7919) ^ (state.character.age * 911 + 0x2a7 + salt)) >>> 0);
const once = (state, k) => { const s = ensure(state); s.seen ??= {}; if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };
const raised = (state) => state.community?.faith?.traditionId ?? state.community?.upbringing ?? null;
const female = (state) => state.character.gender === 'female';

/** Lives in the GDR (a city of East Germany, 1949–90). */
export const inGdr = (state) => here(state) === 'DE' && /German Democratic/.test(cityStateOfDay(state, state.character.regionId)?.name ?? '');
/** West Berlin: demilitarised under the Four Powers, so the Bundeswehr could call up no one living there. */
const westBerlin = (state, y = yearNow(state)) => here(state) === 'DE' && state.character.regionId === 'berlin' && y >= 1957 && y < 1991 && !inGdr(state);

/**
 * The GDR's own call-up (world/Conscription.js asks this before the German era schemes):
 * the Nationale Volksarmee took volunteers until the Wehrpflichtgesetz of January 1962,
 * eighteen months; Bausoldaten from September 1964. Null where there was none.
 */
export function gdrScheme(state) {
  if (!inGdr(state)) return undefined;
  const y = yearNow(state);
  if (y < 1962 || y >= 1990) return null;
  return { kind: 'universal', age: 18, months: { male: 18 }, genders: ['male'], branches: ['army'], name: 'Wehrdienst in der NVA', text: 'The Wehrkreiskommando has called you up: eighteen months in the Nationale Volksarmee.', gdr: true };
}

/* ------------------------------------------------------------------ */
/* Objection: who heard it, the odds, and what it led to               */
/* ------------------------------------------------------------------ */

const P = (from, until, o) => ({ from, until, ...o });
/** Places that never recognised objection, whatever the statute book's default says. */
const NEVER = { SG: 'Court-martial and the SAF Detention Barracks. Singapore recognises no objection: Jehovah\'s Witnesses serve about three years in two sentences, then are discharged.', TR: 'A military court, prison, and then the order to report again: refuse once more and it starts over. The European Court of Human Rights called it "civil death" (Ülke v. Turkey, 2006).', EG: 'Egypt recognises no objection: a military court, and prison.', IR: 'There is no objection in the Islamic Republic: prison, and no end-of-service card, so no passport and no job.', KP: 'There is no such thing here. You were taken away.', CN: 'There is no right of objection here: you were detained.', VN: 'There is no right of objection here: you were fined, then jailed.', TH: 'There is no right of objection here: prison.', ER: 'There is no right of objection in Eritrea: you were detained without charge, in a shipping container in the desert.', CU: 'There is no right of objection here: prison.' };

/**
 * The regime for an objection here and now: { right, body, hint, odds, alt: { months, text },
 * granted, refused, prison, stigma, notCalled }. Approximation: the odds of being recognised
 * are rounded from the historians' figures (Britain's tribunals recognised most claimants in
 * some form; West Germany's exam failed a large minority before 1984; Russia's draft boards
 * refused many after 2004).
 */
export function objectionRegime(state, { wartime = false } = {}) {
  const c = here(state);
  const y = yearNow(state);
  const pick = (list) => list.find((p) => y >= p.from && y < p.until) ?? null;
  const noRight = (refused, extra = {}) => ({ right: false, body: 'Refuse as a conscientious objector', hint: 'No right of objection here: prison', refused, prison: true, ...extra });
  if (NEVER[c]) return noRight(NEVER[c]);
  if (c === 'DE' && inGdr(state)) {
    if (y >= 1964) return { right: true, body: 'Ask to serve as a Bausoldat', hint: 'Unarmed, in uniform, building barracks and roads: no university place after', odds: 0.9, alt: { months: 18, text: 'You were made a Bausoldat: eighteen months in uniform with a spade on the shoulder board, building barracks, roads and the Mukran ferry port. The Stasi kept a file, and the university said no.' }, stigma: 'gdr' };
    return noRight('There is no objection in the GDR: refusing the call-up meant prison.');
  }
  const table = {
    GB: [
      P(1916, 1920, { body: 'Go before the local tribunal (Military Service Act 1916)', hint: 'Most got non-combatant service; absolutists went to prison', odds: 0.6, alt: { months: 36, text: 'The tribunal took your conscience seriously, up to a point: the Non-Combatant Corps, or the Home Office scheme at Dartmoor, breaking stones at the old prison.' }, refused: 'The tribunal refused you: you were deemed enlisted and handed to the army.', stigma: 'conchie' }),
      P(1939, 1949, { body: 'Go before a conscientious objectors\' tribunal', hint: 'Most were registered on condition of civilian work', odds: 0.7, alt: { months: 36, text: 'The tribunal registered you on condition: land work, hospital portering or civil defence for the duration.' }, refused: 'The tribunal struck you off the register: you are called up for the army.', stigma: 'conchie' }),
      P(1949, 1961, { body: 'Go before a National Service tribunal', hint: 'Registration on condition of farm or hospital work', odds: 0.65, alt: { months: 24, text: 'The tribunal registered you conditionally: two years on a farm or as a hospital porter, at a labourer\'s wage.' }, refused: 'The tribunal turned you down: you report for National Service.', stigma: 'conchie' }),
    ],
    US: [
      // The amended Enrollment Act (February 1864): peace-church members to hospital duty or the $300.
      P(1861, 1866, { body: 'Claim exemption as a member of a peace church', hint: 'From 1864: hospital duty, or pay $300', odds: 0.4, alt: { months: 12, text: 'The provost marshal accepted you as a Quaker or a Mennonite: you were assigned to the hospitals, nursing the wounded of both sides.' }, refused: 'The provost marshal had no time for it.', stigma: 'yellow' }),
      P(1917, 1919, { body: 'Claim exemption before your local board', hint: 'Only for members of the peace churches', odds: 0.45, alt: { months: 24, text: 'The board accepted you as a member of a peace church: you were sent to camp as a non-combatant, in the Medical Corps or the Quartermaster Corps.' }, refused: 'The board rejected your claim: your church was not one of the "well-recognized religious sects".', stigma: 'yellow' }),
      P(1940, 1948, { body: 'Ask your local board for IV-E', hint: 'Civilian Public Service: unpaid, in the peace churches\' camps', odds: 0.55, alt: { months: 36, text: 'Classified IV-E: work of national importance under civilian direction, in a Civilian Public Service camp.' }, refused: 'The board rejected your claim: you are classified 1-A.', stigma: 'yellow' }),
      P(1948, 1951, { body: 'Ask your local board for IV-E', hint: 'A recognised objector is deferred', odds: 0.4, alt: { months: 0, text: 'Classified IV-E. Under the 1948 act a recognised objector was simply deferred.' }, refused: 'The board rejected your claim: you are classified 1-A.', stigma: 'yellow' }),
      P(1951, 1965, { body: 'Ask your local board for 1-O', hint: 'Religious grounds only; two years of civilian work', odds: 0.4, alt: { months: 24, text: 'Classified 1-O: two years of alternative civilian service, as an orderly in a hospital or with the Brethren Volunteer Service abroad.' }, refused: 'The board rejected your claim: belief in a Supreme Being was the test, and yours didn\'t pass.', stigma: 'dodger' }),
      // United States v. Seeger (1965) and Welsh v. United States (1970) widened who could claim it.
      P(1965, 1974, { body: 'Ask your local board for 1-O', hint: y >= 1970 ? 'Moral grounds count since Welsh (1970)' : 'Seeger (1965): a sincere belief counts', odds: y >= 1970 ? 0.7 : 0.5, alt: { months: 24, text: 'Classified 1-O: two years of alternative service, as an orderly in a hospital or a worker in a poverty programme.' }, refused: 'The board rejected your claim: you are 1-A.', stigma: 'dodger' }),
    ],
    DE: [
      P(1949, 1961, { body: 'Apply under Art. 4(3) of the Basic Law', hint: 'No civilian service yet: a recognised objector is left alone', odds: 0.8, alt: { months: 0, text: 'You were recognised as a Kriegsdienstverweigerer. There was no civilian service to send you to before 1961, so you were left alone.' }, refused: 'Your objection was refused: you are called up.', stigma: 'zivi' }),
      P(1961, 1984, { body: 'Object under Art. 4(3): the conscience exam, then Zivildienst', hint: 'An oral hearing before a committee; many failed it', odds: 0.65, alt: { months: y < 1973 ? 18 : 16, text: 'The Prüfungsausschuss asked what you would do if a man attacked your girlfriend in the park, and you got the answer right: Zivildienst, in a hospital, a care home or an ambulance.' }, refused: 'The committee found your conscience unconvincing: the Kreiswehrersatzamt has your call-up papers ready.', stigma: 'zivi' }),
      P(1984, 2011, { body: 'Object in writing, for Zivildienst instead', hint: 'Almost always accepted; Zivildienst is longer', odds: 0.95, alt: { months: y < 1990 ? 20 : y < 1996 ? 15 : y < 2000 ? 13 : y < 2004 ? 10 : 9, text: 'The Bundesamt für den Zivildienst accepted your statement: Zivildienst, pushing wheelchairs, driving the ambulance, washing the old.' }, refused: 'The office sent your statement back: you are called up.', stigma: 'zivi' }),
    ],
    FR: [
      P(1963, 1983, { body: 'Apply to the commission (the 1963 statute)', hint: 'Twice as long, and the statute itself couldn\'t be publicised', odds: 0.75, alt: { months: 24, text: 'The commission juridictionnelle recognised you: twenty-four months of civilian service, twice the soldiers\' term, with the Office national des forêts or a hospital.' }, refused: 'The commission refused you: you are incorporated.', stigma: 'objecteur' }),
      P(1983, 1997, { body: 'Declare yourself an objecteur (the 1983 law)', hint: 'Civilian service, twice as long', odds: 0.97, alt: { months: y < 1992 ? 24 : 20, text: 'Your declaration was accepted: civilian service, twice the soldiers\' term, with a charity or a town hall.' }, refused: 'Your declaration came too late: you are incorporated.', stigma: 'objecteur' }),
    ],
    IT: [
      P(1972, 1998, { body: 'Apply under the Marcora law (1972)', hint: 'A commission; servizio civile, longer', odds: 0.85, alt: { months: y < 1989 ? 20 : 12, text: 'You were recognised: servizio civile with Caritas, a commune or the Red Cross.' }, refused: 'The commission refused you: report to your district.', stigma: 'objecteur' }),
      P(1998, 2005, { body: 'Declare yourself an obiettore (Law 230 of 1998)', hint: 'Servizio civile, ten months', odds: 0.98, alt: { months: 10, text: 'Servizio civile: ten months with a charity or a commune.' }, refused: 'Your declaration came too late.', stigma: 'objecteur' }),
    ],
    ES: [
      P(1978, 1988, { body: 'Claim objection under Article 30 of the Constitution', hint: 'No civilian service yet: claimants were left in limbo', odds: 0.85, alt: { months: 0, text: 'Your objection was recognised. The prestación social sustitutoria didn\'t exist yet, and you were never called.' }, refused: 'Your claim was refused: la mili.', stigma: 'objecteur' }),
      P(1988, 2002, { body: 'Claim objection: the prestación social sustitutoria', hint: 'Civilian service, longer; insumisos went to prison', odds: 0.95, alt: { months: y < 1991 ? 18 : 13, text: 'The prestación social sustitutoria: a year and more in a social service, a youth club or the forest service.' }, refused: 'Your claim was refused: la mili.', stigma: 'objecteur' }),
    ],
    PT: [P(1976, 2004, { body: 'Claim objection under the 1976 Constitution', hint: 'The serviço cívico', odds: 0.95, alt: { months: 12, text: 'You were recognised as an objector: the serviço cívico, in a council or a charity.' }, refused: 'Your claim was refused.', stigma: 'objecteur' })],
    AT: [
      P(1955, 1975, { body: 'Ask for unarmed service (waffenloser Dienst)', hint: 'In uniform, without a rifle', odds: 0.6, alt: { months: 9, text: 'Unarmed service in the Bundesheer: in uniform, in the kitchens and the stores, without a rifle.' }, refused: 'Your request was refused.', stigma: 'zivi' }),
      P(1975, 1992, { body: 'Face the Zivildienstkommission', hint: 'An interview about your conscience', odds: 0.8, alt: { months: 8, text: 'The commission accepted you: Zivildienst with the Red Cross ambulances.' }, refused: 'The commission refused you: you report to the Bundesheer.', stigma: 'zivi' }),
      P(1992, 9999, { body: 'Declare for Zivildienst', hint: 'A declaration is enough; nine months', odds: 0.99, alt: { months: 9, text: 'Zivildienst: nine months with the Red Cross, a hospital or a care home.' }, refused: 'Your declaration came too late.', stigma: 'zivi' }),
    ],
    CH: [
      P(1996, 2009, { body: 'Face the civilian-service hearing', hint: 'A conscience examination; 1.5 times as long', odds: 0.85, alt: { months: 12, text: 'The commission accepted your conscience: Zivildienst in a care home, a hospital or an Alpine forest, one and a half times the soldier\'s days.' }, refused: 'The commission was not convinced: you go to recruit school.', stigma: 'zivi' }),
      P(2009, 9999, { body: 'Choose civilian service (the Tatbeweis)', hint: 'Its length is the proof: 1.5 times as long', odds: 1, alt: { months: 12, text: 'You chose Zivildienst, and its length was the only test of your conscience.' }, refused: '', stigma: 'zivi' }),
    ],
    GR: [P(1997, 9999, { body: 'Do alternative service as an objector (Law 2510/1997)', hint: 'Much longer than the army', odds: 0.85, alt: { months: y < 2004 ? 36 : 15, text: 'You were recognised: alternative social service in a hospital or a municipality, much longer than the soldiers served.' }, refused: 'The committee refused you: you are called up.', stigma: 'objecteur' })],
    RU: [
      P(1919, 1939, { body: 'Claim release under the decree of 4 January 1919', hint: 'For religious sectarians, through the people\'s courts', odds: 0.3, alt: { months: 24, text: 'The people\'s court accepted you, on the word of the United Council of Religious Communities: hospital and sanitary work instead of the Red Army.' }, refused: 'The court refused you: report to the voenkomat.', stigma: 'sectarian' }),
      P(1993, 2004, { body: 'Claim your right under Article 59 of the Constitution', hint: 'A right with no law to apply it', odds: 0.3, alt: { months: 0, text: 'A court upheld your right under the Constitution. With no law on alternative service yet, you were never called.' }, refused: 'The draft commission said there was no law for it: you are called up.', stigma: 'sectarian' }),
      P(2004, 9999, { body: 'Apply for Alternative Civil Service', hint: 'Draft boards refuse many; much longer', odds: 0.6, alt: { months: y < 2008 ? 42 : 21, text: 'The draft commission granted Alternative Civil Service: a hospital or a care home, often far from home.' }, refused: 'The draft commission refused you: you are called up.', stigma: 'sectarian' }),
    ],
    UA: [
      P(1991, 2022, { body: 'Apply for alternative service (the 1991 law)', hint: 'Religious grounds only', odds: 0.6, alt: { months: 27, text: 'You were granted alternative service: a hospital or a social service, half as long again as the army.' }, refused: 'Your church was not on the list: you are called up.', stigma: 'sectarian' }),
      P(2022, 9999, { body: 'Claim objection under martial law', hint: 'The courts are jailing objectors', odds: 0.05, alt: { months: 27, text: 'Against the odds, a court let you serve without arms.' }, refused: 'The court gave you three years for evading mobilisation.', prison: true, stigma: 'sectarian' }),
    ],
    KR: [P(2020, 9999, { body: 'Conscientious objection', hint: '36 months of alternative service in prisons', odds: 0.9, alt: { months: 36, text: 'Recognised as a conscientious objector: 36 months living and working in a correctional facility.' }, refused: 'The screening committee rejected you.', stigma: 'sectarian' })],
    TW: [P(2000, 9999, { body: 'Apply for alternative service on religious grounds', hint: 'Longer than military service', odds: 0.9, alt: { months: 15, text: 'You were assigned to alternative service: social work, the police or a fire brigade.' }, refused: 'Your application was refused.', stigma: 'sectarian' })],
  };
  const before = {
    US: 'A federal court gave you three years for violating the Selective Service Act.',
    FR: 'France recognised no objectors before 1963: a military court, prison, release, a new order to report, and prison again. Louis Lecoin\'s hunger strike of 1962 won the statute too late for you.',
    IT: 'Italy recognised no objectors before 1972: the military prison at Gaeta, sentence after sentence.',
    ES: 'Franco\'s Spain recognised no objectors: a military court, and prison until you are old enough to be past the call-up.',
    CH: 'Switzerland recognised no objectors before 1996: a military court, and months in prison.',
    GR: 'Greece recognised no objectors before 1997: a military court and four years in prison. Jehovah\'s Witnesses served it.',
    RU: 'There is no objection in the Soviet Union: a tribunal, and the camps.',
    KR: 'There is no alternative service yet: refusing is a crime under the Military Service Act. About eighteen months in prison, and a criminal record, as Jehovah\'s Witnesses here have served for decades.',
    TW: 'There is no alternative service yet: a military court, and prison.',
    UA: 'There is no objection in the Soviet Union: a tribunal, and the camps.',
    IL: '',
  };
  if (c === 'IL') {
    if (female(state)) return { right: true, body: 'Declare a religious exemption', hint: 'Sherut Leumi, if you want it', odds: 0.95, alt: { months: 24, text: 'You declared that your religious way of life rules out army service: exempt. You chose two years of Sherut Leumi, in a hospital and a school.' }, refused: 'The army doubted your declaration.', stigma: 'refusenik' };
    return { right: false, body: 'Refuse: go before the conscience committee', hint: 'It almost never grants exemption: military prison', odds: 0.1, alt: { months: 0, text: 'The conscience committee granted your exemption, one of the very few.' }, refused: 'The committee turned you down. You refused the order to enlist: twenty days in Military Prison 6, released, ordered to enlist, refused again. After the fourth term the army released you as unsuitable.', refusenik: true, stigma: 'refusenik' };
  }
  const own = pick(table[c] ?? []);
  if (own) return { right: true, ...own };
  if (before[c] != null && table[c] && y < table[c][0].from) return noRight(before[c]);
  if (c === 'RU' && y >= 1939 && y < 1993) return noRight(before.RU);
  if (statuteIn(state, 'conscientiousObjection', c)) return { right: true, body: 'Apply as a conscientious objector', hint: 'Alternative civilian service', odds: wartime ? 0.4 : 0.8, alt: { months: 0, text: 'Your objection was accepted: civilian service in its place.' }, refused: 'Your objection was rejected: you are called up.', stigma: 'objecteur' };
  return noRight('There is no right of conscientious objection here: a military court, and prison.');
}

/* ------------------------------------------------------------------ */
/* Evasion and flight                                                  */
/* ------------------------------------------------------------------ */

/** Where a man of this country and era could run to: { to, visa, label, hint, risky }. */
export function refuge(state, { mobilized = false } = {}) {
  const c = here(state);
  const y = yearNow(state);
  if (c === 'UA' && y >= 2022 && !female(state)) return { to: 'PL', visa: ASYLUM.PL?.temporary ? 'temporary' : 'asylum', label: '🌊 Cross the Tisza at night', hint: 'Men 18–60 are barred from leaving: the river, the border guards', risky: true };
  if (mobilized) return null;
  if (c === 'US' && y >= 1861 && y < 1866) return { to: 'CA', visa: 'resident', label: '🍁 Slip over the line into British North America', hint: 'Canada West took in thousands of "skedaddlers"' };
  if (c === 'US' && y >= 1917 && y < 1919) return { to: 'MX', visa: 'irregular', label: '🌵 Go south to Mexico', hint: 'The "slackers" of 1917' };
  if (c === 'US' && y >= 1940 && y < 1974) return { to: 'CA', visa: 'resident', label: '🍁 Go to Canada', hint: y >= 1965 ? 'Landed immigrant status at the border; a felony warrant at home' : 'A felony warrant at home' };
  if (c === 'PT' && y >= 1961 && y < 1975) return { to: 'FR', visa: 'irregular', label: '🏔️ Do the salto to France', hint: 'Over the Pyrenees with a passador; the bidonvilles of Champigny' };
  if (c === 'FR' && y >= 1955 && y < 1963) return { to: 'CH', visa: 'irregular', label: '🏔️ Cross into Switzerland', hint: 'Insoumis of the Algerian war: Jeune Résistance' };
  if (c === 'RU' && y >= 2022) return { to: ['GE', 'KZ', 'AM'][state.character.age % 3], visa: 'work', label: '🚗 Leave for Georgia, Kazakhstan or Armenia', hint: 'The queues at Verkhny Lars, September 2022' };
  return null;
}

/** Turkey's bedelli askerlik: paid military service, offered in 1987, 1992, 1999, 2011, 2014, 2016, 2018, and standing since 2019. */
const BEDELLI = [1987, 1992, 1999, 2011, 2014, 2016, 2018];
const bedelli = (state) => here(state) === 'TR' && (yearNow(state) >= 2019 || BEDELLI.includes(yearNow(state)));
/** America's Civil War: the $300 commutation (March 1863 to July 1864), and a substitute until the end. */
const commutation = (state) => here(state) === 'US' && yearNow(state) >= 1863 && yearNow(state) < 1865;

/** The extra choices a call-up offers here and now, as prompt options. */
export function evasionOptions(state, { mobilized = false, scheme = null } = {}) {
  const y = yearNow(state);
  const out = [];
  if (westBerlinMove(state)) out.push({ id: 'westBerlin', label: '🐻 Move to West Berlin', hint: 'The Bundeswehr can\'t call up anyone living there' });
  if (commutation(state)) out.push({ id: 'buy', label: y < 1864 ? '💵 Pay the $300 commutation' : '🧍 Hire a substitute', hint: 'A year\'s wages for a labourer: "a rich man\'s war, a poor man\'s fight"' });
  if (bedelli(state)) out.push({ id: 'buy', label: '💵 Pay for bedelli askerlik', hint: 'A lump sum and 21 days of basic training' });
  if (y >= 1900 && !scheme?.gdr) out.push({ id: 'medical', label: '🩺 Find a doctor who will fail you', hint: 'A fee, and fraud if they find out', tone: 'danger' });
  const r = refuge(state, { mobilized });
  if (r) out.push({ id: 'flee', label: r.label, hint: r.hint, tone: 'danger' });
  return out;
}
const westBerlinMove = (state) => here(state) === 'DE' && !inGdr(state) && yearNow(state) >= 1957 && yearNow(state) < 1990 && state.character.regionId !== 'berlin';

/**
 * Settle an evasion or flight chosen at a call-up. Returns 'serve' when the man must report
 * after all, 'exempt' when he is out of it, 'prison' when charged, 'fled', or null if the
 * option isn't one of these.
 */
export function resolveEvasion(ctx, optionId, { wartime = false } = {}) {
  const { state } = ctx;
  const rng = rngOf(state, 3);
  const s = ensure(state);
  const c = here(state);
  const y = yearNow(state);
  const offense = c === 'US' ? 'draftEvasion' : 'serviceRefusal';
  if (optionId === 'westBerlin') {
    changeRegion(ctx, 'berlin', 'You registered an address in West Berlin. Under the Four Powers no one living there could be called up, and the Kreuzberg flats were full of young men from Swabia.', { voluntary: true });
    Object.assign(s, { status: 'exempt', cc: c, year: y, how: 'westBerlin' });
    return 'exempt';
  }
  if (optionId === 'buy') {
    if (c === 'TR') {
      if (!ctx.spend(ctx.today(6000), 'Bedelli askerlik')) { ctx.log('You couldn\'t raise the bedelli fee: you report like everyone else.', '💵', 'warn'); return 'serve'; }
      Object.assign(s, { status: 'bought', cc: c, year: y });
      ctx.log('You paid the bedelli and did 21 days of basic training at Burdur. Your service is done, on paper.', '💵', 'info');
      return 'exempt';
    }
    // The commutation was abolished in July 1864 (except for objectors); substitutes lasted the war.
    const substitute = y >= 1864;
    // In today's dollars, about $300 (and $900 for a substitute) at the game's 1863 wage scale.
    if (!ctx.spend(ctx.today(substitute ? 4750 : 1580), substitute ? 'A substitute for the draft' : 'The $300 commutation fee')) { ctx.log('You couldn\'t raise the money: you go.', '💵', 'warn'); return 'serve'; }
    Object.assign(s, { status: 'bought', cc: c, year: y });
    ctx.log(substitute ? 'You paid a substitute, a recent immigrant off the boat, to go in your place. The papers named men like you in the New York riots.' : 'You paid the $300 commutation to the provost marshal: a labourer\'s wages for a year. "A rich man\'s war and a poor man\'s fight," they said in the streets.', '💵', 'warn');
    return 'exempt';
  }
  if (optionId === 'medical') {
    ctx.spend(ctx.today(1500), 'A doctor\'s letter', { allowDebt: true });
    const odds = 0.3 + (state.stats.health < 60 ? 0.25 : 0);
    if (rng.chance(odds)) {
      Object.assign(s, { status: 'exempt', cc: c, year: y, how: 'medical' });
      ctx.log(c === 'US' ? 'The doctor\'s letter did it: classified 4-F, unfit for service.' : c === 'DE' ? 'The Musterung read the doctor\'s letter: ausgemustert, unfit.' : c === 'GB' ? 'The medical board graded you IV: unfit for service.' : 'The medical board found you unfit for service.', '🩺', 'good');
      return 'exempt';
    }
    if (rng.chance(0.2)) {
      ctx.log('The board\'s own doctor saw through the letter.', '🩺', 'bad');
      ctx.emit('legal:offense', { offenseId: offense, context: 'a false medical certificate', caught: true, evidence: 0.7 });
      Object.assign(s, { status: 'evaded', cc: c, year: y });
      return 'prison';
    }
    ctx.log('The medical board passed you fit, letter or no letter.', '🩺', 'warn');
    return 'serve';
  }
  if (optionId === 'flee') {
    const r = refuge(state, { mobilized: wartime && warMobilized(state) });
    if (!r || !COUNTRIES[r.to]) return 'serve';
    if (r.risky) {
      if (rng.chance(0.03)) { ctx.die('Drowned crossing the Tisza to escape mobilisation'); return 'fled'; }
      if (rng.chance(0.3)) {
        ctx.spend(ctx.today(500), 'Fine for attempting to cross the border', { allowDebt: true });
        ctx.log('The border guards caught you on the riverbank. A fine, and a lift to the recruitment centre.', '🚨', 'bad');
        return 'serve';
      }
    }
    Object.assign(s, { status: 'fled', cc: c, year: y, warrant: c, exile: r.to });
    arrive(ctx, r.to, { visa: r.visa, reason: c === 'US' && r.to === 'CA' && y >= 1965 ? 'You drove north with one suitcase. At the border you said you were an immigrant, and the Toronto Anti-Draft Programme found you a couch.' : `You left for ${COUNTRIES[r.to].name} rather than serve.` });
    ctx.log(c === 'US' ? 'At home a federal warrant now has your name on it.' : 'At home your name is on the list of draft evaders.', '📜', 'bad');
    return 'fled';
  }
  return null;
}
const warMobilized = (state) => Boolean(state.world?.wars?.[here(state)]?.mobilized);

/**
 * Settle an objection. Returns 'granted' (with { months }), 'serve' (refused, and inducted),
 * 'prison' (no right, or the refusenik's prison and release), or 'exempt'.
 */
export function resolveObjection(ctx, { wartime = false } = {}) {
  const { state } = ctx;
  const rng = rngOf(state, 5);
  const reg = objectionRegime(state, { wartime });
  const s = ensure(state);
  const c = here(state);
  const y = yearNow(state);
  const mobilized = wartime && warMobilized(state);
  if (!reg.right && !reg.refusenik) {
    Object.assign(s, { status: 'refused', cc: c, year: y, stigma: reg.stigma ?? null });
    ctx.log(reg.refused, '⛓️', 'bad');
    ctx.emit('legal:offense', { offenseId: c === 'US' ? 'draftEvasion' : 'serviceRefusal', context: 'refusing military service on grounds of conscience', caught: true, evidence: 0.95 });
    return { outcome: 'prison' };
  }
  const odds = mobilized ? reg.odds * 0.5 : reg.odds;
  if (rng.chance(odds)) {
    Object.assign(s, { status: 'objector', cc: c, year: y, stigma: reg.stigma ?? null });
    ctx.stat('stress', 4);
    ctx.log(reg.alt.text, '🕊️', 'good');
    return { outcome: 'granted', months: reg.alt.months };
  }
  if (reg.refusenik) {
    Object.assign(s, { status: 'refusenik', cc: c, year: y, stigma: 'refusenik' });
    ctx.stat('stress', 10);
    ctx.stat('health', -3);
    ctx.log(reg.refused, '⛓️', 'bad');
    return { outcome: 'exempt' };
  }
  if (reg.prison) {
    Object.assign(s, { status: 'refused', cc: c, year: y });
    ctx.log(reg.refused, '⛓️', 'bad');
    ctx.emit('legal:offense', { offenseId: 'serviceRefusal', context: 'refusing mobilisation on grounds of conscience', caught: true, evidence: 0.95 });
    return { outcome: 'prison' };
  }
  ctx.log(reg.refused, '📭', 'warn');
  return { outcome: 'serve' };
}

/** People who weren't called up at all: Haredi yeshiva students and Arab citizens in Israel; West Berliners. */
export function notCalledUp(state) {
  const c = here(state);
  const y = yearNow(state);
  if (westBerlin(state, y)) return 'You live in West Berlin: no one here can be called up for the Bundeswehr.';
  if (c === 'IL' && !female(state)) {
    const t = raised(state);
    if (t === 'hasidic' && y >= 1948 && y < 2024) return 'Torato Umanuto: as a yeshiva student your service is deferred, year by year, until you are past it. Ben-Gurion granted it to 400 students in 1948; Begin lifted the cap in 1977.';
    if (['sunni', 'shia'].includes(t)) return 'Israel does not call up its Arab citizens (only Druze and Circassian men are drafted).';
  }
  if (c === 'IL' && female(state) && raised(state) === 'hasidic') return 'You declared a religious way of life: exempt from the army, as Haredi women are.';
  return null;
}

/* ------------------------------------------------------------------ */
/* America's peacetime draft, 1948–72                                  */
/* ------------------------------------------------------------------ */

/** The induction notice's words, by era (the 1917 and 1940 drawings; the board's call; the 1969 lottery). */
export function usDraftText(y, operation = null) {
  const war = operation ? ` for ${operation}` : '';
  if (y < 1866) return `Your name was drawn from the wheel at the provost marshal's office under the Enrollment Act. You are drafted into the Union Army${war}.`;
  if (y < 1919) return `Your number was drawn in the Selective Service lottery in Washington. Report to your local board for induction into the National Army${war}.`;
  if (y < 1948) return `"Greeting": your order number has come up under the Selective Training and Service Act. Report for induction into the Army${war}.`;
  if (y < 1970) return `Your local board has classified you 1-A and, oldest first, your turn has come. Report for induction into the Army${war}.`;
  if (y < 1974) return `Your birthday drew a low number in the draft lottery. Report for induction into the Army${war}.`;
  return `Your number came up in the Selective Service lottery. You are ordered to report for induction into the U.S. Army${war}.`;
}
/** America's 2-S student deferment: from 1951 until it ended for new students in 1971. */
export const usStudentDeferment = (y) => y >= 1951 && y < 1972;

function usPeacetimeDraft(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const a = state.character.age;
  const s = ensure(state);
  // Induction authority ran from the Selective Service Act of June 1948 to the last call in December 1972.
  if (here(state) !== 'US' || y < 1948 || y > 1972 || female(state) || a < 19 || a > 25) return false;
  if (!isCitizen(state, 'US') || state.military.service || state.legal.incarceration || state.military.history?.length) return false;
  if (s.us && s.us !== 'deferred') return false;
  if (state.world?.wars?.US?.draft || state.prompts.some((p) => /draft|callUp/.test(p.type ?? ''))) return false;
  // Approximation: about two in five men of the 1950s cohorts were drafted (many more enlisted ahead of it).
  if (!rng.chance(0.08)) return false;
  const enrolled = Boolean(state.education.enrolled) && usStudentDeferment(y);
  const reg = objectionRegime(state);
  ctx.prompt({
    type: 'nationalService.callUp', icon: '📨', title: 'Order to Report for Induction',
    text: `${usDraftText(y)} Two years, then the reserve.`,
    options: [
      { id: 'report', label: '🪖 Report for induction', hint: 'Two years in the Army' },
      enrolled ? { id: 'defer', label: '🎓 Ask for a 2-S student deferment', hint: 'One school year at a time' } : null,
      { id: 'object', label: `🕊️ ${reg.body}`, hint: reg.hint },
      ...evasionOptions(state),
      { id: 'evade', label: '🏃 Don\'t show up', hint: 'A federal felony', tone: 'danger' },
    ].filter(Boolean),
    data: {},
  });
  return true;
}

/* ------------------------------------------------------------------ */
/* The years after: amnesties, the warrant, how it was looked on       */
/* ------------------------------------------------------------------ */

const clearWarrants = (state, ids) => { state.legal.investigations = (state.legal.investigations ?? []).filter((i) => !ids.includes(i.offenseId)); };

function amnesties(ctx) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  // Lincoln's proclamation of 10 March 1863: deserters who reported back by 1 April were restored.
  if (state.military?.deserter && !state.military.service && y === 1863 && here(state) === 'US' && once(state, 'lincoln1863')) {
    ctx.log('President Lincoln proclaimed that deserters who reported back by the first of April would be restored to their regiments without punishment, save the loss of pay. You stayed away.', '📜', 'info');
    return true;
  }
  const exiled = s.warrant === 'US' && s.status === 'fled';
  const deserter = (state.military?.deserter?.nation ?? 'US') === 'US' && state.military?.deserter;
  if ((exiled || deserter) && y >= 1974 && y <= 1975 && once(state, 'ford1974')) {
    ctx.prompt({
      type: 'nationalService.clemency', icon: '🕊️', title: 'Ford\'s Clemency',
      text: 'President Ford has offered "earned re-entry" to draft evaders and deserters of the Vietnam era: report, reaffirm your allegiance, and do up to two years of alternative service. Most of those eligible are ignoring it.',
      options: [{ id: 'accept', label: '🇺🇸 Take it and come home', hint: 'Up to two years of service' }, { id: 'no', label: '🙅 Wait', hint: 'A clemency discharge is still a stain' }],
      data: { deserter: Boolean(deserter) && !exiled },
    });
    return true;
  }
  if (exiled && y >= 1977 && once(state, 'carter1977')) {
    s.warrant = null;
    clearWarrants(state, ['draftEvasion']);
    ctx.prompt({
      type: 'nationalService.pardon', icon: '🕊️', title: 'Carter\'s Pardon',
      text: 'On his first full day in office, 21 January 1977, President Carter pardoned everyone who evaded the draft in the Vietnam years. Not deserters: them, only a review of their discharges. Your warrant is gone. Go home?',
      options: [{ id: 'home', label: '🇺🇸 Go home', hint: 'Back to the States' }, { id: 'stay', label: `🏡 Stay in ${COUNTRIES[here(state)]?.name ?? 'your new country'}`, hint: 'Most of them stayed' }],
      data: {},
    });
    return true;
  }
  if (deserter && y >= 1977 && y <= 1978 && once(state, 'carter1977d')) {
    ctx.log('Carter\'s pardon covered draft evaders, not deserters like you: only a special review of discharges, which upgraded a few.', '📜', 'warn');
    return true;
  }
  return false;
}

/** Back in the country with a warrant still out: the police may come. */
function warrant(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  if (!s.warrant || here(state) !== s.warrant || s.status !== 'fled' || (s.year ?? 0) >= yearNow(state)) return false;
  if (!rng.chance(0.35)) return false;
  s.warrant = null;
  s.status = 'evaded';
  ctx.log('You came home, and the warrant was still there.', '🚔', 'bad');
  ctx.emit('legal:offense', { offenseId: s.cc === 'US' ? 'draftEvasion' : 'serviceRefusal', context: 'evading the draft by flight abroad', caught: true, evidence: 0.9 });
  return true;
}

/** How it was looked on, some years later: once. */
const STIGMA = {
  conchie: ['Years on, people still remembered. "Conchie" was what they called you at work, and a couple of firms wouldn\'t have you. Others, quietly, said you had courage.', '🪶', -4],
  yellow: ['"Yellow" was the word, for years. Some shops wouldn\'t serve you; your own church stood by you.', '🪶', -4],
  dodger: ['To some you were a draft dodger, to others a man of conscience. At family dinners, nobody brought it up.', '🕊️', -1],
  zivi: ['By then a Zivi was nothing to hide: the old lady you washed and the paramedics you drove with remembered you fondly, and so did your CV.', '🚑', 3],
  objecteur: ['The objection was in your file. It mattered less every year.', '🕊️', 0],
  gdr: ['The Bausoldat stayed in your Stasi file: no university, no travel to the West, and a job in the works instead of the office. After 1989 you read the file.', '🗂️', -3],
  sectarian: ['Your family were proud of you. The neighbours were less sure.', '🕊️', -1],
  refusenik: ['Your name was in the papers: a traitor to some, a hero to a few.', '📰', -2],
};
function lookedOn(ctx) {
  const { state } = ctx;
  const s = ensure(state);
  const st = STIGMA[s.stigma];
  if (!st || s.status === 'fled' || yearNow(state) - (s.year ?? 9999) < 4) return false;
  if (!once(state, `looked:${s.stigma}`)) return false;
  ctx.log(st[0], st[1], st[2] >= 0 ? 'info' : 'warn');
  ctx.stat('happiness', st[2]);
  return true;
}

export const NationalServiceModule = {
  id: 'nationalService',
  order: 41.65,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || state.prompts.some((p) => p.type?.startsWith('nationalService.'))) return;
    const s = ensure(state);
    // Alternative service from the American call-up ends.
    if (s.us === 'objector' && s.until != null && state.character.age >= s.until) { s.us = 'served'; s.until = null; ctx.log('You finished your alternative service.', '✅', 'good'); }
    const rng = rngOf(state);
    if (amnesties(ctx) || warrant(ctx, rng)) return;
    if (usPeacetimeDraft(ctx, rng)) return;
    lookedOn(ctx);
  },
  resolvers: {
    callUp(ctx, _data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      if (optionId === 'defer') { s.us = 'deferred'; return ctx.log('Classified 2-S: deferred while you study.', '🎓', 'good'); }
      if (optionId === 'evade') {
        s.us = 'evaded';
        ctx.log('You didn\'t report for induction. The FBI opened a file.', '🏃', 'bad');
        ctx.emit('legal:offense', { offenseId: 'draftEvasion', context: 'failing to report for induction', caught: ctx.rng.chance(0.5), evidence: 0.8 });
        return;
      }
      let result = null;
      if (optionId === 'object') {
        const r = resolveObjection(ctx);
        if (r.outcome === 'granted') { Object.assign(s, { us: 'objector', until: state.character.age + Math.max(0, Math.round((r.months ?? 0) / 12)) }); return; }
        if (r.outcome !== 'serve') { s.us = 'refused'; return; }
      } else if (optionId !== 'report') {
        result = resolveEvasion(ctx, optionId);
        if (result !== 'serve') { s.us = result ?? 'exempt'; return; }
      }
      s.us = 'served';
      ctx.emit('conscription:enlist', { branch: 'army', months: 24 });
      if (state.military.service) { state.military.service.drafted = true; ctx.log('You were drafted into the Army for two years.', '🪖', 'milestone'); }
    },
    clemency(ctx, data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      if (optionId === 'no') return ctx.log('You let the clemency offer lapse, as most did.', '🙅', 'info');
      clearWarrants(state, ['draftEvasion', 'desertion']);
      if (data.deserter) { state.military.deserter = null; ctx.log('You turned yourself in at Fort Benjamin Harrison, took a clemency discharge and agreed to alternative service.', '🕊️', 'info'); }
      if (s.status === 'fled') {
        s.warrant = null;
        s.status = 'clemency';
        if (here(state) !== 'US') arrive(ctx, 'US', { visa: 'resident', reason: 'You came home under the clemency programme and reaffirmed your allegiance.' });
      }
      ctx.stat('stress', 4);
      return ctx.log('Two years of alternative service: a hospital back home, among men who knew why you were there.', '🏥', 'info');
    },
    pardon(ctx, _data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      s.status = 'pardoned';
      if (optionId === 'stay') return ctx.log('You stayed. The country that took you in had become home.', '🏡', 'good');
      if (here(state) !== 'US') arrive(ctx, 'US', { visa: 'resident', reason: 'You came home, pardoned. The border guard looked at your passport for a long moment and waved you through.' });
      return undefined;
    },
  },
};
