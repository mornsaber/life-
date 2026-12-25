/**
 * Belief as a life choice, and what it cost by country and year (faith, congregations and
 * leaving: Community.js; official atheism and the emptying pews: FaithOfTheDay.js; when a
 * pilgrimage was possible: RiteEras.js).
 *
 *   Conversion     what changing faith cost where you lived: leaving Islam where apostasy is a
 *                  crime (Saudi Arabia; Iran after 1979; Sudan 1991–2020; the Taliban's
 *                  Afghanistan), an identity card that can't be changed (Egypt; Malaysia, where
 *                  only a sharia court can release you and in practice won't), India's state
 *                  anti-conversion laws (Odisha 1967, Madhya Pradesh 1968, more since), and
 *                  everywhere the family you were raised in.
 *   Losing faith   a crisis of faith in middle life: pray through it, go quiet, or leave.
 *   Persecution    Khrushchev's anti-religious campaign (1959–64: half the churches closed),
 *                  the Cristero years in Mexico (no Mass in the churches, 1926–29), Albania's
 *                  "first atheist state" (1967), the Cultural Revolution's war on the "Four Olds"
 *                  (August 1966), and the reopenings: China from 1979, the Soviet Union in the
 *                  millennium year of the baptism of Rus (1988).
 *   New religious  the communes and movements of 1966–99 that recruited the young on campuses
 *   movements      and at airports; the parents who hired deprogrammers (America, 1970s–80s);
 *                  Jonestown (1978) and Waco (1993) on the news. The groups the player meets
 *                  are fictional.
 *
 * state.beliefLife = { seen: {}, lastFaith, group: { name, since } | null, secret }
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT } from '../world/Eras.js';
import { TRADITIONS } from './Religions.js';
import { leaveFaith } from './Community.js';
import { living, clampRel } from '../people/People.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state) => new Random((((state.world?.seed ?? 1) * 4241) ^ (state.character.age * 977 + 0xbe11)) >>> 0);
const bl = (state) => (state.beliefLife ??= { seen: {}, lastFaith: null, group: null, secret: false });
const once = (state, id) => { const s = bl(state); if (s.seen[id]) return false; s.seen[id] = true; return true; };
const groupOf = (id) => TRADITIONS[id]?.group ?? null;
const family = (state) => living(state).filter((p) => ['mother', 'father', 'sibling'].includes(p.relation));
const SOVIET = ['RU', 'UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'KG', 'TJ', 'TM', 'UZ', 'EE', 'LV', 'LT'];
const NRM_LANDS = ['US', 'GB', 'CA', 'AU', 'NZ', 'DE', 'FR', 'NL', 'SE', 'DK', 'JP', 'IE'];
/** Fictional groups only. */
const NRM_NAMES = ['the Fellowship of the Open Door', 'the New Dawn Community', 'the Family of the Morning Light', 'the Brotherhood of the Golden Path', 'the Lightbearers', 'the Harmony Mission'];

/** Is leaving Islam a crime (or as good as one) here and now? 'crime' | 'id' (the state won't record it) | 'blasphemy' | null. */
export function apostasyLaw(state) {
  const y = yearNow(state);
  const c = cc(state);
  // Approximation: from the state's founding or the law's codification (Mauritania's penal code 1984).
  const FROM = { SA: 1932, MV: 1965, QA: 1971, YE: 1990, MR: 1984 };
  if (FROM[c] && y >= FROM[c]) return 'crime';
  if (c === 'IR' && y >= 1979) return 'crime';
  if (c === 'SD' && y >= 1991 && y < 2020) return 'crime';
  if (c === 'AF' && ((y >= 1996 && y < 2002) || y >= 2021)) return 'crime';
  if (c === 'MY' && y >= 1957) return 'id';
  if (c === 'EG' && y >= 1955) return 'id';
  if (c === 'PK' && y >= 1986) return 'blasphemy';
  return null;
}

/** What a conversion away from `from` to `to` costs here. */
function conversionCost(ctx, rng, from, to) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const raised = state.community?.upbringing === from;
  const law = groupOf(from) === 'Muslim' ? apostasyLaw(state) : null;
  if (law === 'crime') {
    ctx.prompt({ type: 'beliefLife.apostasy', icon: '⚖️', title: 'Apostasy',
      text: `Here, leaving Islam is a crime before the courts${c === 'SA' || c === 'IR' ? ' and can carry the death penalty' : ''}, and families have been known to deal with it themselves. Your baptism, or whatever you've become, has to stay hidden.`,
      data: { to }, options: [{ id: 'secret', label: '🤫 Keep it secret, even from your family' }, { id: 'abroad', label: '✈️ Plan to leave the country' }, { id: 'open', label: '📣 Live openly as what you are', tone: 'danger' }] });
    return;
  }
  if (law === 'id') {
    ctx.log(c === 'MY' ? 'Your identity card still says "Islam": only a sharia court can change it, and it will not. You cannot legally marry a non-Muslim, and your conversion exists only in your heart.' : 'The civil registry will not change "Muslim" on your identity card: you may convert in your heart, not on paper.', '🪪', 'warn');
    ctx.stat('stress', 6);
  } else if (law === 'blasphemy') {
    ctx.log('You tell almost no one: under the blasphemy laws, an accusation alone can bring a mob, and converts from Islam are spat at in the street.', '🤐', 'warn');
    ctx.stat('stress', 8);
  }
  // Approximation: India's anti-conversion laws are state by state; we treat them as applying from 1967.
  if (c === 'IN' && y >= 1967 && groupOf(to) === 'Christian' && rng.chance(0.5)) ctx.log('Under the state\'s freedom-of-religion act, your conversion has to be declared to the District Magistrate, and the local paper prints a story about "forced conversions".', '📜', 'info');
  if (c === 'IN' && groupOf(from) === 'Hindu') ctx.log('Your caste association talks of outcasting the family; your grandmother will not eat from your plate.', '🍽️', 'warn');
  // The family you were raised in.
  if (raised) {
    const hard = (groupOf(from) === 'Jewish' && groupOf(to) === 'Christian') || (groupOf(from) === 'Muslim') || TRADITIONS[from]?.fundamentalist || y < 1960;
    const hit = hard ? 25 : 8;
    for (const p of family(state)) p.relationship = clampRel(p.relationship - hit);
    if (hard) ctx.log(groupOf(from) === 'Jewish' && y < 1970 ? 'Your father sat shiva for you as if you had died.' : 'Your family took it as a betrayal: your mother cried, your father stopped speaking to you.', '💔', 'bad');
    ctx.stat('happiness', hard ? -6 : -2);
  }
}

/** Dated persecution of faith, once each. */
function persecution(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const age = state.character.age;
  const faith = state.community?.faith;
  const g = groupOf(faith?.traditionId ?? state.community?.upbringing);
  if (age < 8) return;
  if (SOVIET.includes(c) && y >= 1959 && y <= 1964 && faith && once(state, 'khrushchev')) {
    ctx.log(`Your ${TRADITIONS[faith.traditionId].house.toLowerCase()} was closed in the new campaign against religion: the building is a warehouse now, and the nearest open one is two hours away.`, '🔒', 'bad');
    faith.attendance = 'occasional';
    ctx.stat('happiness', -4);
  }
  if (SOVIET.includes(c) && y === 1988 && g === 'Christian' && once(state, 'rus1000')) ctx.log('The millennium of the baptism of Rus: the state hands back monasteries, the bells ring on television, and the churches fill with the young.', '🔔', 'good');
  if (c === 'AL' && y === 1967 && g && once(state, 'albania')) {
    ctx.log('Albania declares itself the world\'s first atheist state: every mosque and church closed, the clergy arrested, and a cross or a Qur\'an at home is a crime.', '🚫', 'bad');
    ctx.stat('stress', 6);
  }
  if (c === 'MX' && y >= 1926 && y <= 1929 && ['catholic', 'tradCatholic'].includes(faith?.traditionId) && once(state, 'cristero')) {
    ctx.log('The bishops have suspended public worship against the Calles laws: no Mass in the churches. Priests say it in secret in houses, and in Jalisco the Cristeros are fighting the army.', '⛪', 'warn');
    ctx.stat('stress', 4);
  }
  if (c === 'CN' && y >= 1966 && y <= 1968 && once(state, 'fourOlds')) {
    ctx.prompt({ type: 'beliefLife.fourOlds', icon: '🔥', title: 'Destroy the Four Olds',
      text: 'Red Guards are going house to house for "old ideas, old culture, old customs, old habits": ancestral tablets, Buddhas, Bibles, temple incense burners. The temple in your street has been smashed.',
      data: {}, options: [{ id: 'burn', label: '🔥 Burn them yourself before they come' }, { id: 'hide', label: '🧱 Hide the family\'s things in the wall', tone: 'danger' }] });
  }
  if (c === 'CN' && y >= 1979 && y <= 1982 && bl(state).seen.fourOlds && once(state, 'reopen')) ctx.log('The temples and churches are reopening: old people weep at the first incense lit in thirteen years.', '🏮', 'good');
}

/** A crisis of faith in adult life. */
function doubt(ctx, rng) {
  const { state } = ctx;
  const faith = state.community?.faith;
  const age = state.character.age;
  if (!faith || age < 25 || age > 75 || faith.attendance === 'occasional' || !rng.chance(0.015)) return;
  if (state.prompts.some((p) => p.type === 'beliefLife.doubt')) return;
  const danger = groupOf(faith.traditionId) === 'Muslim' && apostasyLaw(state) === 'crime';
  ctx.prompt({ type: 'beliefLife.doubt', icon: '🌫️', title: 'A Crisis of Faith',
    text: `Somewhere along the way, the words stopped meaning anything. You sit in ${faith.congregation} and feel nothing at all.`,
    data: {}, options: [
      { id: 'pray', label: '🙏 Pray through it; talk to someone you trust' },
      { id: 'quiet', label: '🕯️ Keep going through the motions, less often' },
      { id: 'leave', label: '🚪 Admit you don\'t believe any more, and leave', tone: danger ? 'danger' : undefined, hint: danger ? 'Here, leaving is a crime' : undefined },
    ] });
}

/** The new religious movements of 1966–99. */
function movements(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const age = state.character.age;
  const b = bl(state);
  if (c === 'US' && y === 1978 && age >= 10 && once(state, 'jonestown')) ctx.log('On the news: more than nine hundred Americans dead at a commune called Jonestown, in the jungle of Guyana, most of them made to drink poisoned punch.', '📺', 'info');
  if (c === 'US' && y === 1993 && age >= 10 && once(state, 'waco')) ctx.log('On the news: the fifty-one-day siege at Waco, Texas, ends in fire; seventy-six people inside are dead.', '📺', 'info');
  if (b.group) {
    // Life inside: everything you earn goes to the group; family kept at arm's length.
    const g = b.group;
    const cash = state.finances?.cash ?? 0;
    if (cash > 500 && ctx.spend) ctx.spend(Math.round(cash * 0.3), `Donations to ${g.name}`, { allowDebt: false });
    ctx.stat('stress', 2);
    for (const p of family(state)) p.relationship = clampRel(p.relationship - 4);
    // Approximation: "deprogramming" by hired abductors, mostly American, roughly 1971–1995.
    if (['US', 'CA'].includes(c) && y >= 1971 && y < 1995 && rng.chance(0.15) && family(state).some((p) => p.relation !== 'sibling')) {
      ctx.log('Two men bundled you into a van outside the commune: your parents had hired a deprogrammer. A week in a motel room, the shades drawn, arguing until you broke. You did not go back.', '🚐', 'bad');
      ctx.emit?.('health:trauma', { amount: 10, source: 'life' });
      b.group = null;
      b.left = y;
      return;
    }
    if (age - g.since >= 1 && rng.chance(0.3) && !state.prompts.some((p) => p.type === 'beliefLife.nrmDoubt')) {
      ctx.prompt({ type: 'beliefLife.nrmDoubt', icon: '🚪', title: 'The Way Out',
        text: `The leader of ${g.name} has started talking about the end of the world, and about who may sleep with whom. Some members have slipped away at night.`,
        data: {}, options: [{ id: 'leave', label: '🚪 Walk out with nothing' }, { id: 'stay', label: '🙏 Stay; the doubts are a test' }] });
    }
    return;
  }
  if (!NRM_LANDS.includes(c) || y < 1966 || y > 1999 || age < 17 || age > 28 || b.left) return;
  if (state.community?.faith?.attendance === 'devout' || !rng.chance(0.03) || !once(state, 'nrm')) return;
  const name = rng.pick(NRM_NAMES);
  const scene = y < 1980 ? (c === 'US' ? 'on campus, while Hare Krishna devotees chant at the airport and the newspapers write about the "Moonies"' : 'in the street, in the years of the communes and the gurus') : 'at a free weekend seminar on "finding your true self"';
  ctx.prompt({ type: 'beliefLife.nrm', icon: '🌅', title: 'A Warm Welcome',
    text: `A smiling young couple invited you to dinner ${scene}. ${name[0].toUpperCase()}${name.slice(1)} lives together on a farm: no money, no families, all love. They want you to come for a weekend.`,
    data: { name }, options: [{ id: 'join', label: '🌅 Go for the weekend, and stay', tone: 'danger' }, { id: 'no', label: '🙅 Thank them, and keep walking' }] });
}

export const BeliefLifeModule = {
  id: 'beliefLife',
  order: 14.5,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.community || !state.character.alive || state.legal?.incarceration) return;
    const rng = rngOf(state);
    const b = bl(state);
    // A conversion this year (Community.joinFaith logs it in community.former).
    const now = state.community.faith?.traditionId ?? null;
    const last = state.community.former?.at(-1);
    if (now && b.lastFaith && now !== b.lastFaith && last?.traditionId === b.lastFaith && /^converted/.test(last.why ?? '') && state.era && yearNow(state) < PRESENT + 1) conversionCost(ctx, rng, b.lastFaith, now);
    b.lastFaith = now;
    if (!state.era || yearNow(state) >= PRESENT) { doubt(ctx, rng); return; }
    persecution(ctx, rng);
    doubt(ctx, rng);
    movements(ctx, rng);
  },
  resolvers: {
    apostasy(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'secret') { bl(state).secret = true; ctx.log('You pray in secret, alone, and say the old prayers in public.', '🤫', 'warn'); ctx.stat('stress', 6); return; }
      if (optionId === 'abroad') { ctx.log('You start quietly saving and asking about visas: there are countries where you could live as yourself.', '✈️', 'info'); ctx.stat('stress', 4); return; }
      for (const p of family(state)) p.relationship = clampRel(p.relationship - 40);
      ctx.log('You stopped hiding it. Your family disowned you, you lost your job, and the police have called you in twice "for a conversation".', '⚖️', 'bad');
      if (state.career?.job) ctx.emit?.('career:resign', { reason: 'Dismissed when your conversion became known' });
      ctx.stat('stress', 15);
      ctx.emit?.('health:trauma', { amount: 12, source: 'life' });
    },
    doubt(ctx, data, optionId) {
      const { state } = ctx;
      const faith = state.community?.faith;
      if (!faith) return;
      if (optionId === 'pray') { ctx.log('It passed, or you learned to live with it. Your faith came back quieter, and stronger.', '🙏', 'good'); ctx.stat('stress', -3); return; }
      if (optionId === 'quiet') { faith.attendance = 'occasional'; ctx.log('You still go, for the family, at the big festivals.', '🕯️', 'info'); return; }
      if (groupOf(faith.traditionId) === 'Muslim' && apostasyLaw(state) === 'crime') { ctx.log('You stopped believing, and told no one: here, saying it aloud is a crime.', '🤐', 'warn'); faith.attendance = 'occasional'; ctx.stat('stress', 8); return; }
      leaveFaith(ctx, 'lost your faith');
    },
    fourOlds(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'burn') { ctx.log('You burned the ancestral tablets in the stove yourself, with your grandmother watching.', '🔥', 'bad'); ctx.stat('happiness', -5); return; }
      if (rngOf(state).chance(0.3)) {
        ctx.log('A neighbour reported you. The Red Guards found the tablets in the wall; your family stood in a struggle session with placards round your necks.', '📢', 'bad');
        ctx.stat('stress', 12);
        ctx.emit?.('health:trauma', { amount: 10, source: 'life' });
      } else ctx.log('The Red Guards searched and found nothing. The tablets stayed in the wall for thirteen years.', '🧱', 'good');
    },
    nrm(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'join') return void ctx.log('You took the leaflet, and dropped it in the next bin.', '🙅', 'info');
      bl(state).group = { name: data.name, since: state.character.age };
      for (const p of family(state)) p.relationship = clampRel(p.relationship - 15);
      if (state.career?.job) ctx.emit?.('career:resign', { reason: `Left to live with ${data.name}` });
      ctx.log(`You moved in with ${data.name}: a new name, a shared dormitory, chanting at dawn and selling flowers on street corners. Your parents can't reach you.`, '🌅', 'warn');
      ctx.stat('happiness', 4);
    },
    nrmDoubt(ctx, data, optionId) {
      const { state } = ctx;
      const b = bl(state);
      if (!b.group) return;
      if (optionId === 'stay') { ctx.log('You stayed, and prayed the doubts away.', '🙏', 'warn'); ctx.stat('stress', 4); return; }
      ctx.log(`You walked out of ${b.group.name} at dawn with the clothes you stood in. It took years to stop hearing their voices.`, '🚪', 'milestone');
      for (const p of family(state)) p.relationship = clampRel(p.relationship + 10);
      ctx.emit?.('health:trauma', { amount: 6, source: 'life' });
      b.group = null;
      b.left = yearNow(state);
    },
  },
};
