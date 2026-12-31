/**
 * Life under occupation, as a collaborator, a resister or a bystander, by country and year
 * (the occupations themselves are world/OccupationData.js): the papers and the curfew, the
 * soldier billeted in the front room, the requisitions, the forced-labour round-ups, the ration
 * and the black market, the informer and the reprisal; the occupier's job offer; and at the end
 * the liberation and the reckoning, which remembers what you did.
 *
 * What it adds to, rather than repeats: HomeFront.js (France's ration categories and the STO,
 * the Dutch onderduikers, Denmark's October crossing, Norway's teachers, the Channel Islands'
 * wirelesses and deportations), Resistance.js (the named resistance campaigns: joining one here
 * hands you to it, and counts as resisting), Shoah.js (the persecuted: its people are left to
 * it), Unfreedom.js (the Baltic deportations), HardTimes.js (the Hunger Winter) and the one-off
 * episodes (the Fall of Singapore, Bataan, the Greek famine, the invasion of Kuwait, Iraq 2003).
 *
 * The Second World War's occupations follow this world's war: only if its occupier was among
 * the Axis and the war came, and with no liberation if the Axis won. The postwar Allied
 * occupations need an Axis defeat. Its own random stream.
 *
 * state.occupation = { under: { [id]: year }, freed: { [id]: year }, seen: {}, st: { [id]: { c, r } },
 *   served: { [id]: title }, flags: {}, muslim, group }
 */
import { Random } from '../../core/Random.js';
import { yearNow, colonyHere } from './Eras.js';
import { warIn } from './War.js';
import { arrive } from './Migration.js';
import { changeRegion } from '../life/Regions.js';
import { wageScale } from '../economy/EraEconomy.js';
import { groupHere } from '../people/Ancestry.js';
import { TRADITIONS } from '../community/Religions.js';
import { persecutedAsJew } from '../community/FaithOfTheDay.js';
import { CAMPAIGNS, askCampaign } from './Resistance.js';
import { OCCUPATIONS, ZONE_NAME } from './OccupationData.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 7187) ^ (state.character.age * 853 + 0x0cc + salt)) >>> 0);
const ensure = (state) => (state.occupation ??= { under: {}, freed: {}, seen: {}, st: {}, served: {}, flags: {} });
const sum = (state, today) => Math.round(today * wageScale(state));
const hap = (s, id) => Boolean(s.era?.events?.[id]);
const region = (state) => String(state.character.regionId ?? '');
const BUSY = ['occupation.', 'homeFront.', 'resistance.', 'shoah.'];
const busy = (state) => state.prompts.some((p) => BUSY.some((b) => p.type?.startsWith(b)));
const BY_ID = Object.fromEntries(OCCUPATIONS.map((o) => [o.id, o]));

/** Where an occupation applies: its countries and, if it lists them, its regions. */
function placed(state, o) {
  if (!o.cc.includes(cc(state))) return false;
  if (o.regions && !o.regions.includes(region(state))) return false;
  if (o.notRegions?.includes(region(state))) return false;
  return true;
}

/** Whether this world's history brought this occupation about at all (its dates aside). */
function gateOpen(state, o) {
  const rec = state.era?.events?.ww2;
  switch (o.gate) {
    case 'axis': {
      if (rec?.axis && !rec.axis.includes(o.by)) return false;
      if (warIn(state, o.warOf ?? cc(state))?.id === 'ww2') return true;
      if (rec && (rec.ended == null || rec.axisWon)) return true;
      return Boolean(o.pre && !rec && hap(state, o.pre));
    }
    case 'post': return Boolean(rec && rec.ended != null && !rec.axisWon && (rec.axis ?? [o.of]).includes(o.of));
    case 'colony': return colonyHere(state)?.ruler === o.by;
    case 'soviet': return colonyHere(state)?.ruler === 'RU';
    default: return true;
  }
}
/**
 * No end is coming, whatever the date says: the Axis won; the empire that rules here has not
 * fallen (the Soviet Union, Japan's colonies); or the occupier that came next never came.
 */
function neverFreed(state, o) {
  if (o.gate === 'axis') return Boolean(state.era?.events?.ww2?.axisWon);
  if (o.next) {
    const n = BY_ID[o.next];
    const rec = state.era?.events?.ww2;
    return !(state.occupation?.freed?.[o.id] || gateOpen(state, n) || (rec && rec.year <= o.to && (rec.axis ?? [n.by]).includes(n.by)));
  }
  return (o.gate === 'soviet' || o.gate === 'colony') && gateOpen(state, o);
}

/** The occupation you are living under this year, if any. */
export function occupationHere(state) {
  if (!state.era && !state.world) return null;
  const y = yearNow(state);
  for (const o of OCCUPATIONS) {
    if (!placed(state, o) || y < o.from) continue;
    if ((y < o.to || neverFreed(state, o)) && gateOpen(state, o)) return o;
  }
  return null;
}

/** The zone you are in, for the occupations divided into zones. */
export const zoneOf = (state, o) => (o?.zones ? o.zones[region(state)] ?? null : null);

/** How you lived it: 'collab', 'resist' or 'bystander'. Joining a resistance campaign during it counts. */
export function stanceIn(state, id) {
  const s = ensure(state);
  const o = BY_ID[id];
  const t = s.st[id] ?? { c: 0, r: 0 };
  const joined = Object.entries(state.resistance?.joined ?? {}).some(([cid, y]) => o && y >= o.from && y <= o.to && CAMPAIGNS[cid]?.where.some((c) => o.cc.includes(c)));
  const hid = state.homeFront?.hid && o && state.homeFront.hid >= o.from && state.homeFront.hid <= o.to;
  const r = t.r + (joined ? 2 : 0) + (hid ? 2 : 0);
  if (s.served[id] || t.c >= 2) return t.c >= r ? 'collab' : 'resist';
  return r >= 1 ? 'resist' : 'bystander';
}

/* ------------------------------------------------------------------ */
/* Effects                                                             */
/* ------------------------------------------------------------------ */

function apply(ctx, o, eff, rng) {
  const { state } = ctx;
  if (!eff) return;
  const s = ensure(state);
  const st = (s.st[o.id] ??= { c: 0, r: 0 });
  if (eff.joinCampaign) {
    const c = CAMPAIGNS[eff.joinCampaign];
    if (c && !state.resistance?.joined?.[eff.joinCampaign]) askCampaign(ctx, eff.joinCampaign, c);
    return;
  }
  if (eff.c) st.c += eff.c;
  if (eff.r) st.r += eff.r;
  if (eff.joined) { const r = (state.resistance ??= { joined: {} }); r.joined[eff.joined] = yearNow(state); r.asked = { ...(r.asked ?? {}), [eff.joined]: yearNow(state) }; }
  if (eff.flag) s.flags[eff.flag] = yearNow(state);
  if (eff.resign && state.career?.job) ctx.emit('career:resign', { reason: eff.resign });
  if (eff.risk && rng.chance(eff.risk[0])) {
    const [, text, out = {}] = eff.risk;
    if (out.die) return ctx.die(out.die);
    if (out.arrest) ctx.emit('legal:offense', { offenseId: 'antiState', context: o.name, caught: true, evidence: 0.85 });
    for (const [k, v] of Object.entries(out.stats ?? { stress: 12 })) ctx.stat(k, v);
    if (eff.t) ctx.log(eff.t, eff.i, eff.k);
    return ctx.log(text, '⛓️', 'bad');
  }
  for (const [k, v] of Object.entries(eff.stats ?? {})) ctx.stat(k, v);
  if (eff.earn) ctx.earn(sum(state, eff.earn), o.name);
  if (eff.spend) ctx.spend(sum(state, eff.spend), o.name, { allowDebt: true });
  if (eff.move) { try { changeRegion(ctx, eff.move, eff.t, { voluntary: false }); } catch { /* */ } }
  if (eff.emigrate) { try { arrive(ctx, eff.emigrate, { visa: 'refugee', reason: o.name }); } catch { /* */ } }
  if (eff.t) ctx.log(eff.t, eff.i ?? '•', eff.k ?? 'info');
}

/* ------------------------------------------------------------------ */
/* The specials of an occupation                                       */
/* ------------------------------------------------------------------ */

function fits(state, sp, y) {
  const a = state.character.age;
  if (sp.y && (y < sp.y[0] || y > sp.y[1])) return false;
  if (sp.age && (a < sp.age[0] || a > sp.age[1])) return false;
  if (sp.cc && !sp.cc.includes(cc(state))) return false;
  if (sp.regions && !sp.regions.includes(region(state))) return false;
  if (sp.notRegions?.includes(region(state))) return false;
  if (sp.gender === 'female' && state.character.gender !== 'female') return false;
  if (sp.gender === 'male' && state.character.gender === 'female') return false;
  return !sp.test || sp.test(state);
}

function special(ctx, o, list, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  for (const sp of list ?? []) {
    const key = `${o.id}.${sp.k}`;
    if (s.seen[key] || !fits(state, sp, y)) continue;
    if (sp.p != null && !rng.chance(sp.p)) continue;
    s.seen[key] = y;
    if (sp.prompt) {
      ctx.prompt({
        type: 'occupation.choice', icon: sp.prompt.icon, title: sp.prompt.title, text: sp.prompt.text,
        options: sp.prompt.opts.map(([id, label, hint, , tone]) => ({ id, label, hint, ...(tone ? { tone } : {}) })),
        data: { occ: o.id, k: sp.k, kind: 'special', after: list === o.after },
      });
      return true;
    }
    if (sp.log) ctx.log(...sp.log);
    if (sp.eff) apply(ctx, o, sp.eff, rng);
    return true;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* The ordinary years                                                   */
/* ------------------------------------------------------------------ */

const KINDS = ['papers', 'curfew', 'ration', 'requisition', 'black', 'billet', 'informer', 'labour', 'reprisal', 'money'];

function generic(ctx, o, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const a = state.character.age;
  const open = KINDS.filter((k) => o[k] && !s.seen[`${o.id}.${k}`]);
  if (!open.length || !rng.chance(0.65)) return false;
  const k = rng.pick(open);
  // Children see the shortages, not the offers.
  if (a < 14 && !['ration', 'curfew', 'reprisal', 'requisition'].includes(k)) return false;
  s.seen[`${o.id}.${k}`] = y;
  if (k === 'labour') {
    const [text, who, ages, free] = o.labour;
    const female = state.character.gender === 'female';
    if (a < ages[0] || a > ages[1] || (who === 'men' && female) || (who === 'women' && !female)) return false;
    if (free) {
      ctx.prompt({ type: 'occupation.choice', icon: '🧱', title: 'Work', text, options: [
        { id: 'cross', label: '🚌 Take the work across the line', hint: 'Better pay; the permit can be taken away' },
        { id: 'local', label: '🏠 Work at home', hint: 'Less money, no checkpoint' },
      ], data: { occ: o.id, k, kind: 'generic' } });
      return true;
    }
    if (who === 'women') { ctx.stat('fitness', 3); ctx.stat('stress', 4); ctx.earn(sum(state, 2500), o.name); return void ctx.log(text, '🧱', 'warn') ?? true; }
    ctx.prompt({ type: 'occupation.choice', icon: '🚛', title: 'Forced Labour', text, options: [
      { id: 'go', label: '🚛 Go', hint: 'Far from home, and the bombs' },
      { id: 'hide', label: '🕳️ Hide', hint: 'False papers, a barn, the risk', tone: 'danger' },
    ], data: { occ: o.id, k, kind: 'generic' } });
    return true;
  }
  if (k === 'billet') {
    ctx.prompt({ type: 'occupation.choice', icon: '🪖', title: 'Billeted', text: o.billet, options: [
      { id: 'civil', label: '☕ Be civil', hint: 'He is a person. The neighbours will notice.' },
      { id: 'silence', label: '🤐 The silence of the sea', hint: 'Say nothing, ever' },
      { id: 'listen', label: '👂 Listen, and pass on what he lets slip', hint: 'To the people who need it', tone: 'danger' },
    ], data: { occ: o.id, k, kind: 'generic' } });
    return true;
  }
  if (k === 'black') {
    ctx.prompt({ type: 'occupation.choice', icon: '🥩', title: 'The Black Market', text: o.black, options: [
      { id: 'buy', label: '🛒 Buy, for the family', hint: 'It costs a fortune' },
      { id: 'sell', label: '💰 Deal in it', hint: 'Fortunes are made; so are arrests', tone: 'danger' },
      { id: 'none', label: '🎫 Live on the ration', hint: 'And go hungry' },
    ], data: { occ: o.id, k, kind: 'generic' } });
    return true;
  }
  if (k === 'informer') {
    ctx.prompt({ type: 'occupation.choice', icon: '👁️', title: 'Informers', text: `${o.informer} You know something about a neighbour that the authorities would pay to know.`, options: [
      { id: 'inform', label: '💰 Tell them', hint: 'Money, favour, and a name on a list' },
      { id: 'warn', label: '🤫 Warn the neighbour', hint: 'If you are seen...', tone: 'danger' },
      { id: 'silent', label: '🤐 Keep it to yourself', hint: 'See nothing, say nothing' },
    ], data: { occ: o.id, k, kind: 'generic' } });
    return true;
  }
  const icon = { papers: '🪪', curfew: '🌙', ration: '🎫', requisition: '📦', reprisal: '🕯️', money: '💸' }[k];
  ctx.log(o[k], icon, k === 'reprisal' || k === 'requisition' ? 'bad' : 'warn');
  if (k === 'papers' || k === 'curfew') ctx.stat('stress', 3);
  if (k === 'ration') ctx.stat('health', -3);
  if (k === 'reprisal') ctx.stat('stress', 8);
  if (k === 'requisition' && a >= 18) ctx.spend(sum(state, 1200), `Requisitioned by ${o.name}`, { allowDebt: true });
  return true;
}

/** The occupier's job offer: once per occupation. */
function offer(ctx, o, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const a = state.character.age;
  const key = `${o.id}.offer`;
  if (!o.collab?.length || s.seen[key] || a < 18 || a > 60 || y <= o.from || state.legal?.incarceration) return false;
  const female = state.character.gender === 'female';
  const fit = o.collab.filter((c) => (!c.minYear || y >= c.minYear) && !(c.gender === 'male' && female));
  if (!fit.length || !rng.chance(0.3)) return false;
  s.seen[key] = y;
  const c = rng.pick(fit);
  ctx.prompt({
    type: 'occupation.choice', icon: '📝', title: `An Offer from ${c.title.replace(/^(a|an|the) /, '').replace(/^./, (m) => m.toUpperCase())}`,
    text: `${c.text} There is no other work like it, and your family has to eat. People will remember who took it.`,
    options: [
      { id: 'take', label: '✍️ Take it', hint: c.grave ? 'You will be doing the occupier\'s work, with a gun' : 'A wage, rations, papers that open doors', ...(c.grave ? { tone: 'danger' } : {}) },
      { id: 'refuse', label: '🙅 Refuse', hint: 'Hunger, and maybe a note in a file' },
    ],
    data: { occ: o.id, k: 'offer', kind: 'offer', title: c.title, pay: c.pay, grave: Boolean(c.grave) },
  });
  return true;
}

/** The end: liberation (or another occupier), and the reckoning. */
function liberation(ctx, o, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  s.freed[o.id] = y;
  if (s.servedJob === o.id) s.servedJob = null;
  if (o.liberation) ctx.log(o.liberation, o.handover ? '🚩' : '🕊️', o.handover ? 'warn' : 'milestone');
  if (!o.handover) ctx.stat('happiness', 8);
  if (!o.reckon?.bystander) return true;
  const stance = stanceIn(state, o.id);
  if (stance === 'collab' && o.reckon.collab) {
    const [, prison, death] = o.reckon.collab;
    if (o.reckon.flee || prison > 0) {
      ctx.prompt({
        type: 'occupation.choice', icon: '⚖️', title: 'The Reckoning', text: `${o.reckon.collab[0]}`,
        options: [
          { id: 'face', label: '⚖️ Stay and face it', hint: prison >= 0.3 ? 'The courts, and the crowd' : 'The neighbours, mostly' },
          ...(o.reckon.flee ? [{ id: 'flee', label: '🧳 Run', hint: 'Abroad, for good', tone: 'danger' }] : []),
          { id: 'lie', label: '🎭 Say you were secretly helping the other side', hint: 'Plenty did', tone: 'danger' },
        ],
        data: { occ: o.id, k: 'reckon', kind: 'reckon', prison, death },
      });
      return true;
    }
    ctx.log(o.reckon.collab[0], '⚖️', 'warn');
    ctx.stat('happiness', -4);
    return true;
  }
  if (stance === 'resist') { ctx.stat('happiness', 6); return void ctx.log(o.reckon.resist, '🎖️', 'good') ?? true; }
  ctx.log(o.reckon.bystander, '🕊️', 'info');
  return true;
}

function tick(ctx) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const rng = rngOf(state);
  s.group = groupHere(state);
  s.muslim = TRADITIONS[state.community?.upbringing ?? state.community?.faith?.traditionId]?.group === 'Muslim';
  for (const o of OCCUPATIONS) {
    if (!placed(state, o) || y < o.from) continue;
    // Over: told once, to those who lived it, in the year it ended or the few after.
    if (y >= o.to && !neverFreed(state, o)) {
      if (s.under[o.id] && !s.freed[o.id] && y <= o.to + 2) return liberation(ctx, o, rng);
      if (s.under[o.id] && special(ctx, o, o.after, rng)) return true;
      continue;
    }
    if (!gateOpen(state, o)) continue;
    // Living under it this year.
    if (!s.under[o.id]) {
      s.under[o.id] = y;
      const zone = zoneOf(state, o);
      if (o.arrive) ctx.log(`${o.arrive}${zone ? ` You are in ${ZONE_NAME[zone]}.` : ''}`, '🚩', 'warn');
      special(ctx, o, o.specials, rng);
      return true;
    }
    if (s.served[o.id] && state.occupation.servedJob === o.id) ctx.earn(sum(state, o.collab.find((c) => c.title === s.served[o.id])?.pay ?? 15000), s.served[o.id], { wage: true });
    return special(ctx, o, o.specials, rng) || offer(ctx, o, rng) || (!o.noGeneric && generic(ctx, o, rng));
  }
  return false;
}

export const OccupationModule = {
  id: 'occupation',
  order: 14.97,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.prompts || busy(state)) return;
    // The persecuted are Shoah.js's: their occupation is a different story.
    if (persecutedAsJew(state)) return;
    tick(ctx);
  },
  resolvers: {
    choice(ctx, data, optionId) {
      const { state } = ctx;
      const o = BY_ID[data.occ];
      if (!o) return undefined;
      const s = ensure(state);
      const st = (s.st[o.id] ??= { c: 0, r: 0 });
      const rng = rngOf(state, 3);
      if (data.kind === 'special') {
        const sp = (data.after ? o.after : o.specials)?.find((x) => x.k === data.k);
        const opt = sp?.prompt?.opts.find((x) => x[0] === optionId);
        return opt ? apply(ctx, o, opt[3], rng) : undefined;
      }
      if (data.kind === 'offer') {
        if (optionId !== 'take') { st.r += 0.5; return ctx.log('You turned it down. That winter the children went to bed hungry, and you told them why.', '🙅', 'info'); }
        s.served[o.id] = data.title;
        s.servedJob = o.id;
        st.c += data.grave ? 3 : 2;
        if (state.career?.job) ctx.emit('career:resign', { reason: `Went to work for ${data.title}` });
        ctx.earn(sum(state, data.pay), data.title, { wage: true });
        ctx.stat('happiness', -2);
        return ctx.log(`You went to work for ${data.title}. The wage was real, and so were the looks in the street.`, '📝', 'warn');
      }
      if (data.kind === 'reckon') {
        if (optionId === 'flee' && o.reckon.flee) {
          try { arrive(ctx, o.reckon.flee[0], { visa: 'refugee', reason: 'Fled the reckoning' }); } catch { /* */ }
          ctx.stat('happiness', -8);
          return ctx.log(o.reckon.flee[1], '🧳', 'warn');
        }
        if (optionId === 'lie' && rng.chance(0.5)) { ctx.stat('stress', 10); return ctx.log('You produced a story and two friends to back it. It held, more or less; but the people who knew never forgot.', '🎭', 'warn'); }
        if (data.death && rng.chance(data.death)) return ctx.die(`Killed in the reckoning after ${o.name}`);
        if (rng.chance(data.prison)) {
          ctx.emit('legal:offense', { offenseId: 'antiState', context: `Collaboration during ${o.name}`, caught: true, evidence: 0.9 });
          return ctx.log('You were tried for collaboration and convicted.', '⚖️', 'bad');
        }
        ctx.stat('happiness', -6);
        return ctx.log('You were not charged in the end. You lost your job and your friends, and moved where nobody knew you.', '⚖️', 'warn');
      }
      // The ordinary years' choices.
      switch (`${data.k}:${optionId}`) {
        case 'labour:cross': ctx.earn(sum(state, 9000), 'Day labour across the line', { informal: true }); ctx.stat('stress', 8); return ctx.log('Up at three, the queue at the checkpoint, the building site, home after dark. The money was twice what anyone paid at home, until the closure came and the permits were cancelled.', '🚌', 'warn');
        case 'labour:local': return ctx.log('You stayed and worked at home, for less.', '🏠', 'info');
        case 'labour:go': ctx.stat('stress', 10); ctx.stat('health', -6); if (rng.chance(0.04)) return ctx.die(`Died in forced labour during ${o.name}`); return ctx.log('You went. Months of it: barracks, watery soup, the air raids, and the long way home.', '🚛', 'bad');
        case 'labour:hide': st.r += 1; ctx.stat('stress', 12); if (rng.chance(0.15)) { ctx.stat('health', -10); return ctx.log('They found you at a check. You were sent anyway, to a punishment camp first.', '⛓️', 'bad'); } return ctx.log('You went into hiding: false papers, a farm, a space behind a wall when the patrols came.', '🕳️', 'warn');
        case 'billet:civil': st.c += 0.5; return ctx.log('You were civil. He brought chocolate for the children; the neighbours stopped greeting you.', '☕', 'info');
        case 'billet:silence': return ctx.log('You never said a word to him, not in a year. On the day he left, he bowed.', '🤐', 'info');
        case 'billet:listen': st.r += 1; if (rng.chance(0.12)) { ctx.emit('legal:offense', { offenseId: 'antiState', context: o.name, caught: true, evidence: 0.8 }); return ctx.log('A message was intercepted, and it led back to your house.', '⛓️', 'bad'); } return ctx.log('He talked; you listened, and a courier came by on Thursdays.', '👂', 'good');
        case 'black:buy': ctx.spend(sum(state, 2500), 'The black market', { allowDebt: true }); ctx.stat('health', 3); return ctx.log('You paid what they asked. The family ate.', '🛒', 'info');
        case 'black:sell': if (rng.chance(0.2)) { ctx.spend(sum(state, 3000), 'Fined for black-market dealing', { allowDebt: true }); ctx.stat('stress', 10); return ctx.log('You were caught with the goods, fined everything you had made, and lucky not to go to a camp.', '⛓️', 'bad'); } ctx.earn(sum(state, 9000), 'The black market', { informal: true }); return ctx.log('You dealt: a contact on the farms, a buyer in the city. You did very well, and people knew it.', '💰', 'warn');
        case 'black:none': ctx.stat('health', -4); return ctx.log('You lived on the ration. Everyone could count your ribs.', '🎫', 'info');
        case 'informer:inform': st.c += 2; s.flags.informer = yearNow(state); ctx.earn(sum(state, 1500), 'Informer\'s reward'); ctx.stat('happiness', -6); return ctx.log('You told them. The neighbour was taken away in the night. You did not look out of the window.', '💰', 'bad');
        case 'informer:warn': st.r += 1; if (rng.chance(0.1)) { ctx.stat('stress', 12); return ctx.log('You were seen. A visit, questions, and a warning you will not get twice.', '👁️', 'bad'); } return ctx.log('You warned them. By morning they had gone.', '🤫', 'good');
        default: return ctx.log('You saw nothing, and said nothing.', '🤐', 'info');
      }
    },
  },
};
