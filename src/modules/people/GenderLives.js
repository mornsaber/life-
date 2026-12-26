/**
 * Trans and gender-nonconforming lives, by era and country.
 *
 * The game's characters are born male or female. An adolescent or adult can say (an action on
 * the Love Life card) that the sex they were assigned is not who they are; from then on this
 * module follows a trans life through what the place and year allowed:
 *
 *   Words      before the 1950s there was hardly a word ("invert", "transvestite" in Hirschfeld's
 *              sense); "transsexual" from the 1950s; "transgender" from the 1990s.
 *   Living as yourself  social transition (state.character.gender follows), a new first name, and
 *              the risks: masquerade and cross-dressing arrests (US cities to the 1970s), the
 *              Nazis' camps (1933–45), losing work before the law protected you.
 *   Medicine   Hirschfeld's Institute for Sexual Science in Berlin (1919–33), the first surgeries
 *              there (1930–31), sacked by Nazi students on 6 May 1933; Copenhagen after Christine
 *              Jorgensen (1952); Dr Burou's clinic in Casablanca (1956 to the 1980s); Johns Hopkins'
 *              Gender Identity Clinic (1966–79) and Trinidad, Colorado; Charing Cross on the NHS
 *              and its waiting lists; Thailand; Iran after Khomeini's fatwa (1987); the DSM's
 *              "transsexualism" (1980), "gender dysphoria" (2013), the WHO's ICD-11 (2019).
 *   The law    legal gender recognition by country and year (Sweden 1972 first; West Germany 1980;
 *              the UK's Gender Recognition Act 2004; Argentina's self-declaration 2012), and the
 *              reversals (Hungary 2020, Russia 2023, the UK Supreme Court 2025, the US in 2025).
 *   Protections  the UK's 1999 regulations and the Equality Act 2010; Canada's C-16 (2017);
 *              Bostock (US, 2020).
 *   Hijra      South Asia's third gender: the guru and her chelas, badhai at births and weddings;
 *              registered as a "criminal tribe" under the Criminal Tribes Act (1871, repealed in
 *              India 1949); recognised by Nepal's Supreme Court (2007), Bangladesh (2013), India's
 *              NALSA judgment (2014) and Pakistan's Transgender Persons Act (2018).
 *
 * Its own random stream. state.genderLives = { seen: {}, trans, assigned, identity, living, name,
 *   medical, legal, hijra }
 */
import { Random } from '../../core/Random.js';
import { randomName } from '../../core/State.js';
import { yearNow } from '../world/Eras.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 4513) ^ (state.character.age * 911 + 0x7a5 + salt)) >>> 0);
const ensure = (state) => (state.genderLives ??= { seen: {} });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('genderLives.'));
const once = (state, k) => { const s = ensure(state); if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };
const SOUTH_ASIA = ['IN', 'PK', 'BD', 'NP'];
const ANGLO = ['US', 'GB', 'CA', 'AU', 'NZ', 'IE'];
const WEST = [...ANGLO, 'DE', 'FR', 'NL', 'BE', 'SE', 'DK', 'NO', 'FI', 'IT', 'ES', 'PT', 'CH', 'AT'];

export const isTrans = (state) => Boolean(state.genderLives?.trans);
export const transWoman = (state) => isTrans(state) && state.genderLives.identity === 'female';

/** The word of the day. */
export function wordFor(y) {
  if (y < 1950) return null;
  if (y < 1990) return 'transsexual';
  return 'trans';
}

/**
 * Legal gender recognition: [from, until, how]. Self-declaration years in SELF_ID.
 * Approximations are marked; federal countries (US, CA, AU, MX) varied by state or province.
 */
export const LEGAL = {
  SE: [1972, 9999, 'Sweden\'s 1972 law, the world\'s first: a diagnosis, unmarried, and sterilised (until 2013)'],
  // Approximation: the West German Transsexuellengesetz (passed 1980, in force 1981); the GDR had its own decree of 1976.
  DE: [1981, 9999, 'the Transsexuellengesetz: two expert opinions and a court; surgery and sterilisation required until 2011'],
  IT: [1982, 9999, 'Law 164 of 1982: a court order, after surgery'],
  NL: [1985, 9999, 'the 1985 law: a court, after surgery and sterilisation (until 2014)'],
  TR: [1988, 9999, 'article 29 of the Civil Code (1988): after surgery, by a court'],
  IR: [1987, 9999, 'Khomeini\'s fatwa (1987): new papers after surgery, which the state helps to pay for'],
  // Approximation: amended birth certificates after surgery, state by state, from Illinois (1961) on.
  US: [1965, 9999, 'your state may amend your birth certificate after surgery (rules vary by state)'],
  // Approximation: provinces amended birth registrations after surgery from the 1970s.
  CA: [1975, 9999, 'your province will amend your birth registration after surgery'],
  // Approximation: South Australia's Sexual Reassignment Act (1988) first; other states by the 2000s.
  AU: [1988, 9999, 'your state will amend your birth certificate after surgery'],
  FR: [1992, 9999, 'the Cour de cassation (1992, after the European Court\'s B v France): a court, after surgery (until 2016)'],
  // Approximation: Singapore amended identity cards after surgery from 1973.
  SG: [1973, 9999, 'a new identity card after surgery'],
  NZ: [1995, 9999, 'a Family Court declaration, after medical treatment (self-declaration from 2023)'],
  // Approximation: Russia's registry offices changed papers after medical commissions from 1997; banned July 2023.
  RU: [1997, 2023, 'a registry office, with a medical commission\'s certificate'],
  CN: [2002, 9999, 'your household registration (hukou), after surgery'],
  FI: [2003, 9999, 'the Trans Act: a diagnosis, and sterilisation (until 2023)'],
  ZA: [2004, 9999, 'the Alteration of Sex Description and Sex Status Act (2003)'],
  JP: [2004, 9999, 'the Gender Identity Disorder Special Cases Act (2003): unmarried, no minor children, sterilised (the Supreme Court struck that out in 2023)'],
  GB: [2005, 9999, 'the Gender Recognition Act 2004: a panel, two doctors\' reports, two years lived, and (until 2014) a divorce if married'],
  KR: [2006, 9999, 'the Supreme Court\'s 2006 ruling: a family court, after surgery'],
  ES: [2007, 9999, 'Law 3/2007: a diagnosis and two years of treatment, no surgery'],
  BE: [2007, 9999, 'the 2007 law: a diagnosis, surgery and sterilisation (until 2018)'],
  // Approximation: Mexico City from 2008 by court, from 2015 at the registry; other states later.
  MX: [2008, 9999, 'Mexico City\'s registry'],
  UY: [2009, 9999, 'Law 18.620 (2009)'],
  PT: [2011, 9999, 'the 2011 law: a diagnosis, no surgery'],
  AR: [2012, 9999, 'the Gender Identity Law (2012): a form at the registry, and nothing else'],
  DK: [2014, 9999, 'a declaration and six months\' reflection'],
  NP: [2007, 9999, 'the Supreme Court\'s 2007 ruling: "other" on your citizenship papers'],
  BD: [2013, 9999, 'the 2013 cabinet decision recognising hijra as a third gender'],
  IN: [2014, 9999, 'the Supreme Court\'s NALSA judgment (2014): male, female or third gender, as you identify'],
  PK: [2009, 9999, 'the Supreme Court\'s 2009 orders: "khawaja sira" on your identity card'],
  IE: [2015, 9999, 'the Gender Recognition Act 2015: a statutory declaration'],
  MT: [2015, 9999, 'the Gender Identity Act 2015: a declaration before a notary'],
  CO: [2015, 9999, 'the 2015 decree: a notary, no medical evidence'],
  NO: [2016, 9999, 'the 2016 law: a form to the tax office\'s registry'],
  GR: [2017, 9999, 'the 2017 law: a court, no medical evidence'],
  BR: [2018, 9999, 'the Supreme Federal Court\'s 2018 ruling: the registry office, no surgery'],
  CL: [2019, 9999, 'the Gender Identity Law (in force December 2019)'],
  CH: [2022, 9999, 'a declaration at the civil registry (2022)'],
  // Approximation: Hungary allowed changes administratively before Section 33 banned them in 2020.
  HU: [2000, 2020, 'the registry, with a medical opinion'],
};
export const SELF_ID = { AR: 2012, DK: 2014, IE: 2015, MT: 2015, CO: 2015, NO: 2016, BE: 2018, PT: 2018, UY: 2018, BR: 2018, IN: 2014, PK: 2018, CL: 2019, CH: 2022, ES: 2023, FI: 2023, NZ: 2023, DE: 2024 };
/** Law against firing or refusing you for being trans. Approximations for federal countries. */
export const PROTECTED = { GB: 1999, NL: 1994, CA: 2017, US: 2020, AU: 2013, NZ: 1993, IE: 1998, ES: 2007, SE: 2009, DE: 2006, FR: 2016, ZA: 1996, AR: 2012, MT: 2015, IN: 2019, PK: 2018, NO: 2014, DK: 2014, BE: 2007, PT: 2015 };

export function legalHere(state) {
  const l = LEGAL[cc(state)];
  const y = yearNow(state);
  return l && y >= l[0] && y < l[1] ? l[2] : null;
}
export const protectedHere = (state) => yearNow(state) >= (PROTECTED[cc(state)] ?? 9999);

/** Where medical transition could be had, here or abroad: { home, abroad, cost (today's $), wait }. */
export function careHere(state) {
  const y = yearNow(state);
  const c = cc(state);
  if (c === 'DE' && y >= 1919 && y < 1933) return { home: 'Dr Hirschfeld\'s Institute for Sexual Science in the Tiergarten: hormones are crude, the first surgeries were done here in 1930–31', cost: 4000, wait: 1 };
  if (y < 1952) return null;
  let home = null; let cost = 20000; let wait = 1;
  if (c === 'US' && y >= 1966) { home = y < 1980 ? 'the Gender Identity Clinic at Johns Hopkins (1966–79), or Dr Biber in Trinidad, Colorado' : 'a private surgeon: Trinidad, Colorado, or a university hospital, if your insurance will look at it'; cost = y < 2014 ? 25000 : 15000; }
  if (c === 'GB' && y >= 1966) { home = 'the Gender Identity Clinic at Charing Cross, on the NHS'; cost = 0; wait = y < 1990 ? 2 : y < 2010 ? 3 : 5; }
  if (['NL', 'SE', 'DK', 'NO', 'FI', 'BE', 'DE', 'CA', 'AU', 'NZ', 'FR', 'ES', 'IT'].includes(c) && y >= (c === 'NL' ? 1975 : c === 'DK' ? 1952 : 1980)) { home = c === 'NL' ? 'the gender team at the VU hospital in Amsterdam' : 'a gender identity clinic at a university hospital'; cost = ['CA', 'AU', 'NZ', 'US'].includes(c) ? 12000 : 1500; wait = 2; }
  if (c === 'TH' && y >= 1975) { home = 'a Bangkok surgeon'; cost = 8000; }
  if (c === 'IR' && y >= 1987) { home = 'a Tehran hospital, with the state paying part'; cost = 3000; }
  if (c === 'JP' && y >= 1998) { home = 'Saitama Medical University, the first legal surgery in Japan (1998)'; cost = 9000; }
  if (c === 'IN' && y >= 2000) { home = 'a private hospital in Delhi or Mumbai'; cost = 5000; }
  if (c === 'BR' && y >= 2008) { home = 'the SUS, Brazil\'s public health service (from 2008), with a long queue'; cost = 0; wait = 4; }
  // Abroad: Copenhagen only briefly (Denmark closed to foreigners in 1953), then Casablanca, then Bangkok.
  const abroad = y >= 1956 && y < 1985 ? { place: 'Dr Burou\'s clinic in Casablanca', cost: 12000 } : y >= 1985 ? { place: 'a surgeon in Bangkok', cost: 10000 } : null;
  if (!home && !abroad) return null;
  // Hormones from a doctor, where any doctor would prescribe them (estrogen pills from the 1940s, testosterone from the 1930s).
  return { home, abroad, cost, wait };
}

/* ------------------------------------------------------------------ the action */

function identify(ctx) {
  const { state } = ctx;
  const s = ensure(state);
  if (s.trans) return ctx.toast('You already know.', 'info');
  if (state.character.age < 12) return ctx.toast('Later, perhaps: you\'re still a child.', 'warn');
  const y = yearNow(state);
  s.trans = true;
  s.assigned = state.character.gender === 'female' ? 'female' : 'male';
  s.identity = s.assigned === 'female' ? 'male' : 'female';
  s.knew = y;
  const word = wordFor(y);
  ctx.log(!word
    ? `You have known for a long time that you are ${s.identity === 'female' ? 'a girl' : 'a boy'}, whatever anyone says. There is no word for it that you have heard, and nobody to ask.`
    : y < 1990
      ? `You read about it in a newspaper, the word "${word}", and sat very still. It was you.`
      : `You found the words online first, then people: you are ${s.identity === 'female' ? 'a trans woman' : 'a trans man'}${state.character.age < 18 ? ' (or will be)' : ''}.`, '⚧️', 'milestone');
  return undefined;
}

/* ------------------------------------------------------------------ the year */

function newsOfTheDay(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  const trans = isTrans(state);
  if (a < 14) return false;
  // Berlin: the Institute opens, and is destroyed.
  if (c === 'DE' && y === 1919 && trans && once(state, 'institute')) { ctx.log('In Berlin, Magnus Hirschfeld has opened an Institute for Sexual Science in the Tiergarten. People like you go there, and are not laughed at.', '🏛️', 'good'); return true; }
  if (c === 'DE' && y === 1933 && (trans || rng.chance(0.25)) && once(state, 'institute1933')) {
    ctx.log('6 May: students of the Nazi league looted Hirschfeld\'s Institute for Sexual Science and carted off its library. On 10 May its books burned in the Opernplatz. Hirschfeld, abroad, watched it on a newsreel.', '🔥', 'bad');
    if (trans) ctx.stat('stress', 10);
    return true;
  }
  // Christine Jorgensen, front page, 1 December 1952.
  if (y === 1952 && (trans ? WEST.includes(c) : c === 'US' && rng.chance(0.5)) && once(state, 'jorgensen')) {
    ctx.log('"Ex-GI Becomes Blonde Beauty", the Daily News splashed on 1 December: an American who had gone to Copenhagen for hormones and surgery, and come back Christine. The most famous woman in the world for a winter.', '📰', trans ? 'milestone' : 'info');
    if (trans) ctx.stat('happiness', 6);
    return true;
  }
  if (!trans) return false;
  if (c === 'US' && y === 1966 && once(state, 'comptons')) { ctx.log('August, San Francisco: at Compton\'s Cafeteria in the Tenderloin, a trans woman threw her coffee at a policeman grabbing her arm, and the place erupted. Three years before Stonewall.', '☕', 'info'); return true; }
  if (c === 'US' && y === 1966 && once(state, 'hopkins')) { ctx.log('Johns Hopkins has announced a Gender Identity Clinic, the first at an American university hospital. Two thousand letters in the first months.', '🏥', 'good'); return true; }
  if (c === 'US' && y === 1979 && once(state, 'hopkins79')) { ctx.log('Johns Hopkins has closed its gender clinic, citing a study that surgery "conferred no objective advantage". Other hospitals followed.', '🚪', 'bad'); ctx.stat('happiness', -3); return true; }
  if (c === 'US' && y === 1980 && once(state, 'dsm3')) { ctx.log('The new DSM-III lists "transsexualism" as a mental disorder. A diagnosis opens the clinic door; it also goes in your file.', '📕', 'warn'); return true; }
  if (y === 2013 && c === 'US' && once(state, 'dsm5')) { ctx.log('DSM-5 replaces "gender identity disorder" with "gender dysphoria": the distress, not you, is the condition.', '📗', 'good'); return true; }
  if (y === 2019 && once(state, 'icd11')) { ctx.log('The World Health Assembly adopted ICD-11: "gender incongruence" moved out of the mental disorders chapter.', '📗', 'good'); return true; }
  if (c === 'GB' && y === 2010 && once(state, 'equality2010')) { ctx.log('The Equality Act 2010: "gender reassignment" is a protected characteristic, at work and in shops and services.', '⚖️', 'good'); return true; }
  if (c === 'GB' && y === 2025 && once(state, 'fws')) { ctx.log('April: the Supreme Court ruled in For Women Scotland that "sex" in the Equality Act means biological sex. Guidance on toilets and changing rooms followed within weeks.', '⚖️', 'bad'); ctx.stat('stress', 6); return true; }
  if (c === 'US' && y === 2020 && once(state, 'bostock')) { ctx.log('June: the Supreme Court decided Bostock v. Clayton County. Firing someone for being transgender is sex discrimination under Title VII.', '⚖️', 'good'); ctx.stat('happiness', 4); return true; }
  if (c === 'US' && y === 2025 && once(state, 'us2025')) { ctx.log('An executive order: the federal government recognises two sexes, fixed at birth. New passports show the sex you were assigned; the "X" marker is gone.', '🛂', 'bad'); ctx.stat('stress', 8); return true; }
  if (c === 'CA' && y === 2017 && once(state, 'c16')) { ctx.log('Bill C-16 added gender identity and expression to the Canadian Human Rights Act and the Criminal Code\'s hate provisions.', '⚖️', 'good'); return true; }
  if (c === 'HU' && y === 2020 && once(state, 'hu2020')) { ctx.log('Section 33: Hungary now records "sex at birth", unchangeable. Your papers will never match your face.', '🚫', 'bad'); ctx.stat('stress', 8); return true; }
  if (c === 'RU' && y === 2023 && once(state, 'ru2023')) { ctx.log('July: the Duma banned gender-affirming care and changes of legal gender. Clinics stopped seeing patients the next week.', '🚫', 'bad'); ctx.stat('stress', 10); return true; }
  if (c === 'JP' && y === 2023 && once(state, 'jp2023')) { ctx.log('October: the Supreme Court struck down the sterilisation requirement in the Special Cases Act as unconstitutional.', '⚖️', 'good'); return true; }
  // Recognition where you live.
  const l = LEGAL[c];
  if (l && y === l[0] && once(state, 'lawArrives')) { ctx.log(`The law now lets you change your legal sex: ${l[2]}.`, '📜', 'good'); ctx.stat('happiness', 4); return true; }
  if (SELF_ID[c] && y === SELF_ID[c] && SELF_ID[c] !== l?.[0] && once(state, 'selfId')) { ctx.log('A new law: your legal gender is a matter of your own declaration, with no doctors\' reports.', '📜', 'good'); return true; }
  return false;
}

function hijraLife(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  if (!SOUTH_ASIA.includes(c) || !transWoman(state)) return false;
  if (!s.hijra && s.hijra !== false && a >= 13 && a <= 30 && rng.chance(0.25) && !pending(state)) {
    ctx.prompt({ type: 'genderLives.hijra', icon: '🪷', title: 'The Hijra House', text: `A hijra guru in the next ${y < 1950 ? 'mohalla' : 'neighbourhood'} has seen you, and offers to take you as her chela: a house of sisters, a lineage going back to the Mughal courts, and a living from badhai, blessing newborns and newlyweds. Your family would not easily take you back.`, options: [
      { id: 'join', label: '🪷 Go to the guru', hint: 'A family, and a life outside the ordinary' },
      { id: 'stay', label: '🏠 Stay at home', hint: 'And keep it hidden, mostly' },
    ], data: {} });
    return true;
  }
  if (!s.hijra) return false;
  // The Criminal Tribes Act listed "eunuchs" for registration and surveillance (1871; repealed in India 1949).
  if (y < 1949 && rng.chance(0.08) && once(state, `cta${Math.floor(y / 8)}`)) { ctx.stat('stress', 5); ctx.log('The police came to check the register of "eunuchs" kept under the Criminal Tribes Act, and took the names of every chela in the house.', '📋', 'bad'); return true; }
  if (c === 'NP' && y === 2007 && once(state, 'np2007')) { ctx.log('December: Nepal\'s Supreme Court, in Sunil Babu Pant\'s case, ordered the government to recognise a third gender. Your guru cried.', '⚖️', 'good'); return true; }
  if (c === 'BD' && y === 2013 && once(state, 'bd2013')) { ctx.log('November: the cabinet recognised hijra as a third gender. The forms take longer to change.', '⚖️', 'good'); return true; }
  if (c === 'IN' && y === 2014 && once(state, 'nalsa')) { ctx.stat('happiness', 8); ctx.log('15 April: in NALSA v. Union of India, the Supreme Court recognised a third gender and the right to self-identify. "Recognition of transgenders as a third gender is not a social or medical issue but a human rights issue."', '⚖️', 'good'); return true; }
  if (c === 'IN' && y === 2019 && once(state, 'in2019')) { ctx.log('The Transgender Persons (Protection of Rights) Act: a certificate from the district magistrate, and complaints that it went back on NALSA.', '📜', 'warn'); return true; }
  if (c === 'PK' && y === 2018 && once(state, 'pk2018')) { ctx.log('The Transgender Persons (Protection of Rights) Act: khawaja sira may record the gender they feel. (In 2023 the Federal Shariat Court struck parts of it down.)', '📜', 'good'); return true; }
  if (rng.chance(0.12) && once(state, `badhai${Math.floor(y / 4)}`)) {
    const earned = ctx.today(rng.int(300, 1200));
    ctx.earn(earned, 'Badhai', { informal: true });
    ctx.log(rng.pick(['You went with your sisters to a house where a son was born, clapped and sang, and blessed him. The family paid, as families do, half afraid of the curse.', 'At a wedding the groom\'s father tried to send you away with too little. Your guru lifted her sari an inch, and he paid in full.', 'The police moved you off the traffic lights again. Your guru paid them, again.']), '🪷', 'info');
    return true;
  }
  return false;
}

function transLife(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  if (!s.trans || a < 15) return false;
  // Living as yourself.
  if (!s.living && s.hijra !== true && a >= 16 && rng.chance(a < 18 ? 0.15 : 0.3) && !pending(state)) {
    const names = new Set();
    while (names.size < 2) names.add(randomName(rng, s.identity).firstName);
    const risk = y < 1975 && c === 'US' ? 'The city has a masquerade ordinance: "dressing in the clothes of the opposite sex" can mean a night in the cells.'
      : c === 'DE' && y >= 1933 && y < 1945 ? 'The Gestapo has torn up the old "transvestite passes". People like you are sent to the camps.'
        : !protectedHere(state) ? 'No law stops your employer letting you go, or your landlord.' : 'The law is on your side at work, at least on paper.';
    ctx.prompt({ type: 'genderLives.live', icon: '⚧️', title: 'Living as Yourself', text: `You could live as ${s.identity === 'female' ? 'a woman' : 'a man'}: every day, in front of everyone. ${risk}`, options: [
      ...[...names].map((n) => ({ id: `live|${n}`, label: `⚧️ Live as ${n}`, hint: 'A new first name, and your life' })),
      { id: 'wait', label: '⏳ Not yet', hint: 'Ask again another year' },
    ], data: {} });
    return true;
  }
  if (!s.living) return false;
  // Medicine.
  const care = careHere(state);
  if (!s.medical && care && a >= 18 && rng.chance(0.25) && !pending(state)) {
    const homeCost = ctx.today(care.cost);
    ctx.prompt({ type: 'genderLives.medical', icon: '🩺', title: 'Medical Transition', text: `${care.home ? `Here: ${care.home}${care.wait > 1 ? `, with a wait of about ${care.wait} years` : ''}.` : 'No doctor here will do it.'}${care.abroad ? ` Abroad: ${care.abroad.place}.` : ''} Hormones, and perhaps surgery.`, options: [
      ...(care.home ? [{ id: 'home', label: `🏥 Go to the clinic${homeCost ? ` ($${homeCost.toLocaleString()})` : ' (free)'}`, hint: care.wait > 1 ? 'Join the queue' : 'Assessments first' }] : []),
      ...(care.abroad ? [{ id: 'abroad', label: `✈️ ${care.abroad.place.replace(/^a /, 'A ')} ($${ctx.today(care.abroad.cost).toLocaleString()})`, hint: 'Pay, and go' }] : []),
      { id: 'no', label: '🙅 Not now', hint: 'Living as yourself is enough for now' },
    ], data: { homeCost, abroadCost: care.abroad ? ctx.today(care.abroad.cost) : 0, wait: care.wait } });
    return true;
  }
  if (s.medical?.due && y >= s.medical.due && !s.medical.done) {
    s.medical.done = y;
    ctx.stat('happiness', 10);
    ctx.log('Your treatment came through at last. Strangers stopped looking twice.', '🩺', 'good');
    return true;
  }
  // Papers.
  const law = legalHere(state);
  if (!s.legal && law && a >= 18 && !pending(state) && rng.chance(0.35)) {
    const needsSurgery = /after surgery|sterilis/.test(law) && !(SELF_ID[c] && y >= SELF_ID[c]);
    if (needsSurgery && !s.medical?.done) return false;
    ctx.prompt({ type: 'genderLives.papers', icon: '🪪', title: 'New Papers', text: `You can change your legal sex: ${law}.`, options: [
      { id: 'apply', label: '🪪 Apply', hint: 'Birth certificate, passport, the lot' },
      { id: 'no', label: '🙅 Not now', hint: 'Live with the papers you have' },
    ], data: {} });
    return true;
  }
  // The days.
  if (rng.chance(0.07) && once(state, `days${Math.floor(y / 5)}`)) {
    if (c === 'US' && y < 1975 && rng.chance(0.4)) { ctx.stat('stress', 8); ctx.log('Picked up in a bar raid under the masquerade law: a night in the cells, a fine, and your name in the paper.', '🚓', 'bad'); return true; }
    if (state.career?.job && !protectedHere(state) && rng.chance(0.35)) { ctx.emit('career:resign', { reason: 'Let go after transitioning' }); ctx.log('Your manager said the customers were "uncomfortable". Your desk was cleared by Friday.', '📦', 'bad'); return true; }
    const good = rng.chance(0.45);
    ctx.stat('happiness', good ? 3 : -3);
    ctx.log(rng.pick(good
      ? ['An old school friend got your name right the first time, and didn\'t make a thing of it.', 'Your mother, who had cried for a year, introduced you to a neighbour by your name, and didn\'t stumble.', y >= 1995 ? 'You found a support group that meets in a church hall on Tuesdays. Biscuits, and people who understand.' : 'A woman at work said nothing at all, and brought you a coffee every morning.']
      : ['A man followed you to the bus stop shouting. Nobody else said a word.', y >= 2005 ? 'Strangers argued about people like you online all week. You stopped reading.' : 'The doctor at the casualty department called in two colleagues to look.', 'A clerk looked at your papers, then at you, and called his supervisor.']), good ? '🤝' : '😞', good ? 'good' : 'warn');
    return true;
  }
  return false;
}

export const GenderLivesModule = {
  id: 'genderLives',
  order: 31.2,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const rng = rngOf(state);
    if (newsOfTheDay(ctx, rng)) return;
    if (hijraLife(ctx, rng)) return;
    transLife(ctx, rng);
  },
  actions: { identify },
  resolvers: {
    hijra(ctx, data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      if (optionId !== 'join') { s.hijra = false; return ctx.log('You stayed at home, and kept your bangles in a tin under the bed.', '🏠', 'info'); }
      s.hijra = yearNow(state);
      s.living = s.hijra;
      state.character.gender = 'female';
      if (state.education?.enrolled) state.education.enrolled = false;
      for (const p of state.people?.list ?? []) if (['mother', 'father'].includes(p.relation)) p.relationship = Math.max(0, (p.relationship ?? 60) - 30);
      ctx.stat('happiness', 8);
      return ctx.log('Your guru gave you a new name and a sari, and the house took you in. Your father said you were dead to him; your mother came secretly, twice a year.', '🪷', 'milestone');
    },
    live(ctx, data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      if (!String(optionId).startsWith('live|')) return ctx.log('Not yet. You told yourself next year.', '⏳', 'info');
      const name = String(optionId).slice(5);
      s.living = yearNow(state);
      s.name = { from: state.character.firstName, to: name };
      state.character.firstName = name;
      state.character.gender = s.identity;
      ctx.stat('happiness', 10);
      ctx.stat('stress', 6);
      const spouse = state.people?.list?.find((p) => p.relation === 'spouse' && p.alive !== false);
      if (spouse) spouse.relationship = Math.max(0, (spouse.relationship ?? 60) - rngOf(state, 3).int(0, 30));
      return ctx.log(`From now on you are ${name}. Some people took a while; a few never did; you felt, for the first time, like yourself.`, '⚧️', 'milestone');
    },
    medical(ctx, data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      const y = yearNow(state);
      if (optionId === 'no') return ctx.log('Not now. You kept the clinic\'s number.', '🩺', 'info');
      const cost = optionId === 'abroad' ? data.abroadCost : data.homeCost;
      if (cost && !ctx.spend(cost, 'Gender-affirming treatment', { allowDebt: optionId === 'home' })) return ctx.toast('You can\'t afford it yet.', 'warn');
      if (optionId === 'abroad') {
        s.medical = { start: y, due: y, done: y, where: 'abroad' };
        ctx.stat('happiness', 12);
        return ctx.log('You flew out alone and came back two weeks later, sore, and sure.', '✈️', 'good');
      }
      const wait = Math.max(0, (data.wait ?? 1) - 1);
      s.medical = { start: y, due: y + wait, where: 'home' };
      if (!wait) { s.medical.done = y; ctx.stat('happiness', 10); }
      return ctx.log(wait ? `The psychiatrist's assessment, the "real-life test", the forms: the clinic put you on its list. About ${wait} years.` : 'The assessments, then the prescription, then the operation. It went well.', '🩺', wait ? 'warn' : 'good');
    },
    papers(ctx, data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      if (optionId !== 'apply') return ctx.log('You kept the old papers, and the moment at every counter.', '🪪', 'info');
      if (!ctx.spend(ctx.today(300), 'New identity documents', { allowDebt: true })) return undefined;
      s.legal = yearNow(state);
      ctx.stat('happiness', 6);
      return ctx.log('The new birth certificate came in a brown envelope. You read it three times.', '🪪', 'good');
    },
  },
};
