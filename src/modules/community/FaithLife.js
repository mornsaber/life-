/**
 * Faith as a lived part of life, beyond the holidays (data and dates: FaithLifeData.js).
 *
 *   The congregation  named people: the priest, imam, rabbi, pandit, granthi or abbot, who serve
 *                     their years and are succeeded (women where and when a tradition first
 *                     allowed it), and the lay people who keep the place going.
 *   The week          what practice looked like by era and how devout you were: the Latin Mass
 *                     and the fast from midnight, the Welsh Sunday, Shabbat, the five prayers,
 *                     the household shrine, the monks' alms round.
 *   Fasting           Lent before and after 1966, the Orthodox fasts, Ramadan (and a Ramadan at
 *                     work where Muslims are few), Yom Kippur, Karva Chauth, the uposatha days.
 *   Childhood         religious schooling; First Communion outside Latin America (at about
 *                     twelve before Pius X's decree of 1910, at seven after); no bat mitzvah
 *                     before 1922; the Bismillah and the sünnet; the GDR's Jugendweihe (1955–).
 *                     Confirmation, the bar mitzvah, the sacred thread and amrit: FaithBodies.js.
 *   Mixed marriage    what marrying across a faith cost, by era and country: the Ne Temere
 *                     promises (1908–70), the Special Marriage Act in India (1872, 1954), no civil
 *                     marriage in Israel (Cyprus weddings), a conversion required where the state
 *                     records only Muslim marriages; and the question of the children's faith.
 *   Trends            secularisation by country (Quebec, the Netherlands, Ireland, Spain, the US)
 *                     and the Orthodox revival after 1991.
 *   Hardship          persecution and discrimination by period, once each.
 *   Church tax        Germany's Kirchensteuer and its neighbours: paid until you formally leave.
 *
 * Conversion, doubt and loss of faith: BeliefLife.js. The Hajj and other pilgrimages:
 * FaithBodies.RITES. Official atheism: FaithOfTheDay.js.
 *
 * state.faithLife = { seen, cong: { key, leader, lay }, spouse: { id, traditionId } | null,
 *                     leftChurch, taxSince, askedTax, askedFast }
 * Its own random stream.
 */
import { Random } from '../../core/Random.js';
import { randomName } from '../../core/State.js';
import { yearNow, PRESENT, cityStateOfDay } from '../world/Eras.js';
import { stateIdOf } from '../life/Regions.js';
import { TRADITIONS, RELIGION_MIX, congregationName, membership, traditionName } from './Religions.js';
import { leaveFaith, isClergy } from './Community.js';
import { faithExists, officialAtheism } from './FaithOfTheDay.js';
import { living, spouseOf, minorChildren, clampRel } from '../people/People.js';
import { eidMonth } from './Holidays.js';
import { groupOf, CATHOLIC, MUSLIM_LANDS, leaderStyle, womenLeadFrom, layRoles, practiceLine, fastLine, schoolingLine, TRENDS, HARDSHIP, CHURCH_TAX } from './FaithLifeData.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 6011) ^ (state.character.age * 1499 + 0xfa17)) >>> 0);
const fl = (state) => {
  state.faithLife ??= { seen: {}, cong: null, spouse: null, leftChurch: null };
  state.faithLife.seen ??= {};
  return state.faithLife;
};
const once = (state, id) => { const s = fl(state); if (s.seen[id]) return false; s.seen[id] = true; return true; };
const tidOf = (state) => state.community?.faith?.traditionId ?? state.community?.upbringing ?? null;
const family = (state) => living(state).filter((p) => ['mother', 'father', 'sibling'].includes(p.relation));
const inGDR = (state) => /East Germany/.test(cityStateOfDay(state, state.character.regionId)?.name ?? '');
const busy = (state, type) => (state.prompts ?? []).some((p) => p.type === type);
/** First Communion in Latin America and the Philippines is people/ChildhoodAtHome.js's. */
const LA_COMMUNION = ['MX', 'BR', 'AR', 'CO', 'PE', 'CL', 'PH'];
const full = (p) => `${p.prefix ? `${p.prefix} ` : ''}${p.firstName} ${p.lastName}`;

/* ------------------------------------------------------------------ the congregation */

function makeLeader(rng, tid, c, y, age) {
  const [prefix, role] = leaderStyle(tid, c, y);
  const from = womenLeadFrom(tid, c);
  // Approximation: where women could serve, a minority of congregations had one.
  const female = from != null && y >= from && rng.chance(y >= 2000 ? 0.3 : 0.15);
  const n = randomName(rng, female ? 'female' : 'male');
  // Catholic priests are moved by the bishop every several years; others stay a generation.
  const tenure = CATHOLIC.includes(tid) ? rng.int(6, 14) : rng.int(12, 28);
  return { ...n, prefix, role, female, since: age, tenure };
}
function makeLay(rng, tid, c, y, n = 2, not = []) {
  const roles = layRoles(tid, c, y).filter(([r]) => !not.includes(r));
  const out = [];
  for (const [role, what] of [...roles].sort(() => rng.next() - 0.5).slice(0, n)) {
    const gender = /sister|woman|auntie|Relief Society/.test(role) ? 'female' : /muezzin|hafiz|hajji|melamed|gabbai|novice|priest's son|Elders/.test(role) ? 'male' : rng.chance(0.5) ? 'female' : 'male';
    out.push({ ...randomName(rng, gender), role, what });
  }
  return out;
}

function congregation(ctx, rng) {
  const { state } = ctx;
  const faith = state.community?.faith;
  const s = fl(state);
  if (!faith || isClergy(state)) return;
  const t = TRADITIONS[faith.traditionId];
  if (!t) return;
  const y = yearNow(state);
  const c = cc(state);
  const age = state.character.age;
  if (s.cong?.key !== faith.congregation) {
    s.cong = { key: faith.congregation, leader: t.clergy?.lay && faith.traditionId !== 'lds' ? null : makeLeader(rng, faith.traditionId, c, y, age), lay: makeLay(rng, faith.traditionId, c, y) };
    if (age < 6) return;
    const L = s.cong.leader;
    const l0 = s.cong.lay[0];
    ctx.log(`At ${faith.congregation}${L ? `, ${full(L)} is ${L.role}` : ''}${l0 ? `; ${l0.firstName} ${l0.lastName}, ${l0.role}, ${l0.what}` : ''}.`, t.icon, 'info');
    return;
  }
  const L = s.cong.leader;
  // A new minister: retirement, a move, a death.
  if (L && age - L.since >= L.tenure) {
    const why = CATHOLIC.includes(faith.traditionId) || faith.traditionId === 'lds' ? (faith.traditionId === 'lds' ? 'was released after his years as bishop' : 'was moved to another parish by the bishop') : rng.pick(['retired', 'retired', 'died, and the whole community came to the funeral', 'moved to a bigger congregation']);
    const next = makeLeader(rng, faith.traditionId, c, y, age);
    s.cong.leader = next;
    const first = next.female && once(state, `firstWoman:${faith.congregation}`);
    if (faith.attendance !== 'occasional' || rng.chance(0.3)) ctx.log(`${full(L)} ${why}. The new ${next.role.replace(/^the /, '').replace(/ \(.*$/, '')} is ${full(next)}${first ? ', the first woman to lead the congregation; some families have stopped coming, and others have started' : ''}.`, t.icon, 'info');
    return;
  }
  if (!rng.chance(faith.attendance === 'occasional' ? 0.03 : 0.1)) return;
  const lay = s.cong.lay;
  const pick = rng.int(0, 3);
  if (pick === 0 && lay.length) {
    const i = rng.int(0, lay.length - 1);
    const p = lay[i];
    const [repl] = makeLay(rng, faith.traditionId, c, y, 1, lay.map((x) => x.role));
    if (repl) { lay.splice(i, 1, repl); ctx.log(`${p.firstName} ${p.lastName}, ${p.role} for as long as anyone remembers, died. ${repl.firstName} ${repl.lastName} is ${repl.role} now.`, '🕯️', 'info'); }
    return;
  }
  if (pick === 1 && L && state.stats.health < 55) return void ctx.log(`${full(L)} came to see you when you were ill, sat for an hour, and prayed with you before going.`, t.icon, 'good');
  if (pick === 1 && L && minorChildren(state).length) return void ctx.log(`${full(L)} knows your children by name and asks after them every time.`, t.icon, 'info');
  if (pick === 2 && L) {
    const g = t.group;
    const text = g === 'Muslim' ? `${full(L)}'s Friday sermon was about the neighbour's rights: feed him if he is hungry, even if he is not of your faith.`
      : g === 'Jewish' ? `${full(L)}'s sermon on the High Holidays was the one people still talk about.`
        : g === 'Sikh' ? `${full(L)} read the hukamnama, the day's verse from the Guru Granth Sahib, and it seemed to be written for you.`
          : g === 'Hindu' ? `${full(L)} did the puja for your family's new house, and charged what he thought you could afford.`
            : g === 'Buddhist' ? `${full(L)} gave a dhamma talk on impermanence that stayed with you for a week.`
              : `${full(L)} preached on the prodigal son${y < 1965 ? ', for forty minutes' : ''}, and you thought of your own family.`;
    return void ctx.log(text, t.icon, 'info');
  }
  // The building.
  if (!fresh(state, 'fund', 'fund') && rng.chance(0.7)) return;
  const fund = t.group === 'Muslim' && !MUSLIM_LANDS.includes(c) ? rng.pick(['buy the old church on the corner and turn it into a masjid', 'build a minaret, if the council allows it', 'open a proper room for the women']) : t.group === 'Sikh' ? rng.pick(['extend the langar hall', 'send a busload to Amritsar for the Guru\'s anniversary']) : t.group === 'Hindu' ? rng.pick(['build a proper temple with carved stone from India', 'bring a new priest over from India']) : rng.pick(['fix the roof', y < 1950 ? 'buy a new bell' : 'put a ramp and heating in the hall', 'help a family whose house burned down', y >= 1980 ? 'sponsor a refugee family' : 'pay for a new organ']);
  ctx.log(`${lay[0] ? `${lay[0].firstName} ${lay[0].lastName}` : 'The committee'} is raising money to ${fund}. You gave what you could.`, '🧱', 'info');
}

/* ------------------------------------------------------------------ the week and the fast */

/** The same week isn't news every year: a line again only after a dozen years, or when it changes. */
function fresh(state, key, line) {
  const s = fl(state);
  s.last ??= {};
  const prev = s.last[key];
  if (prev && prev.line === line && state.character.age - prev.age < 12) return false;
  s.last[key] = { line, age: state.character.age };
  return true;
}

function practice(ctx, rng) {
  const { state } = ctx;
  const faith = state.community?.faith;
  if (!faith || state.character.age < 8 || (state.era && officialAtheism(state))) return;
  const ctxx = { female: state.character.gender === 'female', married: Boolean(spouseOf(state)), age: state.character.age };
  if (rng.chance(0.2)) {
    const line = practiceLine(faith.traditionId, faith.attendance, yearNow(state), cc(state), ctxx);
    if (line && fresh(state, 'practice', line)) ctx.log(line, TRADITIONS[faith.traditionId]?.icon ?? '🙏', 'info');
  } else if (state.character.age >= 14 && faith.attendance !== 'occasional' && rng.chance(0.15)) {
    const line = fastLine(faith.traditionId, faith.attendance, yearNow(state), cc(state), ctxx);
    if (line && fresh(state, 'fast', line)) { ctx.log(line, '🍽️', 'info'); if (faith.attendance === 'devout') ctx.stat('stress', -1); }
  }
}

/** Ramadan at work, where few others keep it. */
function ramadanAtWork(ctx, rng) {
  const { state } = ctx;
  const faith = state.community?.faith;
  const s = fl(state);
  const age = state.character.age;
  if (!faith || groupOf(faith.traditionId) !== 'Muslim' || faith.attendance === 'occasional' || !state.career?.job) return;
  if (age < 18 || age > 64 || MUSLIM_LANDS.includes(cc(state)) || (s.askedFast && age - s.askedFast < 8) || busy(state, 'faithLife.ramadan') || !rng.chance(0.06)) return;
  if (state.era && officialAtheism(state)) return;
  s.askedFast = age;
  const y = yearNow(state);
  ctx.prompt({ type: 'faithLife.ramadan', icon: '🌙', title: 'Ramadan at Work',
    text: `Ramadan ends in ${eidMonth(y)} this year${['May', 'June', 'July', 'August'].includes(eidMonth(y)) && !['AU', 'NZ', 'ZA', 'AR', 'CL', 'BR'].includes(cc(state)) ? ', in the longest days' : ''}. At ${state.career.job.employer?.name ?? 'work'} nobody else is fasting, there's a team lunch in the second week, and the late shift ends after sunset.`,
    data: {}, options: [
      { id: 'fast', label: '🌙 Keep the whole fast, and say nothing', hint: 'Tired, but it is your month' },
      { id: 'ask', label: '🗣️ Ask your manager to shift your hours', hint: y >= 2000 ? 'More managers say yes now' : 'Not many managers have heard of it' },
      { id: 'skip', label: '🗓️ Keep what you can, and make up the days after' },
    ] });
}

/* ------------------------------------------------------------------ childhood */

function childhood(ctx) {
  const { state } = ctx;
  const age = state.character.age;
  if (age > 15) return;
  const tid = tidOf(state);
  const faith = state.community?.faith;
  const y = yearNow(state);
  const c = cc(state);
  const g = groupOf(tid);
  const female = state.character.gender === 'female';
  // East Germany: the state's secular coming-of-age, from 1955 (nearly all of a class by the 1960s).
  if (age === 14 && state.era && y >= 1955 && y < 1991 && inGDR(state) && once(state, 'jugendweihe')) {
    if (faith && faith.attendance === 'devout' && g === 'Christian') { ctx.log('You were confirmed instead of taking the Jugendweihe, one of three in your class. Your place at the Erweiterte Oberschule went to someone else.', '🕊️', 'warn'); ctx.stat('stress', 3); }
    else ctx.log(`The Jugendweihe: a vow to socialism in the town hall, a book called "Universe, Earth, Man", and your first suit${faith ? '; you were confirmed quietly a year later' : ''}.`, '🎓', 'milestone');
    return;
  }
  if (!tid) return;
  if (age === 6 && faith?.raised && faith.attendance !== 'occasional' && once(state, 'schooling')) {
    const line = schoolingLine(tid, y, c, state.k12?.type);
    if (line) ctx.log(line, '🏫', 'info');
  }
  // First Communion: at about twelve until Quam Singulari (1910), at seven after.
  if (CATHOLIC.includes(tid) && faith?.raised && !LA_COMMUNION.includes(c) && age === (y >= 1910 ? 7 : 12) && once(state, 'firstCommunion')) {
    const flavour = c === 'IE' ? 'the white dress or the short-trousered suit, and relatives pressing coins into your hand: the "Communion money"'
      : c === 'PL' ? 'a white alb, a procession up the aisle, and a party with the whole family (and, later, a bicycle)'
        : ['DE', 'AT'].includes(c) ? 'on White Sunday, with a candle as tall as you were'
          : c === 'IT' ? 'a white robe, sugared almonds and a lunch that went on all afternoon'
            : 'a white dress or a new suit, a rosary of your own, and a photograph on the church steps';
    ctx.log(`Your First Communion: ${flavour}.`, '🕯️', 'milestone');
    ctx.stat('happiness', 2);
  }
  // Bat mitzvah: the first was Judith Kaplan's, in New York, in 1922 (FaithBodies keeps the rite).
  if (g === 'Jewish' && female && age === 12 && y < 1922 && once(state, 'noBatMitzvah')) ctx.log('There was no bat mitzvah for girls in those days: your brothers read from the Torah, and you watched from the women\'s gallery.', '✡️', 'info');
  if (g === 'Muslim') {
    // The Bismillah ceremony of South Asia, at four years, four months and four days.
    if (age === 4 && ['IN', 'PK', 'BD'].includes(c) && once(state, 'bismillah')) ctx.log('Your Bismillah: at four years, four months and four days old you read your first words of the Qur\'an, in new clothes, with sweets for everyone.', '📖', 'milestone');
    if (age === 8 && !female && ['TR', 'AZ', 'KZ', 'UZ'].includes(c) && once(state, 'sunnet')) ctx.log('Your sünnet: a white satin suit and a cape, a ride around the neighbourhood, gold coins pinned on you, and the circumcision itself, which you have tried to forget.', '👑', 'milestone');
    if (age === 11 && faith && faith.attendance !== 'occasional' && once(state, 'firstFast')) ctx.log(fastLine(tid, faith.attendance, y, c, { female, married: false, age }) ?? 'You kept your first whole day of the Ramadan fast.', '🌙', 'milestone');
  }
  if (tid === 'lds' && age === 14 && y >= 1950 && faith && once(state, 'seminary')) ctx.log(c === 'US' && /UT|ID/.test(stateIdOf(state) ?? '') ? 'Released-time seminary: an hour of scripture in the building next to the high school, every school day.' : 'Early-morning seminary: scripture at six every school day, before the bus.', '📖', 'info');
}

/* ------------------------------------------------------------------ mixed marriage */

/** How likely a marriage was to cross a faith, by era (and how mixed the country is). */
function mixedOdds(state, tid) {
  const y = yearNow(state);
  const mix = RELIGION_MIX[cc(state)];
  const top = mix ? Math.max(...Object.values(mix)) / Object.values(mix).reduce((a, b) => a + b, 0) : 0.3;
  // Approximation: under one marriage in twenty before 1920, about four in ten in America today
  // (Pew, 2015: 39% of those married since 2010); Jewish intermarriage near six in ten since 2005.
  let p = y < 1920 ? 0.04 : y < 1960 ? 0.08 : y < 1990 ? 0.18 : 0.3;
  if (groupOf(tid) === 'Jewish' && ['US', 'CA', 'GB', 'AU'].includes(cc(state)) && y >= 1970) p = y >= 2000 ? 0.55 : 0.4;
  if (TRADITIONS[tid]?.isolated || TRADITIONS[tid]?.fundamentalist) p *= 0.2;
  return p * (top > 0.8 ? 0.4 : 1);
}

/** What the marriage cost, here and then. */
export function mixedCost(ctx, mine, theirs) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const a = groupOf(mine);
  const b = groupOf(theirs);
  const lines = [];
  let hit = y < 1960 ? 15 : y < 1990 ? 8 : 3;
  if (c === 'IL' && y >= 1953 && (a === 'Jewish' || b === 'Jewish')) lines.push('There is no civil marriage in Israel and the rabbinate will not marry you: you flew to Cyprus to marry, and the state registers it from there.');
  else if (MUSLIM_LANDS.includes(c) && (a === 'Muslim' || b === 'Muslim') && ['MY', 'SA', 'IR', 'AF', 'BN', 'QA', 'EG'].includes(c)) lines.push(c === 'MY' ? 'Malaysian law recognises a Muslim\'s marriage only to another Muslim: your spouse had to convert first, at the religious office.' : 'The state records the marriage of a Muslim woman only to a Muslim man; the conversion was a formality, the family\'s silence was not.');
  else if (c === 'IN' && ((a === 'Hindu' && b === 'Muslim') || (a === 'Muslim' && b === 'Hindu'))) {
    // The Special Marriage Act of 1872 required both to declare they professed no religion; the 1954 Act posts a 30-day public notice; the state "conversion by marriage" laws from 2020.
    lines.push(y < 1954 ? 'Under the Special Marriage Act of 1872 you both had to declare you professed no religion at all.' : y < 2020 ? 'Under the Special Marriage Act the notice hung for thirty days on the registrar\'s board, and relatives came to object.' : 'Under the new laws against "conversion by marriage", the police came to ask whether anyone had been forced.');
    hit += 12;
  } else if ((CATHOLIC.includes(mine) || CATHOLIC.includes(theirs)) && (a === 'Christian' && b === 'Christian') && y >= 1908 && y < 1970) {
    // Ne Temere (1908): a Catholic's marriage was valid only before a priest; the other partner promised to raise the children Catholic. Matrimonia Mixta (1970) relaxed it.
    lines.push(`Under the Church's rules (Ne Temere) the wedding had to be before a priest, ${y < 1966 ? 'in the sacristy, not at the altar, ' : ''}and the non-Catholic had to sign a promise to raise the children Catholic.`);
    if (['IE', 'NL', 'CA'].includes(c)) hit += 6;
  } else if ((a === 'Jewish') !== (b === 'Jewish') && y < 1980) lines.push(y < 1960 ? 'No rabbi would marry you. Some of the family did not come to the wedding, and one aunt sat shiva.' : 'Your rabbi would not officiate; you found a judge, and a reception where the two families sat apart.');
  else if (c === 'NL' && y < 1966) lines.push('A marriage across the pillars: the priest and the dominee each paid a call, and neither side\'s club, union or newspaper quite knew what to do with you.');
  if (y >= 1990 && !lines.length) lines.push('Two traditions at one wedding, and two sets of in-laws learning each other\'s holidays.');
  return { text: lines.join(' '), hit };
}

function onMarried(ctx, personId) {
  const { state } = ctx;
  const tid = tidOf(state);
  const s = fl(state);
  if (!tid || !state.era || yearNow(state) >= PRESENT + 1) return;
  const rng = new Random((rngOf(state).seed ^ 0x3a11) >>> 0);
  if (!rng.chance(mixedOdds(state, tid))) { s.spouse = { id: personId, traditionId: tid }; return; }
  const mix = Object.entries(RELIGION_MIX[cc(state)] ?? { mainline: 3, catholic: 3, reformJewish: 1 }).filter(([id]) => id !== 'none' && TRADITIONS[id] && groupOf(id) !== groupOf(tid) && !TRADITIONS[id].isolated && faithExists(state, id));
  // Within Christianity, the Catholic–Protestant line was the one that mattered.
  if (groupOf(tid) === 'Christian') for (const [id, w] of Object.entries(RELIGION_MIX[cc(state)] ?? {})) if (TRADITIONS[id] && groupOf(id) === 'Christian' && CATHOLIC.includes(id) !== CATHOLIC.includes(tid) && !TRADITIONS[id].isolated) mix.push([id, w]);
  if (!mix.length) return;
  const theirs = rng.weighted(mix, ([, w]) => w)[0];
  s.spouse = { id: personId, traditionId: theirs, mixed: true };
  const { text, hit } = mixedCost(ctx, tid, theirs);
  for (const p of family(state)) p.relationship = clampRel(p.relationship - hit);
  const sp = (state.people?.list ?? []).find((p) => p.id === personId);
  ctx.log(`${sp?.firstName ?? 'Your spouse'} was raised ${traditionName(theirs, cc(state))}. ${text}`.trim(), '💍', hit >= 15 ? 'warn' : 'info');
  if (busy(state, 'faithLife.mixed')) return;
  ctx.prompt({ type: 'faithLife.mixed', icon: '👶', title: 'The Children\'s Faith',
    text: `You come from ${TRADITIONS[tid].name} and ${sp?.firstName ?? 'your spouse'} from ${TRADITIONS[theirs].name}. Both families are already asking how the children will be raised.`,
    data: { theirs, personId }, options: [
      { id: 'mine', label: `${TRADITIONS[tid].icon} In your faith`, hint: 'Your in-laws will mind' },
      { id: 'theirs', label: `${TRADITIONS[theirs].icon} In your spouse's faith`, hint: 'Your own family will mind' },
      { id: 'both', label: '🤝 In both: two sets of holidays' },
      { id: 'decline', label: '🧭 In neither; let them choose when they\'re grown' },
    ] });
}

/* ------------------------------------------------------------------ trends and hardship */

function history(ctx, rng) {
  const { state } = ctx;
  if (!state.era || yearNow(state) >= PRESENT) return;
  const age = state.character.age;
  if (age < 8) return;
  const faith = state.community?.faith;
  const tid = tidOf(state);
  const env = { y: yearNow(state), cc: cc(state), st: stateIdOf(state), tid, age, state };
  for (const [id, test, text, drift] of TRENDS) {
    if (!test(env)) continue;
    if (id === 'pillar') {
      if (age >= 12 && once(state, id)) ctx.log(CATHOLIC.includes(tid) ? 'You live inside the Catholic pillar: the Catholic school, the Catholic union, the KRO on the radio, De Volkskrant on the mat, the Catholic football club, and a Catholic spouse in time.' : 'You live inside the Protestant pillar: the Christian school, the Christian union, the NCRV on the radio, Trouw on the mat, and the Anti-Revolutionary Party at the polls.', '🏛️', 'info');
      continue;
    }
    if (once(state, id)) ctx.log(text, id === 'revival' || id === 'romania' ? '☦️' : id === 'pope1979' ? '⛪' : '📉', id === 'pope1979' || id === 'revival' ? 'good' : 'info');
    if (faith && drift > 0 && faith.attendance === 'regular' && rng.chance(drift)) {
      faith.attendance = 'occasional';
      ctx.log('You find you have stopped going most Sundays.', '🕯️', 'info');
    } else if (faith && drift < 0 && faith.attendance === 'occasional' && rng.chance(-drift)) faith.attendance = 'regular';
    // The revival: an adult baptism for many who were raised in nothing.
    if ((id === 'revival' || id === 'romania') && !faith && (!tid || tid === 'orthodoxChristian') && age >= 16 && faithExists(state, 'orthodoxChristian') && state.community && rng.chance(0.25) && once(state, 'adultBaptism')) {
      state.community.faith = membership('orthodoxChristian', congregationName(rng, 'orthodoxChristian'), age, { attendance: 'occasional' });
      ctx.log(`You were baptised at ${age}, in a queue of other adults, at ${state.community.faith.congregation}. A cross on a chain, and church at Easter.`, '☦️', 'milestone');
    }
  }
  for (const [id, test, text, stress] of HARDSHIP) {
    if (!test(env) || !once(state, id)) continue;
    ctx.log(text, stress < 0 ? '🗳️' : '⚠️', stress < 0 ? 'good' : stress >= 6 ? 'bad' : 'warn');
    ctx.stat('stress', stress);
    if (stress >= 6) ctx.stat('happiness', -3);
  }
}

/* ------------------------------------------------------------------ church tax */

/** The church tax you owe here, if you're still on the church's books (null: none). */
export function churchTaxOf(state) {
  const t = CHURCH_TAX[cc(state)];
  if (!t || !state.community) return null;
  const y = state.era ? yearNow(state) : 2024;
  if (y < t.from || (state.era && inGDR(state))) return null;
  if (state.faithLife?.leftChurch) return null;
  const faith = state.community.faith;
  const up = state.community.upbringing;
  // On the books by baptism: drifting away doesn't take you off them; converting does.
  const converted = (state.community.former ?? []).some((f) => /^converted|formally/.test(f.why ?? ''));
  const church = faith ? faith.traditionId : !converted ? up : null;
  if (!church || !t.churches.includes(church)) return null;
  return { ...t, church, label: t.name(y), rateNow: t.rate(stateIdOf(state)) };
}

function churchTax(ctx, rng) {
  const { state } = ctx;
  const age = state.character.age;
  const tax = age >= 18 ? churchTaxOf(state) : null;
  if (!tax) return;
  const ly = state.finances?.lastYear ?? {};
  const base = tax.on === 'tax' ? Math.max(0, (ly.federalTax ?? ly.tax ?? 0) - (ly.contributions ?? 0)) : Math.max(0, ly.gross ?? 0);
  const due = Math.round(base * tax.rateNow);
  if (due < 10) return;
  const s = fl(state);
  ctx.spend(due, `${tax.label} — ${traditionName(tax.church, cc(state))}`, { allowDebt: true });
  if (!s.taxSince) {
    s.taxSince = age;
    ctx.log(`Your first ${tax.label}: $${due.toLocaleString()}, ${tax.on === 'tax' ? `${Math.round(tax.rateNow * 100)}% on top of your income tax` : 'a share of your income'}, taken for the ${traditionName(tax.church, cc(state))} because you were baptised into it.`, '🧾', 'info');
  }
  const faith = state.community.faith;
  const y = state.era ? yearNow(state) : 2024;
  // Asked at most once a decade, and only of those who don't go.
  if ((faith && faith.attendance !== 'occasional') || age < 21 || age > 75 || y < (tax.leaveFrom ?? 1919) || (s.askedTax && age - s.askedTax < 10) || busy(state, 'faithLife.austritt') || !rng.chance(0.12)) return;
  s.askedTax = age;
  ctx.prompt({ type: 'faithLife.austritt', icon: '🧾', title: 'Leave the Church Formally?',
    text: `You haven't been to church in years, but the ${tax.label} still takes $${due.toLocaleString()} a year for the ${traditionName(tax.church, cc(state))}. Leaving takes a visit to ${tax.office} and a form.`,
    data: { church: tax.church }, options: [
      { id: 'leave', label: '📝 Go to the office and leave', hint: CATHOLIC.includes(tax.church) && y >= 2012 ? 'Since 2012 the bishops treat it as leaving the Church: no sacraments, no church funeral' : 'No church wedding or funeral, and no godparenting' },
      { id: 'stay', label: '⛪ Keep paying: the kindergarten, the old people\'s home, your mother\'s funeral' },
      { id: 'decline', label: '🗓️ Put it off another year' },
    ] });
}

/* ------------------------------------------------------------------ module */

export const FaithLifeModule = {
  id: 'faithLife',
  order: 14.6,
  setup(engine) {
    engine.bus.on('people:married', ({ ctx, personId }) => { if (ctx?.state?.community) { try { onMarried(ctx, personId); } catch { /* a wedding never fails on this */ } } });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.community || !state.character.alive || state.legal?.incarceration) return;
    const rng = rngOf(state);
    fl(state);
    childhood(ctx);
    congregation(ctx, rng);
    practice(ctx, rng);
    ramadanAtWork(ctx, rng);
    history(ctx, rng);
    churchTax(ctx, rng);
  },
  resolvers: {
    ramadan(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'fast') { ctx.stat('stress', 3); ctx.stat('happiness', 2); return void ctx.log('You kept every day of it, dozed in your car at lunch, and broke the fast with a date at your desk when the sun went down.', '🌙', 'good'); }
      if (optionId === 'ask') {
        const yes = rngOf(state).chance(yearNow(state) >= 2000 ? 0.75 : 0.35);
        ctx.stat('stress', yes ? -1 : 3);
        return void ctx.log(yes ? 'Your manager moved your hours an hour earlier for the month, and a colleague asked if she could join you for an iftar.' : 'Your manager said rules are rules. You fasted anyway, and the afternoon shifts were long.', '🗣️', yes ? 'good' : 'warn');
      }
      ctx.log('You kept the fast on your days off and made up the rest in the winter.', '🗓️', 'info');
    },
    mixed(ctx, data, optionId) {
      const { state } = ctx;
      const sp = (state.people?.list ?? []).find((p) => p.id === data.personId);
      const s = fl(state);
      s.children = optionId;
      if (optionId === 'mine') { if (sp) sp.relationship = clampRel(sp.relationship - 5); return void ctx.log('The children will be raised in your faith. Your spouse agreed, and their mother has not let it go.', '👶', 'info'); }
      if (optionId === 'theirs') { for (const p of family(state)) p.relationship = clampRel(p.relationship - 6); return void ctx.log('The children will be raised in your spouse\'s faith. Your father took it hard.', '👶', 'info'); }
      if (optionId === 'both') { ctx.stat('stress', 2); return void ctx.log('Two sets of holidays, two sets of grandparents at every one, and children who will know both.', '🤝', 'good'); }
      ctx.log('You agreed the children would choose for themselves when they were old enough; both grandmothers are quietly working on them.', '🧭', 'info');
    },
    austritt(ctx, data, optionId) {
      const { state } = ctx;
      const s = fl(state);
      if (optionId === 'decline') return void ctx.log('You put the form in a drawer.', '🗓️', 'info');
      if (optionId === 'stay') return void ctx.log('You keep paying: it runs the kindergarten and the hospice, and your mother would want a church funeral for you.', '⛪', 'info');
      s.leftChurch = yearNow(state);
      ctx.spend(ctx.today(30), 'Fee for leaving the church', { allowDebt: true });
      const faith = state.community?.faith;
      if (faith) leaveFaith(ctx, 'left the church formally');
      else state.community.former.push({ traditionId: data.church, leftAge: state.character.age, why: 'left the church formally' });
      const parents = family(state).filter((p) => p.relation !== 'sibling');
      for (const p of parents) p.relationship = clampRel(p.relationship - 4);
      ctx.log(`You signed the form at the office in ten minutes. No more church tax; ${parents.length ? 'your mother was upset; ' : ''}the parish sent a letter asking why.`, '📝', 'info');
    },
  },
};

/** For the Community tab. */
export function faithLifeSummary(state) {
  const s = state.faithLife;
  const faith = state.community?.faith;
  const tax = churchTaxOf(state);
  const sp = s?.spouse?.mixed ? (state.people?.list ?? []).find((p) => p.id === s.spouse.id && p.alive) : null;
  const cong = faith && s?.cong?.key === faith.congregation ? s.cong : null;
  if (!cong && !tax && !sp && !s?.leftChurch) return null;
  return { cong, tax, spouse: sp ? { name: sp.firstName, tradition: traditionName(s.spouse.traditionId, cc(state)) } : null, children: s?.children ?? null, leftChurch: s?.leftChurch ?? null, full };
}
