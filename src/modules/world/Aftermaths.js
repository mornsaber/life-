/**
 * The long afterwards: history coming back, years later, to people who lived through it.
 *
 *   The Kindertransport child's search through the Red Cross (1945–47); the hidden child who
 *   finds the family that hid them and names them to Yad Vashem; the survivor's visit home after
 *   1989. The guest worker offered money to leave (1983), Solingen (1993), and children who are
 *   German at last (2000). The bracero who stayed, and the amnesty of 1986. The Great Migration:
 *   funerals back South, and the return South (from the 1990s). Pardons and apologies for gay
 *   men (Germany 2017, the Turing law 2017, the State Department 2017). Compensation for the
 *   sterilised (Sweden 1999, North Carolina 2013, Japan 2019, the Czech Republic 2021). Recognition
 *   of the Holodomor (2006). The silicosis settlement for the mine workers (2018).
 *
 * state.aftermaths = { seen: {} }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { arrive } from './Migration.js';
import { COUNTRIES } from './Countries.js';
import { changeRegion, regionsIn } from '../life/Regions.js';
import { personDies } from '../people/PeopleEngine.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 6733) ^ (state.character.age * 457 + 0xaf + salt)) >>> 0);
const ensure = (state) => (state.aftermaths ??= { seen: {} });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('aftermaths.'));
const once = (state, k) => { const s = ensure(state); if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };
const SOUTH_CITIES = ['atlanta', 'charlotte', 'nashville', 'raleigh'];

function shoah(ctx, rng) {
  const { state } = ctx;
  const s = state.shoah;
  const y = yearNow(state);
  if (!s) return false;
  if (s.kinder && y >= 1945 && y <= 1947 && once(state, 'redCross')) {
    ctx.prompt({ type: 'aftermaths.search', icon: '✉️', title: 'The Red Cross Lists', text: 'The war is over. The Red Cross tracing service has lists of survivors pinned up in a hall in London, and a form for the missing. Your parents\' letters stopped in 1942.',
      options: [{ id: 'search', label: '🔎 Fill in the form', hint: 'And wait' }, { id: 'no', label: '🏠 Not yet', hint: 'You can\'t bear to' }], data: {} });
    return true;
  }
  if ((s.hidden?.survived || s.helped) && y >= 1960 && y <= 1995 && state.character.age >= 25 && rng.chance(0.05) && once(state, 'yadVashem')) {
    ctx.log(s.helped ? 'A letter from Jerusalem: the child you hid has found you, and asked Yad Vashem to honour you. You protested that anyone would have done it. Most didn\'t.' : 'You found the family who hid you, old now, and wrote to Yad Vashem. They were named Righteous Among the Nations; you planted their tree together.', '🌳', 'milestone');
    ctx.stat('happiness', 6);
    return true;
  }
  if ((s.liberated || s.hidden?.survived) && y >= 1990 && y <= 2005 && state.character.age < 85 && rng.chance(0.08) && once(state, 'goHome')) {
    ctx.log('You went back to your town for the first time since the war. The synagogue is a warehouse. A woman at your old door said she had always wondered who lived there before.', '🏚️', 'info');
    ctx.stat('happiness', -3);
    return true;
  }
  return false;
}

function contract(ctx, rng) {
  const { state } = ctx;
  const c = state.contract;
  const y = yearNow(state);
  if (!c?.stayed) return false;
  if (c.id === 'gastarbeiter' && cc(state) === 'DE') {
    if (y === 1984 && !pending(state) && once(state, 'rueckkehr')) {
      ctx.prompt({ type: 'aftermaths.rueckkehr', icon: '🧳', title: 'Money to Leave', text: 'The Return Assistance Act: 10,500 marks, and a child allowance on top, to any guest worker who goes home for good this year. Your pension contributions paid out, too.',
        options: [{ id: 'stay', label: '🏠 Stay', hint: 'The children were born here' }, { id: 'go', label: `🧳 Take it and go home to ${COUNTRIES[c.home]?.name ?? 'your country'}`, hint: 'The house in the village is finished' }], data: { home: c.home } });
      return true;
    }
    if (y === 1993 && c.home === 'TR' && once(state, 'solingen')) { ctx.log('Solingen, 29 May: neo-Nazis set fire to a Turkish family\'s house. Five women and girls died. You stood at the vigil, thirty years in this country.', '🕯️', 'bad'); ctx.stat('happiness', -6); return true; }
    if (y === 2000 && once(state, 'citizenship')) { ctx.log('The new citizenship law: children born here are German. Your grandchildren have two passports; you still have one.', '🪪', 'info'); return true; }
  }
  if (c.id === 'bracero' && y === 1987 && !pending(state) && once(state, 'irca')) {
    ctx.prompt({ type: 'aftermaths.amnesty', icon: '🪪', title: 'The Amnesty', text: 'The Immigration Reform and Control Act: anyone here without papers since before 1982 can apply for legal residence. The forms ask where you have lived and worked.',
      options: [{ id: 'apply', label: '📝 Apply', hint: 'Come out of the shadows' }, { id: 'no', label: '🤐 Don\'t trust it', hint: 'It might be a trap' }], data: { to: c.to } });
    return true;
  }
  if (c.id === 'mines' && y >= 2019 && once(state, 'silicosis')) {
    ctx.earn(ctx.today(4000), 'Silicosis settlement (the gold mines)');
    ctx.log('The gold-mining companies settled the silicosis class action: compensation for the men who breathed the dust. Many who were owed it were already dead.', '⚖️', 'info');
    return true;
  }
  return false;
}

function migration(ctx, rng) {
  const { state } = ctx;
  const m = state.hardTimes?.migrated;
  const y = yearNow(state);
  if (!m || m === 'stayed') return false;
  if (rng.chance(0.05) && once(state, `funeral${Math.floor(y / 15)}`)) {
    ctx.log('Back South on the train for a funeral: the church, the fried chicken, the cousins who stayed, and the "colored" waiting room at the depot that you had forgotten.', '⛪', 'info');
    return true;
  }
  if (y >= 1990 && state.character.age >= 55 && !pending(state) && rng.chance(0.06) && once(state, 'returnSouth')) {
    ctx.prompt({ type: 'aftermaths.south', icon: '🌳', title: 'Going Back South', text: 'Your children are moving to Atlanta, like a lot of people now: the jobs, the weather, the family land. They want you to come.',
      options: [{ id: 'go', label: '🚗 Go back South', hint: 'Full circle' }, { id: 'stay', label: '🏙️ Stay up North', hint: 'This is home now' }], data: {} });
    return true;
  }
  return false;
}

function amends(ctx, rng) {
  const { state } = ctx;
  const y = yearNow(state);
  const c = cc(state);
  const convicted = (state.legal?.record ?? []).filter((r) => r.offenseId === 'grossIndecency' && !r.pardoned);
  if (convicted.length && ((c === 'DE' && y >= 2017) || (c === 'GB' && y >= 2017)) && once(state, 'pardon')) {
    for (const r of convicted) r.pardoned = true;
    if (c === 'DE') ctx.earn(ctx.today(3500), 'Compensation for a §175 conviction');
    ctx.log(c === 'DE' ? 'The Bundestag annulled the convictions under Paragraph 175 and offered compensation: €3,000, and €1,500 for each year in prison. An apology, of sorts, fifty years late.' : 'The "Turing law": a posthumous pardon for the dead, and for the living a disregard on application. Your conviction is wiped.', '📜', 'good');
    return true;
  }
  if (c === 'US' && y === 2017 && state.privateLives?.seen?.lavenderScare && once(state, 'stateApology')) {
    ctx.log('January 2017: the Secretary of State apologised for the Lavender Scare purges. You read it twice.', '📜', 'good');
    return true;
  }
  const ster = state.institutions?.seen?.sterilised;
  const comp = { SE: [1999, 22000], US: [2013, 20000], JP: [2019, 30000], CZ: [2021, 13000] }[c];
  if (ster && comp && y >= comp[0] && once(state, 'sterilisationComp')) {
    ctx.earn(ctx.today(comp[1]), 'Compensation for forced sterilisation');
    ctx.log('The state has admitted what was done to you and offers compensation. You had to prove it with papers they had mostly destroyed.', '⚖️', 'info');
    return true;
  }
  if (c === 'UA' && y === 2006 && state.hardTimes?.famine?.holodomor && once(state, 'holodomor')) {
    ctx.log('The Rada recognised the Holodomor as a genocide. You lit a candle in the window on the fourth Saturday of November, as you had every year in secret.', '🕯️', 'info');
    return true;
  }
  return false;
}

export const AftermathsModule = {
  id: 'aftermaths',
  order: 15.1,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const rng = rngOf(state);
    if (shoah(ctx, rng) || contract(ctx, rng) || migration(ctx, rng)) return;
    amends(ctx, rng);
  },
  resolvers: {
    search(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'search') return ctx.log('You put it off. It was easier not to know for a while.', '🏠', 'info');
      const parents = (state.people?.list ?? []).filter((p) => ['mother', 'father'].includes(p.relation) && p.alive !== false);
      const rng = rngOf(state, 1);
      const alive = parents.find(() => rng.chance(0.08));
      for (const p of parents) {
        if (p === alive) continue;
        delete p.away;
        personDies(ctx, p, 'murdered in the Holocaust (the Red Cross reply)');
      }
      if (alive) {
        delete alive.away;
        ctx.stat('happiness', 15);
        return ctx.log(`A telegram: ${alive.firstName} is alive, in a DP camp in Bavaria. You met on the platform at Liverpool Street, and did not recognise each other at first.`, '🚉', 'milestone');
      }
      return ctx.log('The Red Cross reply came after eleven months: deported, no further information. Later you found the transport list.', '✉️', 'bad');
    },
    rueckkehr(ctx, data, optionId) {
      if (optionId !== 'go') return ctx.log('You stayed. The money was not enough to undo thirty years.', '🏠', 'info');
      ctx.earn(ctx.today(9000), 'Return assistance (Rückkehrhilfe)');
      try { arrive(ctx, data.home, { reason: 'the return assistance programme' }); } catch { /* */ }
      return ctx.log('You went home with the money and the pension refund. In the village you were "the Almanci", the German.', '🧳', 'info');
    },
    amnesty(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId !== 'apply') return ctx.log('You didn\'t apply. You stayed in the shadows.', '🤐', 'warn');
      const res = state.migration?.residences?.[data.to ?? 'US'];
      if (res) Object.assign(res, { status: 'permanent', visa: 'resident', irregular: false, overstaySince: null });
      ctx.stat('happiness', 10);
      return ctx.log('A green card, after twenty years here. You drove to the border and back just to cross it legally.', '🪪', 'milestone');
    },
    south(ctx, data, optionId) {
      if (optionId !== 'go') return ctx.log('You stayed up North.', '🏙️', 'info');
      const to = regionsIn('US').find((r) => SOUTH_CITIES.includes(r.id));
      if (to) try { changeRegion(ctx, to.id, 'You moved back South, to be near the grandchildren.', { voluntary: true }); } catch { /* */ }
      return ctx.log('You went back South, full circle. The "colored" signs were long gone; the family land was still there.', '🌳', 'good');
    },
  },
};
