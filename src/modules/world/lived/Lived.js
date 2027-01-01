/**
 * Lived systems for Egypt, Iran, Turkey, Indonesia, Bangladesh, Saudi Arabia, Morocco, Algeria and
 * Iraq, 1850 to today. Mostly lines, no prompts (the five-decisions-a-year rule):
 *
 *   The year's line   one dated, once-a-life line a year at most (LivedLines.js).
 *   Ramadan           what the month did to work and school, by country and era: Egypt's short
 *                     office day and iftar cannon, Iran's daytime closures after 1979, Indonesia's
 *                     month-long school holiday (ended under minister Daoed Joesoef, 1978–79) and
 *                     the THR holiday bonus (a month's pay, required from 1994), Bangladesh's iftar
 *                     bazaars, Turkey's sahur drummer, Saudi Arabia's six-hour day.
 *   Marriage          who wrote and registered the contract, and which court would hear the family's
 *                     case: Egypt's sharia courts (merged into the national courts, 1956) and family
 *                     courts (2004); Turkey's Civil Code (1926); Iran's 1931 registry and the Family
 *                     Protection Law (1967–79); Indonesia's priesterraad (1882), KUA and the 1974
 *                     Marriage Law; Bangladesh's kazi and the 1961 Ordinance; Morocco's Moudawana
 *                     (1958, 2004); Algeria's Family Code (1984); Iraq's Personal Status Law (1959).
 *   Kin abroad        KinAbroad.js: the Gulf, Germany, France.
 *   The Hajj          Pilgrimage.js: the road by era, the quotas and lists (from 1988).
 *   Everyday texture  texture/*.js: one or two lines most years from rotating pools (work, the
 *                     market, home, the street, faith, school, the news, food and seasons), gated by
 *                     country, decade, age, sex, faith and class, none twice in a life; and the
 *                     year's headline at home.
 *
 * state.livedDays = { seen: { [id]: year }, spouses: [ids], hajj, kin, thr }
 */
import { Random } from '../../../core/Random.js';
import { yearNow } from '../Eras.js';
import { eidMonth } from '../../community/Holidays.js';
import { LIVED_LINES } from './LivedLines.js';
import { kinTick } from './KinAbroad.js';
import { isMuslim, hajjDraw, registerHajj } from './Pilgrimage.js';
import { TEXTURE, NEWS } from './texture/index.js';

const cc = (state) => state.character.countryId ?? 'US';
// A present-day life has no alternate history: what happened, happened.
const hap = (s, id) => !s.era || Boolean(s.era.events?.[id]);
const rngOf = (state, salt = 0) => new Random(((state.world?.seed ?? 3) * 69621 + state.character.age * 1103 + 0x11fe + salt) >>> 0);
const ensure = (state) => (state.livedDays ??= { seen: {} });
export const LIVED_COUNTRIES = ['EG', 'IR', 'TR', 'ID', 'BD', 'SA', 'MA', 'DZ', 'IQ'];

/** Ramadan this year, as work and school felt it (null: nothing to say). */
export function ramadanNote(state) {
  const c = cc(state);
  const y = yearNow(state);
  const m = eidMonth(y);
  const at = `ending in ${m}`;
  const age = state.character.age;
  if (c === 'EG') return `Ramadan (${at}): ${y >= 1950 ? 'the government office day is cut to a few hours, ' : ''}the iftar cannon at sunset, lanterns (fawanis) for the children, and before dawn the misaharati beating his drum and calling the households by name${y >= 1980 ? '. After iftar the whole country watches the Ramadan serials' : ''}.`;
  if (c === 'IR') {
    if (hap(state, 'iranRevolution') && y >= 1979) return `Ramadan (${at}): restaurants shut by day, and eating in public before sunset can mean a fine or the lash. Offices open late and close early, and the state television shows the prayers.`;
    return `Ramadan (${at}): the bazaar slows, the mosques fill for the Nights of Qadr${y >= 1950 ? ', and in north Tehran the cafés stay open as ever' : ''}.`;
  }
  if (c === 'ID') {
    if (age <= 17 && y < 1979) return `Ramadan (${at}): no school for the whole month, by custom; the children recite the Qur'an at the langgar and patrol with bamboo drums (kentongan) to wake the street for sahur.`;
    if (age <= 17) return `Ramadan (${at}): school runs through the fast now, since minister Daoed Joesoef ended the month-long holiday; there is a "pesantren kilat", a lightning course in religion, instead.`;
    return `Ramadan (${at}): ngabuburit, killing time before the evening meal, at the roadside stalls of kolak and takjil, and the kentongan patrols for sahur.`;
  }
  if (c === 'BD') return `Ramadan (${at}): ${y >= 1972 ? 'offices close early, ' : ''}the iftar stalls of Chawkbazar in Old Dhaka fill the lanes with beguni and jilapi, and before dawn young men go round calling the neighbours to sehri.`;
  if (c === 'TR') return `Ramadan (${at}): the davulcu beats his drum through the streets for sahur and comes round for his tip at the bayram; there is a queue at the bakery for Ramadan pide before iftar${hap(state, 'ottomanEnd') && y >= 1924 ? '. Work keeps its usual hours' : ''}.`;
  if (c === 'SA') return `Ramadan (${at}): ${y >= 1970 ? 'the working day is cut to six hours, ' : ''}the shops open until near dawn, and the town lives at night.`;
  if (c === 'MA') return `Ramadan (${at}): harira at sunset, the nafar's horn before dawn, and every café shut until the call to prayer.`;
  if (c === 'DZ') return `Ramadan (${at}): chorba at sunset, qalb el louz from the pastry shop, and the street full after iftar.`;
  if (c === 'IQ') return `Ramadan (${at}): the musaharati's drum before dawn, and after iftar the men play mheibes, the ring game, in the cafés.`;
  return null;
}

/** Who married you, under which law (null: nothing to say). */
export function marriageNote(state) {
  const c = cc(state);
  const y = yearNow(state);
  const muslim = isMuslim(state);
  if (c === 'TR') {
    if (hap(state, 'ottomanEnd') && y >= 1926) return 'You married before the registrar at the municipality, as the Civil Code of 1926 requires; most families still have the imam\'s nikah at home as well, which the law does not count.';
    return muslim ? `The imam read the nikah, and the kadı's court registered it${y >= 1917 ? ' under the Ottoman Law of Family Rights of 1917' : ''}.` : null;
  }
  if (!muslim) return null;
  if (c === 'EG') {
    if (y < 1956) return `The ma'dhun wrote your marriage contract, and any dispute in it would go to the sharia court${y >= 1929 ? ', under the personal status laws of 1920 and 1929' : ''}.`;
    return `The ma'dhun wrote the contract at the bride's family's house. Since 1956 family cases go to the national courts, not the sharia courts${y >= 2004 ? '; since 2004, to the new family courts' : ''}.`;
  }
  if (c === 'IR') {
    if (y < 1931) return 'A mulla wrote your marriage contract, and the mahr was set before witnesses.';
    if (hap(state, 'iranRevolution') && y >= 1979) return 'The marriage was registered at a notary\'s marriage office; the mahr was set in Bahar Azadi gold coins, as the custom is now. The Shah\'s Family Protection Law is gone, and the clergy\'s civil courts hear family cases.';
    return `Your marriage was registered at a notary's marriage office, as the law of 1931 requires${y >= 1967 ? '; under the Family Protection Law a second wife would need the court\'s permission' : ''}.`;
  }
  if (c === 'ID') {
    if (y < 1946) return `The mosque's penghulu married you${y >= 1882 ? ', and any divorce would go to the priesterraad, the religious court the Dutch set up in 1882' : ''}.`;
    return `The penghulu from the Office of Religious Affairs (KUA) registered your marriage${y >= 1975 ? ' under the Marriage Law of 1974' : ''}; a divorce would go to the religious court, the Pengadilan Agama.`;
  }
  if (c === 'BD') {
    if (y < 1961) return `The kazi wrote the nikah and registered it under the Bengal Muhammadan Marriages and Divorces Registration Act of ${y >= 1876 ? '1876' : 'the day'}.`;
    return `The kazi wrote the nikah-nama and registered it${y >= 1975 ? ' under the Registration Act of 1974' : ''}; under the Muslim Family Laws Ordinance of 1961 a second wife needs the arbitration council's leave.`;
  }
  if (c === 'MA') {
    if (y < 1958) return 'Two adouls drew up the marriage act before the qadi.';
    if (y < 2004) return 'Two adouls drew up the act under the Moudawana of 1958, which gives the bride a guardian (wali) to marry her.';
    return 'The adouls drew up the act under the Family Code of 2004: no guardian needed, eighteen the minimum age, and a second wife only with a judge\'s leave.';
  }
  if (c === 'DZ') return y >= 1984 ? 'Your marriage was registered under the Family Code of 1984.' : 'The qadi registered your marriage before witnesses.';
  if (c === 'SA') return 'The ma\'dhun drew up the contract, the bride\'s guardian gave her in marriage, and the sharia court registered it.';
  if (c === 'IQ') return y >= 1959 ? 'Your marriage was registered in court under the Personal Status Law of 1959, among the most even-handed in the Arab world.' : 'The qadi registered your marriage.';
  return null;
}

const HAJJIS = {
  EG: (y) => `The neighbours are home from the Hajj: they painted the front of their house with the Kaaba, ${y >= 1950 ? 'an aeroplane' : 'a steamer'} and "hajj mabrur", a pilgrimage accepted.`,
  ID: () => 'A neighbour is home from Mecca: Pak Haji now, in a white peci, with dates and Zamzam water for the whole street.',
  BD: () => 'An uncle is home from Mecca, "Hajji Saheb" now, with Zamzam water and a prayer mat for everyone.',
  TR: () => 'The neighbours are back from Mecca: Zamzam water, prayer beads and "Hacı" before their names.',
  IR: () => 'A neighbour is back from Mecca and is "Hajji" now; your grandmother, who has only been to Imam Reza\'s shrine, is "Mashhadi".',
};

function yearLine(ctx, rng) {
  const { state } = ctx;
  const l = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  const muslim = isMuslim(state);
  const g = state.character.gender;
  const open = LIVED_LINES.filter((x) => !l.seen[x.id] && x.cc.includes(c) && y >= x.y[0] && y <= x.y[1]
    && (!x.age || (a >= x.age[0] && a <= x.age[1])) && (!x.who || x.who === g) && (!x.muslim || muslim) && (!x.needs || x.needs(state, y)));
  for (const x of rng.shuffle(open)) {
    if (!rng.chance(x.odds ?? 0.5)) continue;
    l.seen[x.id] = y;
    for (const [k, v] of Object.entries(x.stats ?? {})) ctx.stat(k, v);
    return ctx.log(typeof x.text === 'function' ? x.text(state, y) : x.text, x.icon, x.kind ?? 'info');
  }
  return undefined;
}

const ICON = { work: '🛠️', market: '🧺', home: '🏠', street: '🏘️', faith: '🕌', school: '🏫', news: '📰', season: '🍂' };
/** Whether a texture or news line fits this life now. */
export function textureFits(state, x, y) {
  const a = state.character.age;
  const age = x.age ?? [4, 99];
  if (y < x.y[0] || y > x.y[1] || a < age[0] || a > age[1]) return false;
  if (x.who && x.who !== state.character.gender) return false;
  if (x.city && !x.city.includes(state.character.regionId)) return false;
  const muslim = isMuslim(state);
  if ((x.muslim && !muslim) || (x.notMuslim && muslim)) return false;
  const w = state.people?.wealth;
  if ((x.cls === 'low' && w === 'upper') || (x.cls === 'upper' && w !== 'upper') || (x.cls === 'notLow' && w === 'low')) return false;
  if (x.rev && !(hap(state, 'iranRevolution') && y >= 1979)) return false;
  if (x.shah && hap(state, 'iranRevolution') && y >= 1979) return false;
  if (x.rep && !hap(state, 'ottomanEnd')) return false;
  return true;
}

function textureLines(ctx, rng) {
  const { state } = ctx;
  const l = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  const say = (x) => {
    l.seen[x.id] = y;
    l.topic = x.topic;
    for (const [k, v] of Object.entries(x.stats ?? {})) ctx.stat(k, v);
    ctx.log(typeof x.text === 'function' ? x.text(state, y) : x.text, ICON[x.topic] ?? '•', 'info');
  };
  const news = (NEWS[c] ?? []).find((x) => !l.seen[x.id] && textureFits(state, x, y));
  if (news && rng.chance(0.8)) say(news);
  const a = state.character.age;
  // What will soon be out of reach (its years, or your age for it) comes first; the timeless lines wait.
  const left = (x) => Math.min(x.y[1] - y, (x.age?.[1] ?? 99) - a) + rng.next() * 6;
  const open = (TEXTURE[c] ?? []).filter((x) => !l.seen[x.id] && textureFits(state, x, y) && rng.chance(x.odds ?? 1))
    .map((x) => [left(x), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  // Rotate the topics: not the same one twice running.
  const order = [...open.filter((x) => x.topic !== l.topic), ...open.filter((x) => x.topic === l.topic)];
  if (order[0] && rng.chance(0.95)) say(order[0]);
  const next = order.slice(1).find((x) => x.topic !== l.topic);
  if (next && rng.chance(0.7)) say(next);
  const third = order.slice(1).find((x) => x !== next && x.topic !== l.topic);
  if (third && rng.chance(0.25)) say(third);
}

function tick(ctx) {
  const { state } = ctx;
  const l = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  const rng = rngOf(state);
  yearLine(ctx, rng);
  textureLines(ctx, rngOf(state, 6));
  const muslim = isMuslim(state);
  // Ramadan: some years, not all.
  if (muslim && a >= 7 && rngOf(state, 1).chance(0.25)) {
    const note = ramadanNote(state);
    if (note) ctx.log(note, '🌙', 'info');
  }
  // Indonesia's THR: a month's pay before Lebaran.
  if (c === 'ID' && y >= 1994 && state.career?.job?.salary && !state.career.job.informal) {
    ctx.earn(state.career.job.salary / 12, 'THR (holiday allowance)', { wage: true });
    if (!l.thr || rngOf(state, 2).chance(0.15)) ctx.log('The THR came before Lebaran: a month\'s pay on top, by law, and gone on new clothes, the trip home and envelopes for the children.', '💵', 'good');
    l.thr = true;
  }
  // A new marriage: who registered it.
  const sp = (state.people?.list ?? []).find((p) => p.alive && p.relation === 'spouse');
  if (sp && !(l.spouses ??= []).includes(sp.id)) {
    l.spouses.push(sp.id);
    const note = marriageNote(state);
    if (note) ctx.log(note, '📜', 'info');
  }
  // The hajjis come home.
  if (muslim && a >= 6 && HAJJIS[c] && !l.seen.hajjis && rngOf(state, 3).chance(0.12)) {
    l.seen.hajjis = y;
    ctx.log(HAJJIS[c](y), '🕋', 'info');
  }
  const drawn = hajjDraw(state, rngOf(state, 4));
  if (drawn) ctx.log(drawn, '🕋', 'good');
  kinTick(ctx, rngOf(state, 5));
}

export const LivedModule = {
  id: 'lived',
  order: 91.4,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !LIVED_COUNTRIES.includes(cc(state))) return;
    if (state.legal?.incarceration) return;
    tick(ctx);
  },
  actions: {
    /** Put your name down for the Hajj (from 1988). */
    registerHajj(ctx) { return registerHajj(ctx); },
  },
};
