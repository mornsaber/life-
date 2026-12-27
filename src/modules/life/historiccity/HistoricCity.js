/**
 * Living in one of the great cities in its famous decades: Victorian London, Belle Époque
 * Paris, Weimar Berlin, Shanghai between the wars and Jazz Age New York (the data is
 * historiccity/CityData.js).
 *
 *   Your district  picked from your class (life/ClassOfTheDay.js classNow): a Whitechapel lodging
 *                  house or Mayfair, a Kreuzberg courtyard or the Kurfürstendamm; Black New
 *                  Yorkers are kept to Harlem by the colour line. You can move up (a removal and
 *                  a dearer rent every year you live above your means) or down. A slum that is
 *                  cleared (St Giles, the Old Nichol) moves you on.
 *   The year       the city's public events on their dates, in your log; and the choices that
 *                  mattered: the Great Exhibition, Eiffel's tower, the Kapp general strike, the
 *                  May Thirtieth strike, the Battle of Shanghai, buying on margin in 1928.
 *   Its dangers    crime and sickness, by how poor your district is.
 *   The scene      the music hall, bohemian Montmartre, the Berlin cabaret, the Shanghai dance
 *                  halls, the Harlem jazz clubs: join it, and the nights are yours (for a price).
 *
 * Not here: the money of the inflation (economy/MoneyShocks.js), the speakeasy trade
 * (crime/DryYears.js), the Commune (world/WorldEpisodes.js), cholera's own odds
 * (health/PeriodHealth.js), the metro opening (transit/TransitHistory.js).
 *
 * state.historicCity = { city, district, since, scene, seen: { [year]: 1 }, moments: {}, flags: {}, log: [{ y, icon, text }] }
 * Its own random stream.
 */
import { Random } from '../../../core/Random.js';
import { yearlyCount, bumpYearly, isIncarcerated, dependant } from '../../../core/State.js';
import { yearNow } from '../../world/Eras.js';
import { classNow } from '../ClassOfTheDay.js';
import { africanDescent } from '../../people/Ancestry.js';
import { changeRegion } from '../Regions.js';
import { CITIES, MOMENTS, TIER_LABEL } from './CityData.js';

const sideRng = (state, salt = 0) => new Random(((state.world?.seed ?? 1) * 52361 + state.character.age * 1031 + 0x4c17 + salt) >>> 0);
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const cc = (state) => state.character.countryId ?? 'US';

/** Rent above your means, a year, per tier (today's dollars). And the removal itself. */
export const PREMIUM = 1500;
export const REMOVAL = 600;

/** The city you live in, if it's one of these and in its span. */
export function cityHere(state) {
  const id = state.character.regionId;
  const c = CITIES[id];
  if (!c || c.country !== cc(state)) return null;
  const y = yearNow(state);
  return y >= c.from && y <= c.to ? { id, ...c } : null;
}

const blackNY = (state, city) => city.id === 'nyc' && africanDescent(state);
const dated = (d, y) => (d.from == null || y >= d.from) && (d.until == null || y <= d.until);

/** The districts open to you in this tier and year. */
export function districtsAt(state, city, tier, y = yearNow(state)) {
  const all = city.districts.filter((d) => d.tier === tier && dated(d, y));
  // Approximation: the colour line in 1920s New York kept Black tenants to Harlem; we keep the
  // other districts closed to them, and Harlem's own to Black New Yorkers.
  if (city.id !== 'nyc') return all;
  const black = blackNY(state, city);
  return all.filter((d) => Boolean(d.black) === black);
}

function pickDistrict(state, city, tier, y = yearNow(state)) {
  for (let t = tier; t >= 0; t -= 1) {
    const ds = districtsAt(state, city, t, y);
    if (ds.length) return ds[hash(`${state.lifeId}:${city.id}:${t}`) % ds.length];
  }
  return city.districts[0];
}

/** Where your class would put you: 0 the slums … 3 the rich. */
export function baseTier(state) {
  // A child lives in the family's class.
  if (state.character.age < 16 || dependant(state)) {
    const w = state.people?.wealth;
    return w === 'upper' ? 3 : w === 'middle' ? 2 : w === 'poor' ? 0 : 1;
  }
  const k = classNow(state);
  if (k === 'upper') return 3;
  if (k === 'middle') return 2;
  if (k === 'lowerMiddle') return 1;
  const cash = state.finances?.cash ?? 0;
  // Working class with no work and nothing put by, or in debt: the slums.
  return cash < 0 || (!state.career?.job && cash <= 0) ? 0 : 1;
}

export const historicCityOf = (state) => (state.historicCity?.city === state.character.regionId ? state.historicCity : null);
export function districtOf(state) {
  const hc = historicCityOf(state);
  const city = cityHere(state);
  if (!hc || !city) return null;
  return city.districts.find((d) => d.id === hc.district) ?? null;
}

function ensure(state) {
  const city = cityHere(state);
  if (!city) return null;
  if (state.historicCity?.city !== city.id) {
    const d = pickDistrict(state, city, baseTier(state));
    state.historicCity = { city: city.id, district: d.id, since: yearNow(state), scene: false, seen: {}, moments: {}, flags: {}, log: [] };
  }
  return state.historicCity;
}

const note = (hc, y, icon, text) => { hc.log.push({ y, icon, text }); if (hc.log.length > 30) hc.log.shift(); };
const lineFits = (l, y) => (typeof l === 'string' ? true : y >= l[0] && y <= l[1]);
const lineText = (l) => (typeof l === 'string' ? l : l[2]);

/** The scene is open this year? */
export const sceneOpen = (city, y) => Boolean(city?.scene) && (city.scene.from == null || y >= city.scene.from) && (city.scene.until == null || y <= city.scene.until);

/** Can you move up or down this year? { ok, reason, cost, to } */
export function moveCheck(state, dir, today = (n) => n) {
  const city = cityHere(state);
  const hc = historicCityOf(state);
  const d = districtOf(state);
  if (!city || !hc || !d) return { ok: false, reason: 'Not here' };
  if (state.character.age < 16 || dependant(state)) return { ok: false, reason: 'You live where your family lives' };
  if (yearlyCount(state, 'historicCity.move')) return { ok: false, reason: 'You moved this year' };
  const tier = d.tier + (dir === 'up' ? 1 : -1);
  if (tier < 0 || tier > 3) return { ok: false, reason: dir === 'up' ? 'There is nowhere grander' : 'There is nowhere cheaper' };
  const to = districtsAt(state, city, tier);
  if (!to.length) return { ok: false, reason: city.id === 'nyc' && blackNY(state, city) ? 'Landlords there won\'t rent to you' : 'Nowhere to go' };
  const above = Math.max(0, tier - baseTier(state));
  const cost = today(REMOVAL + above * PREMIUM);
  if (dir === 'up' && (state.finances?.cash ?? 0) < cost) return { ok: false, reason: 'You can\'t afford the rent', cost };
  return { ok: true, cost, to: to[hash(`${state.lifeId}:${city.id}:${tier}`) % to.length], tier };
}

function moveTo(ctx, hc, d, text) {
  hc.district = d.id;
  note(hc, yearNow(ctx.state), '🚚', text);
  ctx.log(text, '🚚', 'info');
}

function events(ctx, city, hc, y) {
  if (hc.seen[y] || ctx.state.character.age < 6) return;
  hc.seen[y] = 1;
  (city.events[y] ?? []).forEach(([icon, text], i) => {
    note(hc, y, icon, text);
    ctx.log(text, icon, 'info');
    if (i === 0) ctx.emit('news:story', { tier: 'local', headline: text.split(/[.:;]/)[0], weight: 4, icon });
  });
}

function dangers(ctx, city, hc, d, y, rng) {
  const { state } = ctx;
  if (state.character.age < 10) return;
  if (rng.chance([0.12, 0.08, 0.04, 0.03][d.tier])) {
    const lost = ctx.today(rng.int(20, 160));
    if (ctx.spend(lost, 'Robbed in the street')) {
      const text = `A thief had your purse in ${d.name}. (The talk is of ${city.crime(y, d.tier)}.)`;
      note(hc, y, '👛', text);
      ctx.log(text, '👛', 'warn');
    }
  }
  if (rng.chance([0.1, 0.06, 0.03, 0.02][d.tier])) {
    ctx.stat('health', -rng.int(2, 6));
    const text = `Sickness in the house: ${city.disease(y, d.tier)}.`;
    note(hc, y, '🤒', text);
    ctx.log(text, '🤒', 'warn');
  }
}

function scene(ctx, city, hc, y, rng) {
  if (!hc.scene) return;
  if (!sceneOpen(city, y)) {
    hc.scene = false;
    const text = city.scene.ends ?? `The days of ${city.scene.name} are over.`;
    note(hc, y, city.scene.icon, text);
    return ctx.log(text, city.scene.icon, 'warn');
  }
  ctx.stat('happiness', 3);
  ctx.stat('health', -1);
  ctx.spend(ctx.today(400), `Nights out: ${city.scene.name}`, { allowDebt: true });
  const lines = city.scene.lines.filter((l) => lineFits(l, y));
  if (lines.length && rng.chance(0.4)) {
    const text = lineText(rng.pick(lines));
    note(hc, y, city.scene.icon, text);
    ctx.log(text, city.scene.icon, 'good');
  }
}

/** Living above your means costs a dearer rent every year; your fortunes can also move you. */
function rentAndDrift(ctx, city, hc, d, y) {
  const { state } = ctx;
  if (state.character.age < 16 || dependant(state)) {
    // A child lives where the family lives: follow the household's class.
    const want = pickDistrict(state, city, baseTier(state), y);
    if (want.tier !== d.tier || !dated(d, y)) hc.district = want.id;
    return;
  }
  const base = baseTier(state);
  if (!dated(d, y)) {
    const to = pickDistrict(state, city, d.tier, y);
    return moveTo(ctx, hc, to, `${d.name[0].toUpperCase()}${d.name.slice(1)} is being pulled down; you found rooms in ${to.name}.`);
  }
  if (base >= d.tier + 2) {
    const to = pickDistrict(state, city, base - 1, y);
    if (to.tier > d.tier) return moveTo(ctx, hc, to, `With money in your pocket at last, you left ${d.name} for ${to.name}.`);
  }
  const above = d.tier - base;
  if (above > 0) {
    if ((state.finances?.cash ?? 0) < 0 && above >= 1) {
      const to = pickDistrict(state, city, base, y);
      if (to.tier < d.tier) return moveTo(ctx, hc, to, `You couldn't keep up the rent in ${d.name}; you took rooms in ${to.name}.`);
    }
    ctx.spend(ctx.today(above * PREMIUM), `Rent in ${d.name}`, { allowDebt: true });
  }
}

function moments(ctx, city, hc, y) {
  const { state } = ctx;
  const key = `${city.id}:${y}`;
  const m = MOMENTS[key];
  if (state.prompts.some((p) => p.type?.startsWith('historicCity.'))) return;
  // The bill for 1928 comes in October 1929.
  if (city.id === 'nyc' && y === 1929 && hc.flags.margin && !hc.flags.called) {
    hc.flags.called = true;
    ctx.spend(ctx.today(1500), 'Margin call', { allowDebt: true });
    ctx.stat('happiness', -10);
    ctx.stat('stress', 10);
    const text = 'The margin call came on Black Tuesday. Everything you put in the market was gone, and you owed the broker besides.';
    note(hc, y, '📉', text);
    ctx.log(text, '📉', 'bad');
  }
  if (!m || hc.moments[key] || state.character.age < (m.minAge ?? 10)) return;
  hc.moments[key] = 'asked';
  ctx.prompt({ type: 'historicCity.moment', icon: m.icon, title: m.title, text: m.text, data: { key }, options: m.options.map((o) => ({ id: o.id, label: o.label, ...(o.cost ? { hint: 'It costs' } : {}) })) });
}

function tick(ctx) {
  const { state } = ctx;
  if (!state.character.alive || isIncarcerated(state)) return;
  const city = cityHere(state);
  if (!city) return;
  const hc = ensure(state);
  const y = yearNow(state);
  const rng = sideRng(state);
  let d = districtOf(state) ?? pickDistrict(state, city, baseTier(state), y);
  hc.district = d.id;
  rentAndDrift(ctx, city, hc, d, y);
  d = districtOf(state) ?? d;
  events(ctx, city, hc, y);
  dangers(ctx, city, hc, d, y, rng);
  scene(ctx, city, hc, y, rng);
  moments(ctx, city, hc, y);
}

const SHANGHAI_FRONT = ['strawHuts', 'zhabei', 'hongkew', 'nanshi', 'yangshupu'];

export const HistoricCityResolvers = {
  moment(ctx, data, optionId) {
    const { state } = ctx;
    const m = MOMENTS[data.key];
    const o = m?.options.find((x) => x.id === optionId);
    const hc = historicCityOf(state);
    if (!o || !hc) return;
    hc.moments[data.key] = optionId;
    const y = yearNow(state);
    if (o.cost) ctx.spend(ctx.today(o.cost), m.title, { allowDebt: true });
    for (const [k, v] of Object.entries(o.stats ?? {})) ctx.stat(k, v);
    if (o.flag) hc.flags[o.flag] = true;
    note(hc, y, m.icon, o.log);
    ctx.log(o.log, m.icon, 'info');
    const rng = sideRng(state, 7);
    if (o.safe && SHANGHAI_FRONT.includes(hc.district)) {
      const city = cityHere(state);
      const to = city?.districts.find((x) => x.id === 'tingzijian');
      if (to) hc.district = to.id;
    }
    if (o.risk && SHANGHAI_FRONT.includes(hc.district) && rng.chance(o.risk)) {
      ctx.stat('health', -15);
      ctx.spend(ctx.today(2000), 'Lost in the bombing', { allowDebt: false });
      const text = 'A shell hit the lane. You were dug out alive; the house was not.';
      note(hc, y, '💥', text);
      ctx.log(text, '💥', 'bad');
    }
    // Approximation: the government went to Chongqing; Chengdu, Sichuan's capital, is the game's
    // nearest city in the interior.
    if (o.leave) changeRegion(ctx, 'chengdu', 'You fled the war to the interior.', { voluntary: true });
  },
};

function move(ctx, dir) {
  const { state } = ctx;
  const chk = moveCheck(state, dir === 'down' ? 'down' : 'up', ctx.today);
  if (!chk.ok) return ctx.toast?.(chk.reason, 'warn');
  const hc = historicCityOf(state);
  const from = districtOf(state);
  bumpYearly(state, 'historicCity.move');
  ctx.spend(ctx.today(REMOVAL), 'Removal', { allowDebt: dir === 'down' });
  if (dir === 'down') ctx.stat('happiness', -3);
  else ctx.stat('happiness', 4);
  moveTo(ctx, hc, chk.to, dir === 'down' ? `You gave up ${from.name} for cheaper rooms in ${chk.to.name}.` : `You moved up in the world: from ${from.name} to ${chk.to.name}.`);
}

function joinScene(ctx) {
  const { state } = ctx;
  const city = cityHere(state);
  const hc = historicCityOf(state);
  const y = yearNow(state);
  if (!city || !hc) return;
  if (hc.scene) {
    hc.scene = false;
    note(hc, y, city.scene.icon, `You gave up ${city.scene.name} and started going to bed at a sensible hour.`);
    return ctx.log(`You gave up ${city.scene.name}.`, city.scene.icon, 'info');
  }
  if (state.character.age < 16 || !sceneOpen(city, y)) return;
  hc.scene = true;
  ctx.stat('happiness', 4);
  note(hc, y, city.scene.icon, city.scene.join);
  ctx.log(city.scene.join, city.scene.icon, 'good');
}

/** For the card: the city as it is this year. */
export function cityPicture(state) {
  const city = cityHere(state);
  const hc = historicCityOf(state);
  const d = districtOf(state);
  if (!city || !hc || !d) return null;
  const y = yearNow(state);
  return {
    city, hc, district: d, year: y,
    classLabel: TIER_LABEL[d.tier],
    phase: city.phase(y),
    jobs: city.jobs[d.tier],
    nightlife: city.nightlife(y, blackNY(state, city)),
    transport: city.transport(y),
    crime: city.crime(y, d.tier),
    disease: city.disease(y, d.tier),
    sceneOpen: sceneOpen(city, y),
  };
}

export const HistoricCityModule = {
  id: 'historicCity',
  order: 44.7,
  onAgeUp: tick,
  resolvers: HistoricCityResolvers,
  actions: { move, scene: joinScene },
};
