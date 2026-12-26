/**
 * What the Crown's representative actually does, when that is you: the Governor-General of Canada,
 * Australia or New Zealand, a Canadian lieutenant governor or an Australian state governor.
 *
 *   Royal Assent   Bills both houses pass wait on your desk (viceregal/Desk.js hooks the legislature).
 *                  Give assent (the convention), or reserve or refuse it, which were live powers in
 *                  the early decades and are dead by convention since: a Canadian Governor General
 *                  last reserved a federal bill in 1878, and none has ever refused one; lieutenant
 *                  governors reserved provincial bills for Ottawa into the 1930s (Alberta, 1937) and
 *                  once more in Saskatchewan in 1961; one last refused assent in Prince Edward Island
 *                  in 1945. Bills you leave on the desk get assent at year end, on advice.
 *   The office     the Speech from the Throne, investitures (the Order of Canada from 1967, the Order
 *                  of Australia from 1975, the New Zealand Order of Merit from 1996; before them the
 *                  King's honours), garden parties and state dinners at Rideau Hall or Government
 *                  House, charity patronages, colours presented as the King's representative at the
 *                  head of the forces, ambassadors' credentials, state visits abroad (a Canadian
 *                  Governor General's first, Roland Michener's, was in 1971), the prerogative of mercy
 *                  on ministers' advice, and in Canada the Governor General's Literary Awards (from
 *                  1937) and Performing Arts Awards (from 1992). Each once a year, from the office card.
 *   Advice         A yearly matter of advice: ministers to swear in (Bagehot's right to be consulted,
 *                  to encourage and to warn), a request to dissolve (Lord Byng's refusal to Mackenzie
 *                  King in 1926), a hung parliament. Refusing the Prime Minister's advice can end with
 *                  your recall. The great crises (supply blocked, as in Australia in 1975) are
 *                  world/Crown.js's.
 *   On installation an ex officio honour: Chancellor and Principal Companion of the Order of Canada
 *                  (from 1967) or of the Order of Australia (from 1975). Style: politics/Styles.js.
 *   Expenses       Government House spending runs up; too much and the auditor asks. Approximation:
 *                  a fictional, generic case, not any real Governor-General's.
 *   A republic     a realm that voted to leave the Crown in this world: its president, a fictional
 *                  NPC (state.world.headsOfState[cc]), for the national-government card.
 *
 * state.politics.office.vr = { installed, expenses, patronages[] }
 */
import { Random, clamp } from '../../../core/Random.js';
import { currentYear, yearlyCount, bumpYearly, randomName } from '../../../core/State.js';
import { crownOf, sovereign } from '../../world/Crown.js';
import { ORDERS, award } from '../../world/Honours.js';
import { finishBill, billTitle } from '../Legislature.js';
import { LAWS } from '../Laws.js';
import { NATIONAL_OFFICES } from '../NationalOffices.js';
import { ASSENT_DESK } from './Desk.js';

/** Its own random stream (so this module's draws never shift anyone else's). */
const sideRng = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 7919 + 6211 + salt)) >>> 0);

/** The posts, the house they live in and who advises them. */
export const POSTS = {
  ca_gg: { cc: 'CA', gg: true, adviser: 'the Prime Minister', house: (y) => (y >= 1868 ? 'Rideau Hall' : 'Government House') },
  au_gg: { cc: 'AU', gg: true, adviser: 'the Prime Minister', house: (y) => (y >= 1927 ? 'Government House, Yarralumla' : 'Government House, Melbourne') },
  nz_gg: { cc: 'NZ', gg: true, adviser: 'the Prime Minister', house: () => 'Government House, Wellington' },
  // Approximation: "Government House" for every province (Ontario's has been a suite at Queen's Park since 1937).
  ca_lg: { cc: 'CA', gg: false, adviser: 'the Premier', recaller: 'the Prime Minister', house: () => 'Government House' },
  au_governor: { cc: 'AU', gg: false, adviser: 'the Premier', house: () => 'Government House' },
};

/** Your post, if you are the Crown's representative in a realm that still has the Crown. */
export function viceRegalPost(state) {
  const id = state.politics?.office?.id;
  const p = POSTS[id];
  if (!p || p.cc !== (state.character.countryId ?? 'US') || !crownOf(state, p.cc)) return null;
  return { id, ...p, name: NATIONAL_OFFICES[id]?.name ?? id };
}
const vrOf = (o) => (o.vr ??= { installed: false, expenses: 0, patronages: [] });
const bump = (o, d) => { o.approval = Math.round(clamp(o.approval + d, 0, 100)); };
const recog = (state, d) => { state.politics.recognition = Math.round(clamp((state.politics.recognition ?? 0) + d, 0, 100)); };

/** The realm's own order, by year (null: the King's honours, from London). */
export function realmOrder(cc, y) {
  if (cc === 'CA' && y >= 1967) return 'the Order of Canada';
  if (cc === 'AU' && y >= 1975) return 'the Order of Australia';
  if (cc === 'NZ' && y >= 1996) return 'the New Zealand Order of Merit';
  return null;
}

/* ------------------------------------------------------------------ */
/* Royal Assent                                                        */
/* ------------------------------------------------------------------ */

/**
 * Whether reserving or refusing assent is still a live power at your post this year, or dead by
 * convention (and then an act against your ministers' advice).
 *   Canada, federal: reservation ended with the 1878 instructions; refusal never used.
 *   Canadian provinces: reservation for Ottawa into the 1930s (Alberta 1937).
 *   Australia and New Zealand: until they adopted the Statute of Westminster (1942, 1947).
 *   Australian states: until the Australia Act 1986. Approximation: a single cut-off year each.
 */
const LIVE_UNTIL = { ca_gg: 1878, ca_lg: 1938, au_gg: 1942, nz_gg: 1947, au_governor: 1986 };
export const reserveIsLive = (postId, y) => y < (LIVE_UNTIL[postId] ?? 0);

const PRECEDENT = {
  ca_gg: 'No Governor General of Canada has ever refused assent to a federal bill, and none has reserved one since 1878.',
  ca_lg: 'Lieutenant governors last reserved a bill in Saskatchewan in 1961 (Ottawa gave assent) and last refused one in Prince Edward Island in 1945.',
  au_gg: 'Refusal of assent has been dead by convention in the Commonwealth since the early twentieth century.',
  nz_gg: 'Refusal of assent has been dead by convention in New Zealand since the early twentieth century.',
  au_governor: 'A state governor has not refused assent on his or her own judgement in living memory.',
};

/** Bills on your desk: those both houses passed that wait for your assent. */
export function billsOnDesk(state) {
  return Object.values(state.legislature?.bodies ?? {}).flatMap((b) => b.bills ?? []).filter((b) => b.stage === 'assent');
}
const deskBill = (state, id) => billsOnDesk(state).find((b) => b.id === id && ASSENT_DESK[b.level] && Object.values(ASSENT_DESK[b.level]).includes(state.politics?.office?.id));
const allBills = (state) => Object.values(state.legislature?.bodies ?? {}).flatMap((b) => b.bills ?? []);

/** Advised to go: the Prime Minister (or Premier) asks the King to recall you. */
function recall(ctx, post, why) {
  ctx.log(`${post.recaller ?? post.adviser} advised ${post.gg || post.id === 'au_governor' ? sovereign(ctx.state, post.cc) ?? 'the Crown' : 'the Governor General'} to recall you after ${why}. Your commission was revoked.`, '📜', 'bad');
  ctx.emit('politics:leave', { reason: `Recalled on ${post.recaller ?? post.adviser}'s advice after ${why}` });
}

function assent(ctx, bill, how = 'given Royal Assent by you') {
  bill.assentAge = undefined;
  finishBill(ctx, bill, 'law', how);
}

/** Last year's bills: assent on advice (or for a reserved bill, the answer from the King or Ottawa). */
function clearDesk(ctx, rng) {
  const { state } = ctx;
  const age = state.character.age;
  for (const b of allBills(state)) {
    if (b.stage === 'assent' && (b.assentAge ?? age) < age) assent(ctx, b, 'given Royal Assent on the advice of ministers');
    else if (b.stage === 'reserved' && (b.reserveAge ?? age) < age) {
      if (b.reserveLive && rng.chance(0.3)) finishBill(ctx, b, 'dead', `reserved, and refused assent by ${b.reservedTo}`);
      else finishBill(ctx, b, 'law', `reserved, then assented to by ${b.reservedTo}`);
    }
  }
}

/* ------------------------------------------------------------------ */
/* The duties of the office                                            */
/* ------------------------------------------------------------------ */

const PATRONAGES = ['a children\'s hospital foundation', 'the national ballet', 'a veterans\' association', 'a literacy council', 'a mental-health charity', 'the national arts centre', 'a search-and-rescue volunteers\' society', 'a cancer society', 'a northern communities trust', 'the national youth orchestra', 'a hospice association', 'a wildlife federation'];

/**
 * Each duty: when it applies (post, year), its button, and what it does. Once a year each.
 * Approximation: credentials from the first foreign envoys (Canada 1927; Australia and New Zealand
 * c. 1940), state visits abroad from 1971 for all three Governors-General (Canada's first).
 */
export const DUTIES = {
  throne: { when: () => true, label: (p) => (p.cc === 'AU' ? '📜 Open Parliament with the speech' : '📜 Read the Speech from the Throne'), hint: 'The government\'s words, in your voice',
    run: (ctx, p, o) => { bump(o, 2); recog(ctx.state, 2); return `You opened the new session${p.cc === 'AU' ? ' with the speech' : ' with the Speech from the Throne'}: the government's programme, read in the ${sovereign(ctx.state, p.cc) === 'the Queen' ? 'Queen' : 'King'}'s name.`; } },
  investiture: { when: () => true, label: (p, y) => `🎖️ Hold an investiture${realmOrder(p.cc, y) ? ` (${realmOrder(p.cc, y).replace(/^the /, '')})` : ''}`, hint: 'Medals pinned on the deserving',
    run: (ctx, p, o, y) => { bump(o, 2); ctx.stat('happiness', 3); const ord = realmOrder(p.cc, y); return `At ${p.house(y)} you invested a nurse, a bush pilot, a novelist and a sergeant${ord ? ` with ${ord}` : ` with the ${sovereign(ctx.state, p.cc) === 'the Queen' ? 'Queen' : 'King'}'s honours`}.`; } },
  garden: { when: () => true, label: (p, y) => `🎩 Garden party at ${p.house(y).replace(/, .*/, '')}`, hint: 'Popular · some cost',
    run: (ctx, p, o, y) => { bump(o, 2); vrOf(o).expenses += 1; return `Two thousand guests on the lawns of ${p.house(y)}: volunteers, new citizens, schoolchildren.`; } },
  dinner: { when: () => true, label: () => '🍽️ Host a state dinner', hint: 'Standing · costly',
    run: (ctx, p, o, y) => { bump(o, 1); recog(ctx.state, 2); vrOf(o).expenses += 3; return `A state dinner at ${p.house(y)}: the silver out, a visiting head of state at your right hand.`; } },
  patron: { when: () => true, label: () => '🤝 Become a charity\'s patron', hint: 'A little approval every year',
    run: (ctx, p, o) => { const v = vrOf(o); const left = PATRONAGES.filter((x) => !v.patronages.includes(x)); if (!left.length) return null; const pick = sideRng(ctx.state, 31).pick(left); v.patronages.push(pick); bump(o, 1); return `You became patron of ${pick}.`; } },
  colours: { when: (p) => p.gg, label: () => '🎖️ Present colours to a regiment', hint: 'As the King\'s representative at the head of the forces',
    run: (ctx, p, o) => { bump(o, 2); return `On the parade square you presented new colours to a regiment and took the salute${p.cc === 'CA' ? ' as Commander-in-Chief' : ''}.`; } },
  credentials: { when: (p, y) => p.gg && y >= (p.cc === 'CA' ? 1927 : 1940), label: () => '📨 Receive ambassadors\' credentials', hint: 'A morning of letters of credence',
    run: (ctx, p, o, y) => { recog(ctx.state, 1); return `Four new ambassadors presented their letters of credence to you at ${p.house(y)}.`; } },
  stateVisit: { when: (p, y) => p.gg && y >= 1971, label: () => '✈️ Make a state visit abroad', hint: 'Standing · costly',
    run: (ctx, p, o) => { bump(o, 1); recog(ctx.state, 3); vrOf(o).expenses += 2; ctx.stat('stress', 3); return 'A state visit abroad on the government\'s advice: a wreath, a banquet, a trade delegation behind you.'; } },
  mercy: { when: (p) => p.gg || p.id === 'au_governor', label: () => '🕊️ Prerogative of mercy (on advice)', hint: 'A pardon your ministers recommend',
    run: (ctx, p, o) => { const r = sideRng(ctx.state, 41); if (r.chance(0.2)) { bump(o, -3); return 'On your ministers\' advice you granted a pardon. The victim\'s family went to the papers.'; } bump(o, 1); return 'On your ministers\' advice you exercised the royal prerogative of mercy for a man wrongly convicted decades ago.'; } },
  awards: { when: (p, y) => p.id === 'ca_gg' && y >= 1937, label: () => '📚 Present the Governor General\'s Awards', hint: 'Writers and artists, at Rideau Hall',
    run: (ctx, p, o, y) => { bump(o, 1); ctx.stat('happiness', 2); return `You presented the Governor General's Literary Awards${y >= 1992 ? ' and the Performing Arts Awards' : ''}.`; } },
};
export const dutiesNow = (state, post = viceRegalPost(state)) => (post ? Object.entries(DUTIES).filter(([, d]) => d.when(post, currentYear(state))) : []);

/* ------------------------------------------------------------------ */
/* Matters of advice: one a year at most                               */
/* ------------------------------------------------------------------ */

const ADVICE = {
  swearIn: (p, y) => ({ title: 'Ministers to Swear In', text: `${cap(p.adviser)} brings a list of new ministers to be sworn in at ${p.house(y)}. You know something about one of them.`,
    options: [{ id: 'swear', label: '✍️ Swear them in' }, { id: 'warn', label: '🗣️ Swear them in — and warn privately', hint: 'The right to be consulted, to encourage and to warn' }] }),
  dissolve: (p, y) => ({ title: 'A Request to Dissolve', text: `${cap(p.adviser)}, short of a majority, advises you to dissolve the house for an early election.${p.cc === 'CA' && p.gg && y > 1926 ? ' In 1926 Lord Byng refused Mackenzie King a dissolution; King won the election that followed, and the refusal has shadowed the office since.' : ''}`,
    options: [{ id: 'grant', label: '✍️ Dissolve, on advice' }, { id: 'refuse', label: '🚫 Refuse, and send for the Leader of the Opposition', hint: 'A reserved power — and a storm' }] }),
  hung: (p) => ({ title: 'No Majority', text: `The election left no party with a majority. By convention ${p.adviser.replace(/^the /, 'the sitting ')} may meet the house first; the largest party says it should govern.`,
    options: [{ id: 'incumbent', label: '🏛️ Let the sitting government meet the house', hint: 'The convention' }, { id: 'largest', label: '🤝 Commission the largest party\'s leader' }] }),
};
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function adviceYear(ctx, post, rng) {
  const { state } = ctx;
  if (state.prompts.some((x) => String(x.type).startsWith('viceRegalDuties.')) || !rng.chance(0.6)) return;
  const id = rng.pick(Object.keys(ADVICE));
  const a = ADVICE[id](post, currentYear(state));
  ctx.prompt({ type: 'viceRegalDuties.advice', icon: NATIONAL_OFFICES[post.id]?.icon ?? '👑', title: a.title, text: `${post.name} · approval ${state.politics.office.approval}%\n${a.text}`, options: a.options, data: { id } });
}

/* ------------------------------------------------------------------ */
/* The year                                                            */
/* ------------------------------------------------------------------ */

function install(ctx, post, o) {
  const { state } = ctx;
  const y = currentYear(state);
  vrOf(o).installed = true;
  ctx.log(`You were sworn in as ${post.name} and moved into ${post.house(y)}${post.gg ? `: ${sovereign(state, post.cc) ?? 'the Crown'}'s representative` : ''}. The guard of honour gave the vice-regal salute.`, NATIONAL_OFFICES[post.id]?.icon ?? '👑', 'milestone');
  // Ex officio: the Governor-General heads the realm's own order.
  const tier = post.id === 'ca_gg' && y >= 1967 ? ['CA', 'cc'] : post.id === 'au_gg' && y >= 1975 ? ['AU', 'ac'] : null;
  const t = tier && ORDERS[tier[0]]?.tiers.find((x) => x.id === tier[1]);
  if (t && !state.honors.some((h) => h.id === `order.${tier[0]}.${t.id}`)) {
    award(ctx, tier[0], t);
    ctx.log(`As ${post.name} you are Chancellor and Principal Companion of ${realmOrder(tier[0], y)}.`, '🎗️', 'honor');
  }
}

/** A republic proclaimed in this world: its first (and later) presidents, NPCs, for the card. */
function republicHead(ctx, rng) {
  const { state } = ctx;
  const cc = state.character.countryId ?? 'US';
  if (!state.world?.republics?.[cc]) return;
  const id = `${cc.toLowerCase()}_republicPresident`;
  if (!NATIONAL_OFFICES[id] || state.politics?.office?.id === id) return;
  state.world.headsOfState ??= {};
  const h = state.world.headsOfState[cc];
  const y = currentYear(state);
  if (h && y < h.until) return;
  const n = randomName(rng, rng.chance(0.5) ? 'male' : 'female');
  state.world.headsOfState[cc] = { name: `${n.firstName} ${n.lastName}`, since: y, until: y + (NATIONAL_OFFICES[id].term || 5) };
  ctx.log(`Parliament chose ${n.firstName} ${n.lastName} as President of the Republic.`, '🏛️', 'muted');
}

export const ViceRegalDutiesModule = {
  id: 'viceRegalDuties',
  // Before the legislature's session (33.5): last year's bills are cleared off the desk first.
  order: 33.4,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive) return;
    const rng = sideRng(state);
    clearDesk(ctx, rng);
    republicHead(ctx, rng);
    const post = viceRegalPost(state);
    if (!post) return;
    const o = state.politics.office;
    const v = vrOf(o);
    if (!v.installed) install(ctx, post, o);
    if (v.patronages.length) bump(o, Math.min(3, Math.ceil(v.patronages.length / 2)));
    // Government House spending: it runs up, and fades.
    if (v.expenses >= 6 && rng.chance(0.35) && !state.prompts.some((x) => x.type === 'viceRegalDuties.expenses')) {
      ctx.prompt({ type: 'viceRegalDuties.expenses', icon: '🧾', title: 'Questions About Expenses', text: `The auditor has asked about the cost of entertaining and travel at ${post.house(currentYear(state))}. The papers have the receipts.`,
        options: [{ id: 'repay', label: '💸 Repay what looks excessive', hint: 'Your own money' }, { id: 'defend', label: '🛡️ Defend it: the office has duties' }] });
    } else adviceYear(ctx, post, rng);
    v.expenses = Math.max(0, Math.round(v.expenses * 0.5 * 10) / 10);
  },
  actions: {
    /** A duty of the office (arg: its id), once a year. */
    duty(ctx, id) {
      const { state } = ctx;
      const post = viceRegalPost(state);
      const d = DUTIES[id];
      if (!post || !d || !d.when(post, currentYear(state))) return ctx.toast('Not one of your duties.', 'warn');
      if (yearlyCount(state, `viceRegalDuties.${id}`)) return ctx.toast('Done this year.', 'warn');
      const text = d.run(ctx, post, state.politics.office, currentYear(state));
      if (!text) return ctx.toast('Nothing more to take on.', 'warn');
      bumpYearly(state, `viceRegalDuties.${id}`);
      return ctx.log(text, d.label(post, currentYear(state)).split(' ')[0], 'good');
    },
    /** Royal Assent to one bill (arg: bill id) or, with no arg, to all on the desk. */
    assent(ctx, billId) {
      const { state } = ctx;
      const bills = billId ? [deskBill(state, billId)].filter(Boolean) : billsOnDesk(state).filter((b) => deskBill(state, b.id));
      if (!bills.length) return ctx.toast('No bills on your desk.', 'warn');
      for (const b of bills) assent(ctx, b);
      return undefined;
    },
    /** Reserve a bill for the King's pleasure (or, in a province, the Governor General's). */
    reserve(ctx, billId) {
      const { state } = ctx;
      const post = viceRegalPost(state);
      const b = deskBill(state, billId);
      if (!post || !b) return ctx.toast('No such bill on your desk.', 'warn');
      const y = currentYear(state);
      const live = reserveIsLive(post.id, y);
      const o = state.politics.office;
      b.stage = 'reserved';
      b.reserveAge = state.character.age;
      b.reserveLive = live;
      b.reservedTo = post.id === 'ca_lg' ? 'the Governor General in Council' : post.id === 'au_governor' ? `${sovereign(state, post.cc) ?? 'the Crown'} on British advice` : live ? `${sovereign(state, post.cc) ?? 'the Crown'} in Council, in London` : `${sovereign(state, post.cc) ?? 'the Crown'}, on ministers' advice`;
      b.outcome = `reserved for ${b.reservedTo}`;
      bump(o, live ? -2 : -12);
      recog(state, live ? 2 : 6);
      ctx.log(`You reserved ${billTitle(b)} for ${b.reservedTo}.${live ? ' A recognised, if rare, step: the answer comes next year.' : ` ${PRECEDENT[post.id]} Your ministers are furious.`}`, LAWS[b.lawId]?.icon ?? '📮', live ? 'warn' : 'bad');
      if (!live && sideRng(state, 53).chance(0.35)) recall(ctx, post, 'reserving a bill against advice');
      return undefined;
    },
    /** Refuse Royal Assent: the bill dies. */
    refuse(ctx, billId) {
      const { state } = ctx;
      const post = viceRegalPost(state);
      const b = deskBill(state, billId);
      if (!post || !b) return ctx.toast('No such bill on your desk.', 'warn');
      const live = reserveIsLive(post.id, currentYear(state));
      const o = state.politics.office;
      finishBill(ctx, b, 'dead', 'refused Royal Assent by you');
      bump(o, live ? -5 : -25);
      recog(state, live ? 3 : 10);
      ctx.log(`You refused Royal Assent to ${billTitle(b)}.${live ? ' Rare, but within the powers of the day.' : ` ${PRECEDENT[post.id]} A constitutional crisis: the government says you have defied the elected house.`}`, '🚫', 'bad');
      if (!live && sideRng(state, 59).chance(0.6)) recall(ctx, post, 'refusing Royal Assent');
      return undefined;
    },
  },
  resolvers: {
    advice(ctx, data, optionId) {
      const { state } = ctx;
      const post = viceRegalPost(state);
      if (!post) return undefined;
      const o = state.politics.office;
      const rng = sideRng(state, 67);
      if (optionId === 'warn') {
        recog(state, 2);
        if (rng.chance(0.2)) { bump(o, -3); return ctx.log('Your private warning was leaked to the press. Government House "does not comment on conversations with ministers".', '🗣️', 'warn'); }
        return ctx.log('You swore them in, and said your piece in private. The minister was moved within the year.', '🗣️', 'good');
      }
      if (optionId === 'refuse') {
        bump(o, -10);
        recog(state, 8);
        ctx.log('You refused the dissolution and sent for the Leader of the Opposition. Whatever happens next, the history books will name you.', '⚖️', 'bad');
        if (rng.chance(0.4)) recall(ctx, post, 'refusing a dissolution');
        return undefined;
      }
      if (optionId === 'largest') { bump(o, -2); recog(state, 2); return ctx.log('You commissioned the largest party\'s leader. The sitting government called it a breach of convention.', '🤝', 'warn'); }
      bump(o, 1);
      return ctx.log({ swear: 'You swore in the new ministers.', grant: 'On advice, you dissolved the house. The writs went out.', incumbent: 'The sitting government met the house, as convention has it.' }[optionId] ?? 'You acted on advice.', '✍️', 'info');
    },
    expenses(ctx, data, optionId) {
      const { state } = ctx;
      const o = state.politics?.office;
      if (!o) return undefined;
      if (optionId === 'repay') {
        ctx.spend(ctx.today(25000), 'Repaid Government House expenses', { allowDebt: true });
        bump(o, -3);
        vrOf(o).expenses = 0;
        return ctx.log('You repaid the disputed sums and published your travel. The story died in a week.', '💸', 'info');
      }
      bump(o, -8);
      state.politics.scandals = (state.politics.scandals ?? 0) + 1;
      return ctx.log('You defended the spending. The auditor\'s report called it "a culture of entitlement" at Government House.', '🧾', 'bad');
    },
  },
};
