/**
 * The law of sex and reproduction, by country and year, and what it meant for a pregnancy of your own.
 *
 *   Contraception  banned or restricted by law: America's Comstock laws (1873; doctors' discretion
 *                  after United States v. One Package, 1936; married couples free from Griswold
 *                  1965, the unmarried from Eisenstadt 1972), Canada's Criminal Code (1892–1969),
 *                  France's law of 1920 (until the Neuwirth law, 1967), Belgium 1923–73, Italy's
 *                  Rocco Code (until the Constitutional Court, 1971), Franco's Spain 1941–78,
 *                  Ireland 1935–79 (then "bona fide family planning" on prescription; over-18s
 *                  without one from 1985; freely sold from 1993), Romania under Decree 770.
 *                  The method you use sets the odds of a pregnancy you didn't plan; the pill comes
 *                  when health/MedicineArrives.js says it does.
 *   Abortion       the law in force, in detail: Lord Ellenborough's Act (1803), R v Bourne (1938)
 *                  and the Abortion Act 1967 in Britain; America's quickening rule, the state bans,
 *                  the 1967–70 reforms, Roe (1973) and Dobbs (2022) state by state; the Soviet
 *                  Union's 1920 legalisation, Stalin's 1936 ban and the 1955 repeal; Romania's
 *                  Decree 770 (1966–89); the loi Veil (1975), Italy's Law 194 (1978), Ireland's
 *                  Eighth Amendment (1983) and its repeal (2018), Poland's 1993 and 2021 limits.
 *                  Where it is a crime: a doctor's certificate (for those who can pay), the boat or
 *                  train to where it is lawful, or a back room, at the risk of its day.
 *   China          the one-child policy (1980–2015): an IUD after the first birth, fines for an
 *                  out-of-plan child or a child left unregistered, dismissal from a state job, and
 *                  the 1983 sterilisation campaign.
 *   Also           the age of consent (a row on the Rights card), and the sex education you got at
 *                  school, by era.
 *
 * The StatuteBook's 'abortion' flag stays the switch a legislature in this world can throw: when a bill
 * has set it against history, that bill rules (abortionRegime).
 *
 * state.repro = { method, seen: {}, kids1980? }
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { statuteIn, statuteOverride, STATUTES, NATIONAL_HEALTH_FROM } from '../politics/StatuteBook.js';
import { pillYear } from '../health/MedicineArrives.js';
import { stateIdOf } from '../life/Regions.js';
import { partnerOf, spouseOf, childrenOf, byId } from './People.js';

const cc = (state) => state.character?.countryId ?? 'US';
const female = (state) => state.character.gender === 'female';
const slice = (state) => (state.repro ??= { method: null, seen: {} });
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 5) * 7547) ^ (state.character.age * 389 + 0x5e + salt)) >>> 0);
const once = (state, id) => { const s = slice(state); s.seen ??= {}; if (s.seen[id]) return false; s.seen[id] = yearNow(state); return true; };
const at = (spans, y) => { let hit = null; for (const s of spans) if (y >= s[0]) hit = s; return hit; };
const SOVIET = ['RU', 'UA', 'BY', 'GE', 'AM', 'AZ', 'KZ', 'UZ', 'KG', 'TJ', 'TM'];
const SOVIET_FROM_1940 = ['EE', 'LV', 'LT', 'MD'];

/* ------------------------------------------------------------------ contraception */
/** [from, 'banned' | 'restricted' | 'open', what the law says]. Before the first span: open. */
export const CONTRACEPTION_LAW = {
  US: [[1873, 'banned', 'The Comstock laws make it a crime to sell or mail contraceptives, or even information about them. Condoms are sold "for the prevention of disease only".'],
    [1936, 'restricted', 'Since United States v. One Package (1936) a doctor may prescribe contraception, but Connecticut and Massachusetts still ban it outright.'],
    [1965, 'restricted', 'Griswold v. Connecticut (1965): married couples have a right to contraception. Some states still refuse the unmarried.'],
    [1972, 'open', 'Eisenstadt v. Baird (1972): contraception is the right of the unmarried too.']],
  CA: [[1892, 'banned', 'The Criminal Code makes selling or advertising contraceptives a crime, unless it serves "the public good".'], [1969, 'open', 'Contraception is legal: the Criminal Code no longer bans it.']],
  FR: [[1920, 'banned', 'The law of 1920 bans selling contraceptives, and even speaking in favour of them.'], [1967, 'restricted', 'The Neuwirth law (1967): contraception on prescription, with a parent\'s consent under 21.'], [1974, 'open', 'Contraception is free and open to all, minors included.']],
  BE: [[1923, 'banned', 'The law of 1923 bans selling or advertising contraceptives.'], [1973, 'open', 'Contraception is legal.']],
  IT: [[1930, 'banned', 'The Rocco Code makes "propaganda for practices against procreation" a crime.'], [1971, 'open', 'The Constitutional Court (1971) has struck down the ban on contraception.']],
  ES: [[1941, 'banned', 'Franco\'s law of 1941 bans contraceptives.'], [1978, 'open', 'Contraception is legal again.']],
  DE: [[1941, 'banned', 'A police decree bans making and selling contraceptives, condoms excepted.'], [1945, 'open', 'Contraception is legal.']],
  IE: [[1935, 'banned', 'The Criminal Law Amendment Act 1935 bans importing or selling contraceptives.'],
    [1979, 'restricted', 'The Family Planning Act (1979): contraceptives on prescription, "for bona fide family planning", which most doctors read as married couples.'],
    [1985, 'restricted', 'Condoms without prescription for over-18s, from chemists and clinics (1985).'],
    [1993, 'open', 'Condoms on open sale, in vending machines too (1993).']],
  RO: [[1966, 'banned', 'Under Decree 770 contraceptives are not imported or sold.'], [1990, 'open', 'Contraception is legal.']],
};
export function contraceptionLaw(state, y = yearNow(state)) {
  const s = at(CONTRACEPTION_LAW[cc(state)] ?? [], y);
  return s ? { status: s[1], note: s[2] } : { status: 'open', note: '' };
}

/** Methods, with their typical failure in a year relative to none (Approximation: typical-use rates). */
export const METHODS = {
  none: { label: 'Nothing', icon: '🎲', factor: 1 },
  withdrawal: { label: 'Withdrawal', icon: '🙏', factor: 0.25 },
  condom: { label: 'Condoms', icon: '🛡️', factor: 0.15, from: 1870 },
  diaphragm: { label: 'A diaphragm', icon: '⭕', factor: 0.17, from: 1921, doctor: true },
  pill: { label: 'The pill', icon: '💊', factor: 0.08, doctor: true },
  iud: { label: 'An IUD', icon: '🔩', factor: 0.02, from: 1965, doctor: true, women: true },
  sterilisation: { label: 'Sterilisation', icon: '✂️', factor: 0, from: 1970, doctor: true },
};

/** Whether a method can be had here and now: { ok, illicit?, why? }. */
export function methodAvailable(state, id, y = yearNow(state)) {
  const m = METHODS[id];
  if (!m) return { ok: false };
  if (id === 'pill' && y < pillYear(state)) return { ok: false, why: 'Not on sale here yet' };
  if (m.from && y < m.from) return { ok: false, why: 'Not yet' };
  if (m.women && !female(state)) return { ok: false };
  if (id === 'none' || id === 'withdrawal') return { ok: true };
  const law = contraceptionLaw(state, y);
  if (law.status === 'banned') {
    // Under Comstock and most bans condoms went on being sold, "against disease"; elsewhere under the counter.
    if (id === 'condom') return { ok: true, illicit: cc(state) !== 'US' };
    return { ok: false, why: 'Banned by law' };
  }
  if (law.status === 'restricted' && m.doctor && !spouseOf(state)) return { ok: false, why: 'Doctors here prescribe it to married couples only' };
  return { ok: true };
}

/** What most people of your day used, if you never chose (Approximation). */
export function defaultMethod(state, y = yearNow(state)) {
  for (const id of ['pill', 'condom']) if (y >= (id === 'pill' ? pillYear(state) + 5 : 1920) && methodAvailable(state, id, y).ok && !methodAvailable(state, id, y).illicit) return id;
  return y >= 1850 ? 'withdrawal' : 'none';
}
export const methodOf = (state) => {
  const m = state.repro?.method;
  return m && (m === 'sterilisation' || methodAvailable(state, m).ok) ? m : defaultMethod(state);
};

/* ------------------------------------------------------------------ abortion */
/**
 * Regimes: 'quickening' (not a crime before the baby moves: a midwife's or a quack's remedy),
 * 'banned', 'narrow' (only to save your life or health, if doctors agree: easier with money),
 * 'grounds' (lawful when doctors certify grounds, broadly granted), 'lawful' (on request).
 * [from, regime, note]. Before the first span: banned.
 */
const B = 'banned';
export const ABORTION_REGIMES = {
  GB: [[1800, 'quickening', 'Before quickening the common law does not punish it.'], [1803, B, 'Abortion is a felony, under Lord Ellenborough\'s Act (1803) and then the Offences Against the Person Act (1861).'],
    [1938, 'narrow', 'A crime, but since R v Bourne (1938) a doctor may end a pregnancy to save a woman from becoming "a physical or mental wreck". A Harley Street letter costs money.'],
    [1968, 'grounds', 'The Abortion Act 1967: lawful if two doctors agree, on the NHS.']],
  IE: [[1800, B, 'Abortion is a crime.'], [1861, B, 'Abortion is a crime under the Offences Against the Person Act 1861.'],
    [1983, B, 'The Eighth Amendment (1983) writes the ban into the constitution.'],
    [1992, B, 'Banned, but since the X case (1992) the constitution guarantees the right to travel for one.'],
    [2014, 'narrow', 'Only when your life is at risk (Protection of Life During Pregnancy Act 2013).'],
    [2019, 'lawful', 'Lawful on request up to twelve weeks, since the 2018 referendum.']],
  FR: [[1810, B, 'Abortion is a crime under article 317 of the Code pénal.'], [1942, B, 'Under Vichy abortion is a crime against the state, tried by a special court; an abortionist is guillotined in 1943.'],
    [1945, B, 'Abortion is a crime, and prosecuted.'], [1971, B, 'A crime, still: but 343 women have signed a manifesto saying they had one.'],
    [1972, B, 'A crime, still: but the Bobigny trial (1972) let off a girl who had one, and the courts are losing their nerve.'],
    [1975, 'lawful', 'The loi Veil (1975): lawful on request in the first ten weeks (twelve from 2001); the Sécurité sociale pays from 1982.'],
    [2024, 'lawful', 'Lawful on request; since 2024 the freedom to have one is written into the constitution.']],
  IT: [[1800, B, 'Abortion is a crime.'], [1930, B, 'Under the Rocco Code abortion is a crime "against the integrity and health of the race".'],
    [1978, 'lawful', 'Law 194 (1978): lawful in the first ninety days, free in public hospitals, though many gynaecologists are conscientious objectors.']],
  DE: [[1871, B, 'Paragraph 218 makes abortion a crime.'], [1943, B, 'Paragraph 218, and worse: an abortionist who harms "the vitality of the German people" can be put to death.'],
    [1945, B, 'Paragraph 218 makes abortion a crime.'], [1976, 'grounds', 'Lawful on grounds a doctor certifies (the "indication" model); some Länder make it hard.'],
    [1995, 'lawful', 'Unpunished in the first twelve weeks, after compulsory counselling.']],
  ES: [[1800, B, 'Abortion is a crime.'], [1985, 'grounds', 'Lawful after rape, for fetal abnormality, or for a risk to your physical or mental health, which doctors read broadly.'], [2010, 'lawful', 'Lawful on request up to fourteen weeks.']],
  PT: [[1800, B, 'Abortion is a crime.'], [1984, 'narrow', 'Only after rape, for fetal abnormality or for a risk to your life or health.'], [2007, 'lawful', 'Lawful on request up to ten weeks, since the 2007 referendum.']],
  BE: [[1867, B, 'Abortion is a crime under the Penal Code (1867).'], [1990, 'lawful', 'Lawful up to twelve weeks (1990): King Baudouin stood aside for a day and a half rather than sign it.']],
  NL: [[1886, B, 'Abortion is a crime.'], [1971, 'grounds', 'A crime on paper, but the clinics are open and nobody is prosecuted.'], [1984, 'lawful', 'The 1981 law is in force: lawful, after five days\' reflection.']],
  SE: [[1800, B, 'Abortion is a crime.'], [1938, 'narrow', 'Lawful on medical, "humanitarian" or eugenic grounds, if the medical board approves.'], [1975, 'lawful', 'Lawful on request up to eighteen weeks.']],
  DK: [[1800, B, 'Abortion is a crime.'], [1939, 'narrow', 'Lawful only on medical or "ethical" grounds, if a board approves.'], [1973, 'lawful', 'Lawful on request up to twelve weeks.']],
  NO: [[1800, B, 'Abortion is a crime.'], [1964, 'grounds', 'Lawful if a board of two doctors approves.'], [1979, 'lawful', 'Lawful on request up to twelve weeks.']],
  CA: [[1869, B, 'Abortion is a crime.'], [1969, 'narrow', 'Only if a hospital\'s therapeutic abortion committee agrees your life or health is at risk; many hospitals have none.'],
    [1988, 'lawful', 'R v Morgentaler (1988) struck down the law: there is no criminal law on abortion.']],
  // Approximation: each Australian state differs; this follows Victoria's Menhennitt (1969) and New South Wales's Levine (1971) rulings.
  AU: [[1800, B, 'Abortion is a crime.'], [1971, 'grounds', 'Lawful when a doctor judges it necessary for your health, since the Menhennitt and Levine rulings.']],
  NZ: [[1800, B, 'Abortion is a crime.'], [1978, 'grounds', 'Lawful if two certifying consultants agree.'], [2020, 'lawful', 'Lawful on request up to twenty weeks.']],
  RO: [[1800, B, 'Abortion is a crime.'], [1957, 'lawful', 'Lawful on request.'],
    [1966, B, 'Decree 770 (1966): abortion is banned, except for women over 45 or with four children. Women are examined at work for pregnancies.'],
    [1990, 'lawful', 'Repealing Decree 770 was one of the new government\'s first acts: lawful on request.']],
  PL: [[1800, B, 'Abortion is a crime.'], [1932, 'narrow', 'Only after rape or for a risk to your health.'], [1956, 'lawful', 'Lawful, including for "difficult living conditions".'],
    [1993, 'narrow', 'Since 1993, only after rape, for a risk to your life or health, or for severe fetal abnormality.'],
    [2021, 'narrow', 'Since the Constitutional Tribunal\'s ruling took effect (2021), only after rape or for a risk to your life.']],
  CN: [[1800, B, 'Abortion is a crime.'], [1957, 'lawful', 'Lawful and done in state clinics.']],
  JP: [[1880, B, 'Abortion is a crime under the Penal Code.'], [1948, 'grounds', 'The Eugenic Protection Law (1948): lawful with a designated doctor, and from 1949 for economic reasons.']],
  IN: [[1860, B, 'Abortion is a crime under the Indian Penal Code (1860).'], [1972, 'grounds', 'The Medical Termination of Pregnancy Act: lawful on a doctor\'s opinion, up to twenty weeks.']],
  KR: [[1953, B, 'A crime, though private clinics do it quietly.'], [2021, 'lawful', 'The ban the Constitutional Court struck down (2019) has lapsed.']],
  BR: [[1800, B, 'Abortion is a crime.'], [1940, 'narrow', 'Only after rape or to save your life (Penal Code 1940).']],
  CL: [[1800, B, 'Abortion is a crime.'], [1931, 'narrow', 'Only "therapeutic" abortion, to save your life.'], [1989, B, 'Banned without exception, by one of the dictatorship\'s last laws.'], [2017, 'narrow', 'Lawful on three grounds: rape, a risk to your life, or a pregnancy that cannot survive.']],
  AR: [[1800, B, 'Abortion is a crime.'], [1921, 'narrow', 'Only after rape or to save your life.'], [2021, 'lawful', 'Lawful on request up to fourteen weeks.']],
  // Approximation: Mexico's states differ (Mexico City allowed it from 2007); the Supreme Court's 2021 ruling is taken as national.
  MX: [[1800, B, 'Abortion is a crime.'], [1931, 'narrow', 'Only after rape, and in some states for your health.'], [2021, 'lawful', 'The Supreme Court (2021) ruled that punishing it is unconstitutional.']],
  MT: [[1800, B, 'Abortion is a crime, without exception.'], [2023, 'narrow', 'Only when your life is in danger (2023).']],
  RU: [[1800, B, 'Abortion is a crime.'], [1920, 'lawful', 'Lawful and free in Soviet hospitals (1920): the first country in the world to allow it.'],
    [1936, B, 'Stalin\'s decree of 1936 has banned it again, to raise the birth rate.'],
    [1955, 'lawful', 'Lawful again since 1955; with little else on sale, most women have several in their lives.']],
};
// The rest of the Soviet Union shares Moscow's law (the Baltic states and Moldova from 1940).
for (const c of [...SOVIET, ...SOVIET_FROM_1940]) if (c !== 'RU') ABORTION_REGIMES[c] = ABORTION_REGIMES.RU.map((s) => (SOVIET_FROM_1940.includes(c) && s[0] < 1940 ? [s[0], B, 'Abortion is a crime.'] : s));

/** America: the quickening rule, the state bans, the reforms of 1967–70, Roe, and Dobbs state by state. */
const US_REFORM_1967 = { CO: 1967, CA: 1967, NC: 1967, GA: 1968, MD: 1968, AR: 1969, DE: 1969, KS: 1969, NM: 1969, OR: 1969, SC: 1970, VA: 1970, FL: 1972 };
const US_REPEAL_1970 = ['NY', 'HI', 'AK', 'WA'];
/** After Dobbs: near-total bans [from] and six-week bans [from]. Approximation: litigation moved some of these year by year (Missouri's 2024 amendment is still in the courts). */
const US_BAN_2022 = { AL: 2022, AR: 2022, ID: 2022, KY: 2022, LA: 2022, MS: 2022, MO: 2022, OK: 2022, SD: 2022, TN: 2022, TX: 2022, WV: 2022, IN: 2023, ND: 2023 };
const US_SIX_WEEKS = { GA: 2022, SC: 2023, FL: 2024, IA: 2024 };
function usRegime(state, y) {
  const st = stateIdOf(state);
  if (y < 1860) return ['quickening', 'Before quickening it is no crime: midwives, herbalists and the "female pills" advertised in the papers. The states are beginning to ban it.'];
  if (y < 1900) return [B, 'Every state has made abortion a crime.'];
  if (y < 1967) return ['narrow', 'A crime, except to save your life: a hospital board may agree, for women with the right doctor.'];
  if (y < 1973) {
    if (US_REPEAL_1970.includes(st) && y >= 1970) return ['lawful', st === 'NY' ? 'New York has repealed its ban (1970): lawful on request, for anyone who can get here.' : 'Your state has repealed its ban (1970): lawful on request.'];
    if (US_REFORM_1967[st] && y >= US_REFORM_1967[st]) return ['grounds', 'Your state\'s reform law: lawful if a hospital committee agrees there is a risk to your health, or after rape or incest.'];
    return ['narrow', 'A crime, except to save your life.'];
  }
  if (y < 2022) return ['lawful', 'Roe v. Wade (1973): lawful on request in the first trimester, in every state.'];
  if (US_BAN_2022[st] && y >= US_BAN_2022[st]) return [B, 'Since Dobbs v. Jackson (2022) the states decide, and yours has banned it, with narrow exceptions.'];
  if (US_SIX_WEEKS[st] && y >= US_SIX_WEEKS[st]) return ['narrow', 'Since Dobbs (2022), your state bans it after about six weeks, before many women know they are pregnant.'];
  return ['lawful', 'Since Dobbs v. Jackson (2022) the states decide; yours allows it.'];
}

/** The abortion law here and now: { regime, note }. */
export function abortionRegime(state, y = yearNow(state)) {
  const c = cc(state);
  // A bill passed in this world against history's law rules.
  const o = statuteOverride(state, 'abortion', c);
  const hist = STATUTES.abortion.history(c, y);
  if (o !== undefined && o !== null && Boolean(o) !== hist) return o ? { regime: 'lawful', note: 'A law passed in your lifetime made it lawful.' } : { regime: B, note: 'A law passed in your lifetime made it a crime.' };
  if (c === 'US') { const [regime, note] = usRegime(state, y); return { regime, note }; }
  const spans = ABORTION_REGIMES[c];
  if (!spans) return statuteIn(state, 'abortion', c, y) ? { regime: 'lawful', note: 'Lawful, by a doctor.' } : { regime: B, note: 'Abortion is a crime.' };
  const s = at(spans, y);
  if (!s) return { regime: B, note: 'Abortion is a crime.' };
  // Decree 770's exceptions: over 45 (40 in 1972–85), or with four children (five from 1985).
  if (c === 'RO' && s[1] === B && y < 1990 && female(state)) {
    const kids = childrenOf(state).filter((k) => !k.adopted).length;
    if (state.character.age >= (y >= 1972 && y < 1985 ? 40 : 45) || kids >= (y >= 1985 ? 5 : 4)) return { regime: 'grounds', note: 'Decree 770 allows it for you: your age or your children exempt you.' };
  }
  return { regime: s[1], note: s[2] };
}
export const abortionLawful = (state) => ['lawful', 'grounds'].includes(abortionRegime(state).regime);

/** Where women went when it was a crime at home: { where, cost } (today's dollars) | null. */
export function travelFor(state, y = yearNow(state)) {
  const c = cc(state);
  const T = {
    IE: y >= 1968 && y < 2019 ? ['England', 1500] : null,
    FR: y >= 1968 && y < 1975 ? ['England or the Netherlands', 2000] : null,
    IT: y >= 1968 && y < 1978 ? ['London or Switzerland', 2000] : null,
    ES: y >= 1968 && y < 1985 ? ['London', 2000] : null,
    PT: y >= 1985 && y < 2007 ? ['a clinic over the Spanish border', 1000] : null,
    BE: y >= 1971 && y < 1990 ? ['the Netherlands', 800] : null,
    DE: y >= 1971 && y < 1976 ? ['the Netherlands', 800] : null,
    PL: y >= 1993 ? ['Germany, the Czech Republic or Slovakia', 1200] : null,
    MT: y >= 1968 ? ['Britain', 1800] : null,
    CA: y >= 1973 && y < 1988 ? ['a clinic across the American border', 1000] : null,
    US: y >= 2022 ? ['a state where it is legal', 1500] : y >= 1970 && y < 1973 ? ['New York', 1500] : y >= 1968 && y < 1970 ? ['London', 3500] : null,
  };
  const t = T[c];
  return t ? { where: t[0], cost: t[1] } : null;
}

/** The odds in a back room, by era: { death, harm, caught } (Approximation, after maternal-mortality studies). */
export function backstreetRisk(state, y = yearNow(state)) {
  // Before sulfa drugs and penicillin sepsis killed; misoprostol (from the 1990s) made a self-managed abortion far safer.
  let death = y < 1937 ? 0.04 : y < 1946 ? 0.02 : y < 1990 ? 0.01 : 0.003;
  let harm = y < 1946 ? 0.25 : y < 1990 ? 0.15 : 0.05;
  let caught = 0.02;
  // Romania under Decree 770: some ten thousand women died; hospitals reported the women they treated.
  if (cc(state) === 'RO' && y >= 1966 && y < 1990) { death *= 2; harm *= 1.4; caught = 0.15; }
  return { death, harm, caught };
}

/** The choices for ending a pregnancy here and now, as prompt options (ids start with 'end'). */
export function endOptions(state, { tried = [] } = {}) {
  const { regime } = abortionRegime(state);
  const out = [];
  if (regime === 'lawful' || regime === 'grounds') {
    out.push({ id: 'endLawful', label: '🏥 End the pregnancy', hint: lawfulCost(state) ? 'Lawful; a clinic fee' : 'Lawful, and free here' });
    return out;
  }
  if (regime === 'quickening') return [{ id: 'endBackstreet', label: '🌿 See a midwife before quickening', hint: 'Not a crime yet; risky, as all surgery is' }];
  if (regime === 'narrow' && !tried.includes('endDoctors')) out.push({ id: 'endDoctors', label: '🩺 Ask doctors to certify it', hint: 'Lawful only on medical grounds: easier with money' });
  const t = travelFor(state);
  if (t) out.push({ id: 'endTravel', label: `🚢 Travel to ${t.where}`, hint: `About $${t.cost.toLocaleString()}, travel included` });
  out.push({ id: 'endBackstreet', label: '🚪 A back-street abortion', hint: 'Dangerous', illegal: 'an illegal abortion' });
  return out;
}
function lawfulCost(state) {
  const c = cc(state);
  if (c === 'US') return 600;
  return yearNow(state) >= (NATIONAL_HEALTH_FROM[c] ?? 9999) ? 0 : 400;
}

/** Resolve an 'end…' choice. Returns the log line written. */
export function endPregnancy(ctx, optionId, data = {}) {
  const { state } = ctx;
  const rng = rngOf(state, 11);
  const y = yearNow(state);
  if (optionId === 'endLawful') {
    const cost = lawfulCost(state);
    if (cost) ctx.spend(ctx.today(cost), 'Clinic fee', { allowDebt: true });
    ctx.stat('stress', 3);
    const extra = cc(state) === 'IT' && rng.chance(0.4) ? ' The first two hospitals\' gynaecologists were all objectors; the third took you.' : abortionRegime(state).regime === 'grounds' ? ' Two doctors signed the form.' : '';
    return ctx.log(`You ended the pregnancy, lawfully, at a clinic.${extra} It was your choice to make.`, '🏥');
  }
  if (optionId === 'endDoctors') {
    ctx.spend(ctx.today(800), 'A private consultant\'s opinion', { allowDebt: true });
    const odds = { upper: 0.55, middle: 0.25, low: 0.1 }[state.people?.wealth] ?? 0.2;
    if (rng.chance(odds + (state.finances.cash > ctx.today(30000) ? 0.15 : 0))) {
      ctx.stat('stress', 4);
      return ctx.log('A consultant agreed that going on would endanger your health, and signed. It was done in a private nursing home, discreetly and lawfully.', '🩺');
    }
    ctx.log('The doctors would not certify it.', '🩺', 'warn');
    ctx.prompt(pregnancyPrompt(state, { otherParentId: data.otherParentId ?? data.personId ?? null, tried: [...(data.tried ?? []), 'endDoctors'] }, 'The doctors said no. What now?'));
    return undefined;
  }
  if (optionId === 'endTravel') {
    const t = travelFor(state);
    ctx.spend(ctx.today(t?.cost ?? 1500), `Travel to ${t?.where ?? 'a clinic abroad'}`, { allowDebt: true });
    ctx.stat('stress', 8);
    const word = cc(state) === 'IE' ? 'You took the boat to England, gave a false address at the clinic, and were home by Monday. You told no one.' : `You went to ${t?.where ?? 'a clinic abroad'}, where it is lawful, and came home and told no one.`;
    return ctx.log(word, '🚢', 'warn');
  }
  // A back room, or before quickening a midwife's remedy.
  const r = backstreetRisk(state, y);
  ctx.spend(ctx.today(300), abortionRegime(state).regime === 'quickening' ? 'A midwife\'s fee' : 'An illegal abortion', { allowDebt: true });
  if (rng.chance(r.death)) return void ctx.die('Septic abortion');
  if (rng.chance(r.harm)) {
    ctx.stat('health', -25);
    ctx.stat('happiness', -10);
    if (rng.chance(0.2)) (state.health ??= {}).sterilised = true;
    ctx.log(`An infection followed; you nearly died.${state.health?.sterilised ? ' The doctors saved your life, and told you there would be no children now.' : ''}`, '🚪', 'bad');
  } else ctx.stat('stress', 8);
  if (abortionRegime(state).regime !== 'quickening' && rng.chance(r.caught)) {
    ctx.stat('stress', 12);
    ctx.spend(ctx.today(1500), 'A fine', { allowDebt: true });
    return ctx.log(cc(state) === 'RO' ? 'The hospital reported you. A prosecutor questioned you until you named the woman who did it; you got a suspended sentence and a fine.' : 'The police found the abortionist, and you with her names. You were fined; she went to prison.', '⚖️', 'bad');
  }
  return ctx.log('You ended the pregnancy in secret. You told no one, for years.', '🚪', 'warn');
}

/* ------------------------------------------------------------------ the one-child policy */
const oneChild = (state, y = yearNow(state)) => cc(state) === 'CN' && y >= 1980 && y < 2016;
/** Children allowed under China's birth-planning policy this year (Approximation: the urban rule; rural second children after a girl from 1984 not modelled). */
export const birthQuota = (state, y = yearNow(state)) => (cc(state) !== 'CN' || y < 1980 ? Infinity : y < 2016 ? 1 : y < 2021 ? 2 : 3);
/** Births (twins count once), not children: the policy counted births. */
const ownBorn = (state) => new Set(childrenOf(state).filter((k) => !k.adopted).map((k) => k.ageOffset)).size;

/* ------------------------------------------------------------------ the prompt */
function pregnancyPrompt(state, data = {}, lead = null) {
  const kids = ownBorn(state);
  const outOfPlan = kids >= birthQuota(state);
  const married = Boolean(spouseOf(state));
  const y = yearNow(state);
  const text = lead ?? (outOfPlan
    ? 'You\'re pregnant again. Under the birth-planning policy you have no permit for a second child: the street committee will know soon, and the family planning cadres will come.'
    : `You're pregnant${married ? '' : ', and not married'}.${!married && y < 1970 ? ' In these years that means a hurried wedding, a mother-and-baby home, or worse.' : ''} It's your decision.`);
  const opts = [{ id: 'keep', label: '👶 Have the baby', hint: outOfPlan ? 'An out-of-plan birth: a heavy fine, and the cadres may not allow it' : undefined },
    ...endOptions(state, { tried: data.tried }),
    { id: 'adoption', label: '🏡 Carry it and place the baby for adoption' }];
  return { type: 'repro.pregnancy', icon: '🤰', title: outOfPlan ? 'An Out-of-Plan Pregnancy' : 'An Unplanned Pregnancy', text, options: opts.map((o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined))), data: { ...data, outOfPlan } };
}

/** The year's chance of a pregnancy you didn't plan, with a partner (Approximation: tempered for play). */
export function unplannedOdds(state) {
  const age = state.character.age;
  if (!female(state) || age < 16 || age > 44 || state.health?.sterilised) return 0;
  const p = partnerOf(state);
  if (!p || p.gender === 'female') return 0;
  const base = age < 35 ? 0.25 : age < 40 ? 0.15 : 0.06;
  return base * METHODS[methodOf(state)].factor;
}

/** Sex education at school, by country and era: one memory at 13. */
export function sexEducation(state, y = yearNow(state)) {
  const c = cc(state);
  if (c === 'SE' && y >= 1956) return 'Sex education is compulsory in Swedish schools (since 1955, the first country to make it so): a frank, unembarrassed lesson.';
  if (c === 'US') {
    if (y < 1945) return 'Nobody at school told you anything. What you know, you pieced together from older children and the farm.';
    if (y < 1965) return 'The girls were shown a film about menstruation; the boys were sent outside. That was it.';
    if (y < 1981) return 'A hygiene class: diagrams, a nervous gym teacher, and nothing about contraception.';
    if (y < 2010) return 'Abstinence-only education, federally funded since 1981 (and widened in 1996): sex belongs in marriage, condoms fail. Some of your classmates were pregnant by graduation.';
    return 'Sex education depends on your state: yours covered the basics, and the internet covered the rest.';
  }
  if (c === 'GB') {
    if (y < 1945) return 'Nobody at school told you anything; your mother handed you a booklet and left the room.';
    if (y < 1970) return 'A biology lesson on the reproduction of the rabbit. You were left to work out the rest.';
    if (y < 1988) return 'A schools television programme, a giggling class, and a leaflet about the family planning clinic.';
    if (y < 2000) return 'Sex education, carefully: Section 28 (1988) forbids schools to "promote homosexuality", and teachers aren\'t sure what that covers.';
    if (y < 2020) return 'Sex and relationship education: condoms on a banana, and a talk about consent.';
    return 'Relationships and sex education is compulsory (2020): consent, the law, and the internet.';
  }
  if (c === 'IE') return y < 1997 ? 'The nuns said nothing at all, and you didn\'t ask.' : 'Relationships and sexuality education (from 1997), taught around the Catholic ethos of the school.';
  if (c === 'FR') return y < 1973 ? 'Nobody at school told you anything.' : 'Information sexuelle at school, since the Fontanet circular (1973): biology, then contraception.';
  if (c === 'NL' && y >= 1970) return 'Frank sex education at school, contraception included: the Netherlands will have some of the lowest teenage birth rates in the world.';
  if (c === 'CN' && y >= 1980) return 'A lesson on the birth-planning policy, and almost nothing else.';
  return y < 1970 ? 'Nobody at school told you anything.' : 'A biology lesson, and some embarrassed questions afterwards.';
}

/* ------------------------------------------------------------------ age of consent */
/** [from, age]. Approximation for America: the states differ; the usual age of the day. */
export const AGE_OF_CONSENT = {
  GB: [[1800, 12], [1875, 13], [1885, 16]], IE: [[1800, 12], [1875, 13], [1885, 16], [1935, 17]],
  US: [[1800, 10], [1890, 14], [1920, 16]], CA: [[1800, 12], [1890, 14], [2008, 16]],
  FR: [[1832, 11], [1863, 13], [1945, 15]], DE: [[1871, 14]], IT: [[1889, 12], [1930, 14]],
  ES: [[1848, 12], [1999, 13], [2015, 16]], JP: [[1907, 13], [2023, 16]], NL: [[1886, 12], [1911, 16]],
  NZ: [[1800, 12], [1888, 14], [1894, 15], [1896, 16]], AU: [[1800, 12], [1910, 16]],
};
export function ageOfConsent(state, y = yearNow(state)) {
  const spans = AGE_OF_CONSENT[cc(state)] ?? [];
  const s = at(spans, y);
  if (!s) return null;
  const prev = spans[spans.indexOf(s) - 1];
  return { age: s[1], since: s[0], was: prev?.[1] ?? null, varies: cc(state) === 'US' };
}

/* ------------------------------------------------------------------ the rights card */
/** Rows for legal/Rights.js: abortion, contraception (only where the law is in the way), the age of consent. */
export function reproductionRows(state, { her = female(state) } = {}) {
  const rows = [];
  const hist = Boolean(state.era) && yearNow(state) < PRESENT;
  if (her) {
    const a = abortionRegime(state);
    rows.push({ icon: '🏥', label: 'Abortion', text: a.note, bad: !['lawful', 'grounds'].includes(a.regime) });
    const law = contraceptionLaw(state);
    if (hist && law.status !== 'open') rows.push({ icon: '💊', label: 'Contraception', text: law.note, bad: true });
  }
  const aoc = ageOfConsent(state);
  if (aoc && hist) rows.push({ icon: '🔞', label: 'Age of consent', text: `${aoc.age}${aoc.varies ? ' in most states' : ''}${aoc.was != null ? ` (raised from ${aoc.was} in ${aoc.since})` : ''}.` });
  return rows;
}

/* ------------------------------------------------------------------ the module */
function chinaBirth(ctx, person) {
  const { state } = ctx;
  const y = yearNow(state);
  if (!oneChild(state, y)) return;
  const kids = ownBorn(state);
  if (kids <= 1) {
    if (y >= 1982 && once(state, 'iud')) ctx.log(female(state) ? 'Three months after the birth the family planning office fitted you with an IUD, as the policy requires of every mother of one.' : 'Your wife was fitted with an IUD after the birth, as the policy requires of every mother of one.', '🔩', 'info');
    return;
  }
  if (state.repro?.finedFor === person.id || state.yearly['repro.outOfPlan']) return;
  state.yearly['repro.outOfPlan'] = 1;
  ctx.prompt({
    type: 'repro.outOfPlan', icon: '📋', title: 'An Out-of-Plan Child',
    text: `${person.firstName} was born without a birth permit. The neighbourhood committee has reported it: the fine is several years' income${state.career?.job && state.career.job.sector !== 'private' ? ', and state employers dismiss parents of out-of-plan children' : ''}.`,
    options: [{ id: 'pay', label: '💴 Pay the fine and register the child' }, { id: 'hide', label: '🙈 Leave the child unregistered', hint: 'No hukou: no school, no clinic, no papers', tone: 'danger' }],
    data: { personId: person.id },
  });
}

export const ReproductiveLawModule = {
  id: 'repro',
  order: 41.6,
  init(state) { if (state.character) slice(state); },
  setup(engine) {
    engine.bus.on('people:born', ({ ctx, person, adopted }) => { if (!adopted && person?.relation === 'child' && ctx?.state?.character?.alive) chinaBirth(ctx, person); });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || state.legal?.incarceration) return;
    const y = yearNow(state);
    const age = state.character.age;
    const rng = rngOf(state);
    if (age === 13 && once(state, 'sexEd')) ctx.log(sexEducation(state, y), '📚', 'info');
    // The 1983 campaign: one of every couple with two children is to be sterilised.
    if (female(state) && cc(state) === 'CN' && y >= 1983 && y < 1990 && ownBorn(state) >= 2 && !state.health?.sterilised && once(state, 'sterilCampaign')) {
      ctx.prompt({ type: 'repro.sterilise', icon: '✂️', title: 'The Family Planning Office', text: `The ${y === 1983 ? '1983 campaign' : 'policy'} says one of every couple with two children must be sterilised. The cadres have come to the door with a list.`,
        options: [{ id: 'you', label: '✂️ Go to the clinic yourself' }, ...(spouseOf(state) ? [{ id: 'husband', label: '🙋 Your husband has a vasectomy' }] : []), { id: 'refuse', label: '🙅 Refuse', hint: 'Fines, and pressure at work', tone: 'danger' }] });
      return;
    }
    if (state.people?.expecting || state.prompts.some((p) => p.type?.startsWith('repro.') || p.type === 'bonds.pregnancy')) return;
    if (rng.chance(unplannedOdds(state))) ctx.prompt(pregnancyPrompt(state, { otherParentId: partnerOf(state)?.id ?? null }));
  },
  actions: {
    /** Choose how you avoid a pregnancy: a prompt of what the law and the shops allow here. */
    contraception(ctx) {
      const { state } = ctx;
      if (state.character.age < 16) return ctx.toast('16+', 'warn');
      if (state.health?.sterilised) return ctx.toast('You can\'t have children now', 'info');
      const law = contraceptionLaw(state);
      const options = Object.entries(METHODS).map(([id, m]) => ({ id, m, a: methodAvailable(state, id) })).filter((x) => x.a.ok || x.a.why === 'Banned by law' || x.a.why?.startsWith('Doctors'))
        .filter((x) => x.id !== 'sterilisation' || state.character.age >= 21)
        .map(({ id, m, a }) => ({ id, label: `${m.icon} ${m.label}`, ...(a.ok ? (a.illicit ? { hint: 'Under the counter', illegal: 'buying contraceptives' } : {}) : { hint: a.why, tone: 'muted' }) }));
      ctx.prompt({ type: 'repro.method', icon: '💊', title: 'Birth Control', text: `${law.note || 'What the chemist and the doctor have to offer.'} Now: ${METHODS[methodOf(state)].label.toLowerCase()}.`, options });
      return undefined;
    },
  },
  resolvers: {
    method(ctx, _data, optionId) {
      const { state } = ctx;
      const a = methodAvailable(state, optionId);
      if (!a.ok) return ctx.log(`${a.why ?? 'Not to be had here'}: ${METHODS[optionId]?.label.toLowerCase() ?? 'that'} will have to wait.`, '🚫', 'warn');
      if (optionId === 'sterilisation') {
        ctx.spend(ctx.today(cc(state) === 'US' ? 1500 : 0), 'Sterilisation', { allowDebt: true });
        (state.health ??= {}).sterilised = true;
        return ctx.log(female(state) ? 'You had your tubes tied. No more children.' : 'You had a vasectomy. No more children.', '✂️', 'info');
      }
      slice(state).method = optionId;
      if (optionId === 'iud' && cc(state) === 'US' && yearNow(state) >= 1971 && yearNow(state) <= 1974) ctx.log('The doctor fitted a Dalkon Shield, the new IUD everyone is talking about. (It will be pulled from the market in 1974, after infections and deaths.)', '🔩', 'warn');
      return ctx.log(`From now on: ${METHODS[optionId].label.toLowerCase()}.`, METHODS[optionId].icon);
    },
    pregnancy(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId?.startsWith('end')) return endPregnancy(ctx, optionId, data);
      const p = data.otherParentId ? byId(state, data.otherParentId) : null;
      if (optionId === 'adoption') {
        ctx.stat('happiness', -6);
        const homes = !spouseOf(state) && yearNow(state) >= 1945 && yearNow(state) < 1976 && ['US', 'GB', 'IE', 'AU', 'CA', 'NZ'].includes(cc(state));
        return ctx.log(homes ? `You were sent to a mother-and-baby home${cc(state) === 'IE' ? ' run by nuns' : ''} for the last months, and signed the papers they gave you. You never forgot the date.` : 'You carried the pregnancy and placed the baby with an adoptive family.', '🏡');
      }
      // China, out of plan: the cadres may not let it come to term.
      if (data.outOfPlan && oneChild(state) && rngOf(state, 3).chance(yearNow(state) < 1996 ? 0.25 : 0.08)) {
        ctx.stat('happiness', -20);
        ctx.stat('stress', 15);
        return ctx.log('In the seventh month the family planning cadres took you to the county hospital. You came home without the baby.', '🏥', 'bad');
      }
      state.people.expecting = { since: state.character.age, ...(p ? { otherParentId: p.id } : {}) };
      ctx.stat('happiness', 4);
      return ctx.log('You\'re keeping the baby. 🤰', '🤰', 'milestone');
    },
    outOfPlan(ctx, data, optionId) {
      const { state } = ctx;
      const child = byId(state, data.personId);
      slice(state).finedFor = data.personId;
      if (optionId === 'hide') {
        if (child) child.unregistered = true;
        ctx.stat('stress', 10);
        return ctx.log(`${child?.firstName ?? 'The child'} has no hukou: no papers, no place at school without a bribe. One of the "black children".`, '🙈', 'warn');
      }
      const income = Math.max(ctx.today(6000), (state.career?.job?.salary ?? 0) * 3);
      ctx.spend(Math.round(income), 'Out-of-plan birth fine', { allowDebt: true });
      if (state.career?.job && state.career.job.sector !== 'private') ctx.emit('career:resign', { reason: 'Dismissed for an out-of-plan birth', fired: true });
      return ctx.log(`You paid the fine and registered ${child?.firstName ?? 'the child'}.`, '💴', 'warn');
    },
    sterilise(ctx, _data, optionId) {
      const { state } = ctx;
      if (optionId === 'refuse') {
        ctx.spend(ctx.today(2000), 'Family planning fine', { allowDebt: true });
        ctx.stat('stress', 12);
        return ctx.log('You refused. The fine came, and the pressure at your work unit did not stop.', '🙅', 'warn');
      }
      (state.health ??= {}).sterilised = true;
      ctx.stat('happiness', -6);
      return ctx.log(optionId === 'husband' ? 'Your husband went to the clinic and came home with a certificate and a bag of sugar.' : 'You were sterilised at the commune clinic, one of millions that year.', '✂️', 'warn');
    },
  },
};
