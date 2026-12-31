/**
 * Sub-Saharan African lives as systems, not just wording, 1850 to today.
 *
 *   People & lineage  a people drawn at birth from the city's mix (world/africa/AfricaPeoples.js):
 *                     the lineage you belong to, your naming, festival and funerals.
 *   Elders & chiefs   who rules over you, by year: the oba, emir or elders; the warrant chief and
 *                     the Native Authority under indirect rule; Pretoria's Bantu Authority; the chief
 *                     of the Provincial Administration; the restored kingdoms (authorityNow).
 *   Initiation        where it is the custom (ulwaluko, lebollo, irua, imbalu, tumdo, emuratare,
 *                     bukut): one sober decision, once, and an age-set for life. Boys only: the
 *                     cutting of girls appears only as the history and law it became.
 *   Bridewealth       the people's own way of making a marriage, told when you marry (the money
 *                     itself is paid by people/LoveAndLoss.js and people/PrivateLives.js).
 *   Chieftaincy       a title offered to the prosperous in Nigeria and Ghana (one rare decision).
 *   The years         colonial economy, the mines, market women, the one-party years, adjustment,
 *                     mobile money and the diaspora: dated lines (world/africa/AfricaLines.js).
 *
 * Mostly lines: at most two a year, each shown once a life. Its own random stream.
 * state.africanLife = { people, seen: {}, spouses: [], initiated, title }
 */
import { Random } from '../../../core/Random.js';
import { yearNow, colonialHere } from '../Eras.js';
import { groupHere, birthCountry } from '../../people/Ancestry.js';
import { TRADITIONS } from '../../community/Community.js';
import { COUNTRIES } from '../Countries.js';
import { SSA, PEOPLES, MINE_SENDERS, drawPeople } from './AfricaPeoples.js';
import { LINES, PEOPLE_LINES } from './AfricaLines.js';
import { DECKS } from './AfricaDecks.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 7547) ^ (state.character.age * 911 + 0x6af + salt)) >>> 0);
const ensure = (state) => (state.africanLife ??= { people: null, seen: {}, spouses: [] });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('africanLife.'));
const faithGroup = (state) => TRADITIONS[state.community?.faith?.traditionId ?? state.community?.upbringing]?.group ?? null;
const ALL_LINES = [...PEOPLE_LINES, ...LINES];
const RURAL = /Rural|Small town|Mining town/;

export const inSSA = (state) => SSA.includes(cc(state));
export const peopleOf = (state) => PEOPLES[state.africanLife?.people] ?? null;

function cityOf(state) {
  const cities = COUNTRIES[cc(state)]?.cities;
  const id = state.character.regionId;
  return Array.isArray(cities) ? cities.find((c) => c.id === id) : cities?.[id];
}

/** What the lines test against. */
export function contextOf(state) {
  const c = cc(state);
  const y = yearNow(state);
  const s = ensure(state);
  const list = state.people?.list ?? [];
  const city = cityOf(state);
  const rural = RURAL.test(city?.type ?? '');
  const m = state.character.gender !== 'female';
  return {
    c, y, a: state.character.age, f: !m, m, pk: s.people, P: PEOPLES[s.people] ?? null,
    muslim: faithGroup(state) === 'Muslim', christian: faithGroup(state) === 'Christian', rural, city: state.character.regionId,
    married: list.some((p) => p.alive && p.relation === 'spouse'), kids: list.some((p) => p.relation === 'child'),
    wealth: state.people?.wealth ?? 'middle', st: colonialHere(state), native: groupHere(state) === 'native',
    // Labour-reserve families: South Africa's rural reserves, and the neighbours that sent men to the Rand.
    initiated: Boolean(s.initiated),
    mines: (MINE_SENDERS.includes(c) || (c === 'ZA' && rural)) && groupHere(state) === 'native',
  };
}

/** Who rules over you here and now, in a line (null outside Sub-Saharan Africa). */
export function authorityNow(state) {
  if (!inSSA(state)) return null;
  const x = contextOf(state);
  const { c, y, pk } = x;
  if (c === 'NG') {
    if (['lagos', 'epe', 'badagry'].includes(x.city) && y >= 1861 && y < 1960) return 'The Colony of Lagos, ruled directly from Government House; the Oba of Lagos keeps his palace, and his dignity.';
    if (pk === 'hausa') return y < 1903 ? 'The Emir of Kano, under the Sultan of Sokoto.' : y < 1960 ? 'The Emir\'s Native Authority, under a British Resident: indirect rule.' : 'The Emir and his palace still judge, advise and are listened to; power is in the state and federal governments.';
    if (pk === 'igbo') return y < 1900 ? 'The elders and titled men of the village: the Igbo have no kings.' : y < 1930 ? 'A warrant chief, appointed by the British, in the Native Court.' : y < 1960 ? 'The reformed Native Courts and councils, under a District Officer.' : 'Your town\'s traditional ruler, recognised by the state government since the 1970s, and the elders of the umunna.';
    if (pk === 'yoruba') return y < 1893 ? 'The oba and his chiefs, in a land at war.' : y < 1960 ? 'The oba\'s Native Authority, under a British District Officer.' : 'The oba, honoured but without power; the state government rules.';
    return y < 1900 ? 'The elders of your town.' : y < 1960 ? 'A chief recognised by the colonial administration.' : 'Your town\'s traditional ruler, beside the state government.';
  }
  if (c === 'KE') {
    if (y < 1895) return pk === 'maasai' ? 'The elders of the age-sets, and the laibon, the ritual leader.' : pk === 'swahili' ? 'The liwali of the Sultan of Zanzibar.' : 'The council of elders.';
    if (y < 1963) return `A chief and headmen appointed by the District Commissioner${y >= 1925 ? ', and the Local Native Council' : ''}.`;
    return y < 2013 ? 'The chief and assistant chief of the Provincial Administration, under the District Commissioner.' : 'The county government; the chief still holds his baraza.';
  }
  if (c === 'ZA') {
    if (!x.native) return null;
    if (pk === 'zulu' && y < 1879) return y < 1872 ? 'King Mpande of the Zulu.' : 'King Cetshwayo of the Zulu.';
    if (pk === 'sotho' && y < 1868) return 'Moshoeshoe, at Thaba Bosiu.';
    if (y < 1910) return 'A chief answerable to the colony\'s native administration.';
    if (y < 1951) return 'The Native Affairs Department\'s Native Commissioner; the chiefs answer to him.';
    if (y < 1994) return x.rural ? 'A Bantu Authority: the chief, paid by Pretoria.' : 'The township\'s administration board, and the pass office.';
    return `An elected municipality, beside the ${pk === 'zulu' || pk === 'xhosa' ? 'inkosi' : 'chief'} and the House of Traditional Leaders.`;
  }
  if (c === 'GH' && pk === 'akan') return y < 1896 ? 'The Asantehene and the Golden Stool.' : y < 1935 ? 'The British Chief Commissioner at Kumasi; the Asantehene exiled until 1924.' : y < 1957 ? 'The Asantehene and the restored Asante Confederacy Council, under the British.' : 'The Asantehene, whose word still carries, beside the elected government.';
  if (c === 'UG' && ['baganda', 'banyankole', 'basoga'].includes(pk)) {
    const king = { baganda: 'the Kabaka', banyankole: 'the Omugabe', basoga: 'the Kyabazinga' }[pk];
    return y < 1967 ? `${king[0].toUpperCase()}${king.slice(1)}, under the Protectorate${y >= 1962 ? ' until 1962, and now the republic' : ''}.` : pk === 'banyankole' || y < 1993 ? 'No king: the kingdoms were abolished in 1967.' : `${king[0].toUpperCase()}${king.slice(1)}, restored in 1993 as a cultural leader.`;
  }
  if (c === 'TZ' && y >= 1963) return 'The TANU (later CCM) ten-cell leader on your street, and the village chairman: the chiefs were abolished in 1963.';
  const st = x.st;
  if (st) return st.ruler === 'FR' ? 'A chef de canton, appointed by the commandant de cercle.' : st.ruler === 'PT' ? 'A régulo, under the chefe de posto.' : st.ruler === 'BE' ? 'A chef coutumier, under the Belgian administrator.' : 'A chief recognised by the colonial administration.';
  return null;
}

/* ------------------------------------------------------------------ yearly */

function drawPeopleOnce(ctx) {
  const { state } = ctx;
  const s = ensure(state);
  if (s.drawn) return;
  s.drawn = true;
  if (birthCountry(state) !== cc(state) || groupHere(state) !== 'native') return;
  s.people = drawPeople(state.character.regionId, faithGroup(state) === 'Muslim', rngOf(state, 41));
}

function wedding(ctx, x) {
  const { state } = ctx;
  const s = ensure(state);
  const sp = (state.people?.list ?? []).find((p) => p.alive && p.relation === 'spouse' && !s.spouses.includes(p.id));
  if (!sp) return false;
  s.spouses.push(sp.id);
  const w = x.P?.wedding;
  if (!w || !x.native) return false;
  ctx.log(w[x.m ? 0 : 1], '💍', 'info');
  return true;
}

function initiation(ctx, x, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const it = x.P?.initiation;
  if (!it || !x.m || s.initiated || s.uninitiated) return false;
  if (x.a < it.ages[0]) return false;
  if (x.a > it.ages[1]) { s.uninitiated = x.y; ctx.log(`You never went through ${it.name}. To some of the old men you are still a boy, and they say so at funerals.`, '🌳', 'info'); return true; }
  if (it.even && x.y % 2) return false;
  if (!rng.chance(0.5)) return false;
  const clinic = x.y >= 1990 && x.c !== 'SN';
  ctx.prompt({ type: 'africanLife.initiation', icon: '🌿', title: `${it.name[0].toUpperCase()}${it.name.slice(1)}`, text: `The boys of your year are going through ${it.name} this season, and your father's brothers ask whether you are ready.${clinic && x.pk === 'xhosa' ? ' The radio warns of boys dying in unregistered schools; the clinic offers circumcision first, and the bush after.' : ''}`, options: [
    { id: 'go', label: `🌿 Go through ${it.name} the old way`, hint: 'With your age-mates, as your father did' },
    ...(clinic ? [{ id: 'clinic', label: '🏥 The clinic first, then the rest of the rites', hint: 'Safer; some elders grumble' }] : []),
    { id: 'wait', label: '⏳ Not this year', hint: 'Next season, perhaps' },
  ], data: { name: it.name, what: it.what, set: x.P.ageSet ?? 'age-set' } });
  return true;
}

function chieftaincy(ctx, x, rng) {
  const { state } = ctx;
  const s = ensure(state);
  if (s.title || s.titleOffered || !['yoruba', 'igbo', 'akan'].includes(x.pk) || x.y < 1950 || x.a < 40 || x.a > 75) return false;
  if (x.wealth !== 'upper' && (state.finances?.cash ?? 0) < ctx.today(60000)) return false;
  if (!rng.chance(0.06)) return false;
  s.titleOffered = x.y;
  const by = x.pk === 'yoruba' ? 'The oba' : x.pk === 'igbo' ? 'Your town\'s traditional ruler' : 'The chief';
  const title = x.pk === 'yoruba' ? 'a chieftaincy title' : x.pk === 'igbo' ? 'the ozo title' : 'a development chief\'s stool (nkosuohene)';
  ctx.prompt({ type: 'africanLife.chieftaincy', icon: '👑', title: 'A Title', text: `${by} has sent word: the town would honour you with ${title}. Your name would carry "Chief" before it, and the town would expect your generosity: the installation, a feast, and a well or a classroom.`, options: [
    { id: 'accept', label: '👑 Accept, and do it properly', hint: 'A feast for the town, and a costly gift' },
    { id: 'modest', label: '🤝 Accept, with a modest ceremony', hint: 'The title, without the spectacle' },
    { id: 'decline', label: '🙏 Decline with thanks', hint: 'Some will take it as pride' },
  ], data: { title } });
  return true;
}

function yearLines(ctx, x, rng) {
  const s = ensure(ctx.state);
  const open = ALL_LINES.filter((l) => !s.seen[l.id] && (x.native || l.all) && l.when(x));
  if (!open.length) return;
  // Short-lived events (a window of three years or less) come first; the rest at random.
  const mixed = rng.shuffle(open);
  const short = (l) => (l.when.len ?? 99) <= 3;
  const pool = [...mixed.filter(short), ...mixed.filter((l) => !short(l))];
  const chosen = pool.slice(0, x.a < 6 ? 1 : rng.chance(0.65) ? 2 : 1);
  for (const l of chosen) {
    s.seen[l.id] = x.y;
    const text = typeof l.text === 'function' ? l.text(x, rng) : l.text;
    if (l.fx) for (const [k, v] of Object.entries(l.fx)) ctx.stat(k, v);
    ctx.log(text, l.icon, l.kind);
  }
}

/** One card from one of the recurring decks open this year. */
function deckLine(ctx, x, rng) {
  const s = ensure(ctx.state);
  const d = (s.decks ??= {});
  const cardOk = (c) => !Array.isArray(c) || x.y >= c[0];
  const open = DECKS.filter((k) => x.native && k.when(x) && x.y >= (d[k.id]?.last ?? -99) + k.every && k.cards.some((c, i) => cardOk(c) && !d[k.id]?.used.includes(i)));
  if (!open.length || !rng.chance(0.85)) return;
  const k = rng.pick(open);
  const st = (d[k.id] ??= { last: null, used: [] });
  const i = rng.pick(k.cards.map((c, j) => j).filter((j) => cardOk(k.cards[j]) && !st.used.includes(j)));
  st.used.push(i);
  st.last = x.y;
  const c = k.cards[i];
  ctx.log(Array.isArray(c) ? c[1] : c, k.icon, 'info');
}

export const AfricanLivesModule = {
  id: 'africanLife',
  order: 14.67,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || !inSSA(state)) return;
    drawPeopleOnce(ctx);
    const x = contextOf(state);
    const rng = rngOf(state);
    wedding(ctx, x);
    if (!pending(state) && !initiation(ctx, x, rng)) chieftaincy(ctx, x, rng);
    yearLines(ctx, x, rng);
    deckLine(ctx, x, rng);
  },
  resolvers: {
    initiation(ctx, data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      if (optionId === 'wait') return ctx.log(`You let ${data.name} pass this season.`, '⏳', 'info');
      s.initiated = yearNow(state);
      s.ageSet = data.set;
      ctx.stat('happiness', 4);
      if (optionId === 'clinic') return ctx.log(`You were circumcised at the clinic, then went through the rest of ${data.name} with your age-mates: the seclusion, the teaching, the coming home. Your ${data.set} is yours for life.`, '🏥', 'milestone');
      // Approximation: a small risk from infection and dehydration in the old way, higher before antibiotics.
      if (rngOf(state, 7).chance(yearNow(state) < 1945 ? 0.06 : 0.03)) { ctx.stat('health', -12); ctx.log('The wound went bad in the seclusion, and you were brought out early to the mission hospital. You healed, slowly.', '🩹', 'warn'); }
      return ctx.log(`${data.what} Your ${data.set} is yours for life.`, '🌿', 'milestone');
    },
    chieftaincy(ctx, data, optionId) {
      const { state } = ctx;
      const s = ensure(state);
      if (optionId === 'decline') return ctx.log('You declined the title with thanks and a gift to the palace. Some at home said you thought yourself too big for the town.', '🙏', 'info');
      const big = optionId === 'accept';
      ctx.spend(ctx.today(big ? 25000 : 6000), 'Chieftaincy installation', { allowDebt: true });
      ctx.stat('happiness', big ? 8 : 5);
      s.title = { name: data.title, year: yearNow(state) };
      return ctx.log(big ? `You were installed with ${data.title}: drummers, the whole town fed, your portrait in the newspaper, and a borehole with your name on it.` : `You took ${data.title} quietly, with a church thanksgiving and a meal for the elders.`, '👑', 'milestone');
    },
  },
};
