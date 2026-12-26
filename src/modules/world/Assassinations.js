/**
 * Assassinations as lived moments: the day a president, a prime minister, a king or a Mahatma
 * was killed, as it reached you (the data, with its dates and sources of the day:
 * AssassinationData.js).
 *
 *   Hearing it     where you were (at school, at work, at home, in barracks, in a cell) and how the
 *                  news came, by what the house owned (homeGadgets): the town crier's day of a
 *                  mail coach or a newspaper extra, the wireless breaking into its programme, the
 *                  television newsflash, a phone's news alert.
 *   Taking it      by who you were: a Sikh in Delhi in 1984, a Black family in 1865 or 1968,
 *                  a Jew in the Pale in 1881, a Catholic in 1963, a Korean in 1909.
 *   Mourning       the national day of mourning, schools and offices shut, the funeral.
 *   Aftermath      the riots, the pogroms, the manhunt, the war it set off, where they reached you.
 *   Your job       police, protection officers, intelligence, the press, soldiers and politicians
 *                  each get the line their trade lived.
 *   One choice     for some: stand by the funeral train, light a candle in Rabin Square, leave
 *                  the Pale for America.
 *
 * Abroad (JFK everywhere, Gandhi in Britain, Sarajevo across Europe) you only hear it, and the
 * press and the intelligence services work it.
 * Where an existing episode already asks about it (Palme, November 1984) this adds the hearing,
 * the mourning and the job, never a second question; Kennedy's four days of television are told
 * here, and hometech/Screens.js is told it has been.
 *
 * state.assassinations = { seen: { [id]: year } }; each is also written to state.lived for the Era tab.
 * Its own random stream, so the rest of the year rolls as it always did.
 */
import { Random } from '../../core/Random.js';
import { yearNow, PRESENT } from './Eras.js';
import { REGIONS } from '../life/Regions.js';
import { onProtection } from '../publicsafety/ProtectionDuty.js';
import { arrive } from './Migration.js';
import { ASSASSINATIONS } from './AssassinationData.js';

export { ASSASSINATIONS };
const cc = (state) => state.character?.countryId ?? 'US';
const rngOf = (state, salt) => new Random((((state.world?.seed ?? 1) * 40503) ^ (yearNow(state) * 977 + state.character.age * 131 + salt)) >>> 0);
const has = (state, id) => Boolean(state.homeGadgets?.owned?.[id]);
const ensure = (state) => { const a = (state.assassinations ??= { seen: {} }); a.seen ??= {}; return a; };
const prof = (state) => String(state.career?.job?.professionId ?? '').replace(/^[a-z]{2}_/, '');
const ANGLO_WIRELESS = ['GB', 'IE', 'AU', 'NZ', 'IN', 'PK', 'LK', 'ZA'];
const US_WORDS = ['US', 'CA'];
const val = (v, s) => (typeof v === 'function' ? v(s) : v);

/** Your trade, as far as an assassination is concerned. */
export function tradeOf(state) {
  if (onProtection(state)) return 'protect';
  const p = prof(state);
  if (/^(caseOfficer|sigint|intelligence|counterintel|fbi)$/.test(p)) return 'intel';
  if (/police|sheriff|constab|gendarm|carabin|trooper/i.test(p) || state.police?.unit) return 'police';
  if (p === 'journalism' || /broadcast|newsAnchor|correspondent/.test(p)) return 'press';
  if (state.military?.service && !state.military.service.honorary) return 'soldier';
  if (state.politics?.office || state.legislature?.seat) return 'politics';
  return null;
}

/** Where you were when it came, at the hour it broke. */
function setting(state, hour) {
  const age = state.character.age;
  if (state.legal?.incarceration) return 'prison';
  if (state.military?.service && !state.military.service.honorary) return 'barracks';
  if (hour !== 'day' && hour !== 'morning') return 'home';
  if (age >= 6 && age < 17 && yearNow(state) >= 1880) return 'school';
  if (state.career?.job && age >= 16) return 'work';
  return 'home';
}

/** How the news reached the house. */
function medium(state, y) {
  if (y >= 2008 && has(state, 'smartphone')) return 'phone';
  if (y >= 1950 && has(state, 'television')) return 'tv';
  if (y >= 1922 && has(state, 'wireless')) return 'radio';
  const r = REGIONS[state.character.regionId];
  const rural = !r || ['Rural', 'Small town'].includes(r.type);
  if (rural) return 'word';
  if (y >= 1960) return 'street';
  if (y >= 1930) return 'neighbour';
  return y >= 1850 ? 'paper' : 'street';
}

/** The sentence you heard it in: where you were, and how. */
export function heardLine(state, ev, abroad = false) {
  const y = ev.y;
  const age = state.character.age;
  const f = ev.flash.replace(/^./, (c) => c.toUpperCase());
  if (age < 7) return `You were small, and remember only the grown-ups' faces when the news came: ${ev.flash}.`;
  const set = setting(state, ev.hour);
  const wireless = ANGLO_WIRELESS.includes(cc(state)) && y < 1970 ? 'wireless' : 'radio';
  const us = US_WORDS.includes(cc(state));
  const m = medium(state, y);
  if (set === 'prison') return `In prison, the news went along the landings from cell to cell: ${ev.flash}.`;
  if (set === 'barracks') return `On the base, the men were called together and told: ${ev.flash}.`;
  if (set === 'school') return `At school, ${us ? 'the principal' : 'the head'} came into the classroom and told you all: ${ev.flash}.${y >= 1950 && !abroad ? ' You were sent home early.' : ''}`;
  if (set === 'work') {
    if (y >= 2000) return `At work, everyone's phones and screens lit up at once: ${ev.flash}.`;
    if (y >= 1955) return `At work, somebody came round with a transistor radio: ${ev.flash}. Nobody did any more work that day.`;
    if (y >= 1922) return `At work, the news went round from the office ${wireless}: ${ev.flash}.`;
    return `At work, a man came in with the newspaper's special edition: ${ev.flash}.`;
  }
  const woke = ev.hour === 'night';
  if (m === 'phone') return `${woke ? 'You woke to' : 'Your phone lit up with'} a news alert: ${ev.flash}.`;
  if (m === 'tv') return !abroad && ev.media?.tv ? `${f}. ${ev.media.tv}` : `${woke ? 'You woke to it on the television' : 'The television broke into its programmes with a newsflash'}: ${ev.flash}.`;
  if (m === 'radio') return !abroad && ev.media?.radio ? `${f}. ${ev.media.radio}` : `${woke ? `You woke to it on the ${wireless}` : `The ${wireless} broke into its programme`}: ${ev.flash}.`;
  if (m === 'neighbour') return `A neighbour shouted it over the fence from his ${wireless}: ${ev.flash}.`;
  if (m === 'paper') return `${y >= 1880 ? 'The newsboys were crying a special edition in the street' : 'The telegraph brought it, and the newspaper pinned a bulletin in its window'}: ${ev.flash}.`;
  if (m === 'street') return y >= 1960 ? `You heard it first from a neighbour on the stairs, and then from every radio in the street: ${ev.flash}.` : `The news ran through the streets by morning: ${ev.flash}.`;
  return `The news came ${y < 1850 ? 'by the mail coach, days late' : y < 1910 ? 'from town, days late' : y < 1960 ? 'from town' : 'from the radio in the village shop'}: ${ev.flash}.`;
}

/** The events of this year that reach you here: [event, abroad?]. */
export function eventsFor(state, y = yearNow(state)) {
  const c = cc(state);
  return ASSASSINATIONS.filter((e) => e.y === y && (!e.needs || e.needs(state)))
    .map((e) => (e.where.includes(c) ? [e, false] : e.abroad === 'all' || e.abroad?.includes(c) ? [e, true] : null))
    .filter(Boolean);
}

function record(state, ev, text) {
  (state.lived ??= []).push({ id: `assassination.${ev.id}`, year: ev.y, text, icon: ev.icon });
}

function live(ctx, ev, abroad) {
  const { state } = ctx;
  const a = ensure(state);
  a.seen[ev.id] = ev.y;
  const age = state.character.age;
  ctx.emit('news:story', { tier: abroad ? 'world' : 'national', headline: ev.head, weight: abroad ? 7 : 10, icon: ev.icon });
  // Kennedy's four days of television: told here, so Screens.js need not tell it again.
  const screen = ev.cover?.screens;
  const told = screen && state.screens?.seen?.[screen];
  let heard = heardLine(state, ev, abroad);
  if (told && ev.media?.tv) heard = heard.replace(` ${ev.media.tv}`, '');
  ctx.log(heard, ev.icon, 'info');
  if (screen && !abroad) ((state.screens ??= { seen: {}, social: null }).seen ??= {})[screen] = ev.y;
  record(state, ev, ev.head);
  const trade = age >= 16 ? tradeOf(state) : null;
  if (abroad) {
    ctx.stat('happiness', ev.abroad === 'all' && ev.grief >= 4 ? -1 : 0);
    if (trade === 'press') ctx.log(`On the foreign desk, you cleared the front page for it and worked the wires all night.`, '📰', 'info');
    if (trade === 'intel') ctx.log('At work, everyone was asked the same thing by morning: who was behind it, and what happens next.', '🕶️', 'info');
    return;
  }
  // How you took it.
  const r = age >= 7 ? ev.react?.(state) : null;
  const [rText, rMood] = Array.isArray(r) ? r : [r, null];
  if (rText) ctx.log(rText, ev.icon, rMood != null && rMood > 0 ? 'good' : 'info');
  ctx.stat('happiness', rMood ?? -(ev.grief ?? 2));
  if ((ev.grief ?? 2) >= 3) ctx.stat('stress', 2);
  const mourn = val(ev.mourn, state);
  if (mourn && age >= 5) ctx.log(mourn, '🕯️', 'info');
  const after = val(ev.after, state);
  if (after && age >= 10) ctx.log(after, '📰', 'info');
  const line = trade ? val(ev.jobs?.[trade], state) : null;
  if (line) {
    ctx.log(line, { police: '🚓', protect: '🕴️', intel: '🕶️', press: '📰', soldier: '🪖', politics: '🏛️' }[trade], 'info');
    ctx.stat('stress', trade === 'protect' || trade === 'police' ? 5 : 3);
    // The story of a career, or the day a career's whole purpose failed.
    if (state.career?.job) ctx.emit('career:adjust', { performance: trade === 'press' ? 4 : trade === 'protect' ? -3 : 1 });
  }
  // The one choice, if this one has it and this life is placed for it.
  const ask = ev.ask && !ev.cover?.episode && age >= 8 && ev.ask.when(state) && !state.prompts.some((p) => p.type?.startsWith('assassinations.'));
  if (ask) {
    ctx.prompt({
      type: 'assassinations.ask', icon: ev.icon, title: ev.ask.title, text: ev.ask.text, data: { id: ev.id },
      options: ev.ask.options.filter((o) => !o.if || o.if(state)).map((o) => ({ id: o.id, label: o.label, ...(o.hint ? { hint: o.hint } : {}) })),
    });
  }
}

export const AssassinationsModule = {
  id: 'assassinations',
  order: 33.4,
  init(state) { ensure(state); },
  onAgeUp(ctx) {
    const { state } = ctx;
    const y = yearNow(state);
    if (!state.character.alive || y > PRESENT || state.character.age < 4) return;
    const a = ensure(state);
    const rng = rngOf(state, 0xa55);
    for (const [ev, abroad] of eventsFor(state, y)) {
      if (a.seen[ev.id]) continue;
      // Abroad, a world event reaches most households, not every one.
      if (abroad && !rng.chance(ev.abroad === 'all' ? 0.9 : 0.6)) { a.seen[ev.id] = y; continue; }
      live(ctx, ev, abroad);
    }
  },
  resolvers: {
    ask(ctx, data, optionId) {
      const ev = ASSASSINATIONS.find((e) => e.id === data.id);
      const o = ev?.ask?.options.find((x) => x.id === optionId);
      if (!o) return;
      const { state } = ctx;
      const ef = o.effect;
      for (const [k, v] of Object.entries(ef.stats ?? {})) ctx.stat(k, v);
      ctx.log(ef.log, ef.icon ?? ev.icon, 'info');
      (state.lived ??= []).push({ id: `assassination.${ev.id}.${o.id}`, year: yearNow(state), text: ef.log, icon: ef.icon ?? ev.icon, option: o.id });
      if (ef.risk && rngOf(state, 0x7e1).chance(ef.risk[0])) {
        ctx.log(ef.risk[1], '⚠️', 'bad');
        for (const [k, v] of Object.entries(ef.risk[2] ?? {})) ctx.stat(k, v);
      }
      if (ef.emigrate) arrive(ctx, ef.emigrate, { reason: 'Emigrated' });
    },
  },
};
