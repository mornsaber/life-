/**
 * Historical starts and loose history (world/Eras.js, world/History.js).
 *
 *   node tests/history.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { applicationEligibility } from '../src/modules/career/CareerEngine.js';
import { gigEligibility } from '../src/modules/career/GigWork.js';
import { regimeHere, regimeOf } from '../src/modules/world/Regimes.js';
import { yearNow, eraLayer, colonyHere, colonyStage, hasTech, PRESENT } from '../src/modules/world/Eras.js';
import { EVENTS, jimCrowHere, segregatedFrom } from '../src/modules/world/History.js';
import { universitiesIn } from '../src/modules/education/Universities.js';
import { crownOf } from '../src/modules/world/Crown.js';
import { automationRisk, longevityFactor, priceIndex, periodDollars } from '../src/modules/world/Eras.js';
import { professionsFor } from '../src/modules/career/JobTrees.js';
import { governsHere, reformsOpen } from '../src/modules/world/Reforms.js';
import { pursueEligibility } from '../src/modules/credentials/LicensingEngine.js';
import { schoolAccess } from '../src/modules/education/K12.js';
import { warMedals } from '../src/modules/military/WarMedals.js';
import { LEGISLATURES } from '../src/modules/politics/NationalOffices.js';
import { healthAll } from '../src/ui/views/HealthView.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { routesTo } from '../src/modules/world/Migration.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { fitsEra } from '../src/modules/world/Eras.js';
import { eligible } from '../src/core/Pools.js';
import { LIFE_EVENTS } from '../src/modules/life/LifeEvents.js';
import { eraFlag, START_ERAS, periodText } from '../src/modules/world/Eras.js';
import { startYearOf, eraYearOptions } from '../src/ui/Components.js';
import { periodCountryName as pcn, periodFlag as pflag } from '../src/modules/world/Eras.js';
import { sovereignIn as sovIn, regionStateAt as regionAt } from '../src/modules/world/HistoricalData.js';
import { euMemberIn as euMember } from '../src/modules/world/EuMembership.js';
import { causesNow as causesNowH } from '../src/modules/civic/Activism.js';
import { memberIn as natoIn, NATO_MEMBERS as NATO_LIST } from '../src/modules/content/packs/careers-intl-orgs.js';
import { COUNTRIES } from '../src/modules/world/Countries.js';
import { holySeeOf } from '../src/modules/world/HolySee.js';
import { currentYear } from '../src/core/State.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (opts, seed = 1) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ gender: 'male', ...opts });
  return { engine, state };
};
/** Age up `years`, answering every decision with its first non-dangerous option. */
function live(engine, state, years) {
  for (let y = 0; y < years && state.character.alive; y++) {
    for (let g = 0; g < 40 && state.prompts.length; g++) {
      const p = state.prompts[0];
      const o = p.options.filter((x) => !x.disabled);
      engine.resolvePrompt(p.id, (o.find((x) => x.tone !== 'danger') ?? o[0]).id);
    }
    engine.ageUp();
  }
}
const allText = (state) => state.log.flatMap((b) => b.entries.map((e) => e.text));

const tests = {
  'history\'s own independence causes: Swaraj in 1910 India, won the year this world frees it; the Singing Revolution with the Soviet collapse'() {
    const { state } = life({ countryId: 'IN', startYear: 1890 });
    state.character.age = 20;
    assert.ok(causesNowH(state, 1910).some(([id]) => id === 'indiaFree'));
    assert.ok(!causesNowH(life({ countryId: 'IN' }).state, PRESENT).some(([id]) => id === 'indiaFree'), 'won long ago');
    const ee = life({ countryId: 'EE', startYear: 1960 }).state;
    ee.era.events.sovietCollapse = { year: 1997 };
    assert.ok(causesNowH(ee, 1995).some(([id]) => id === 'singingRevolution'));
    assert.ok(!causesNowH(ee, 1998).some(([id]) => id === 'singingRevolution'), 'won in 1997 in this world');
  },
  'where the Wall never fell: a Soviet Estonia keeps the ruble and stays out of the EU and NATO; Leipzig stays in the GDR'() {
    const { engine, state } = life({ countryId: 'EE', startYear: 1975 });
    (state.era.skipped ??= []).push('sovietCollapse');
    state.character.age = 35;
    engine.hydrate(state);
    assert.equal(sovIn('EE', 2010), false);
    assert.equal(euMember('EE', 2010), false);
    assert.equal(euMember('PL', 2010), false, 'Poland is still in the bloc');
    assert.equal(natoIn(NATO_LIST, 'EE', 2010), false);
    assert.match(pcn(state, 'EE', 'Estonia'), /Soviet/);
    assert.equal(regionAt('leipzig', 2010)?.name, 'the German Democratic Republic (East Germany)');
    const late = life({ countryId: 'EE', startYear: 1975 });
    late.state.era.events.sovietCollapse = { year: 2000 };
    late.state.character.age = 35;
    late.engine.hydrate(late.state);
    assert.equal(sovIn('EE', 2005), true);
    assert.equal(euMember('EE', 2010), false, 'nine years late: 2013');
    assert.equal(euMember('EE', 2014), true);
    assert.equal(regionAt('leipzig', 1995)?.name, 'the German Democratic Republic (East Germany)');
    assert.equal(regionAt('leipzig', 2000)?.name ?? null, null, 'reunified');
    const today = life({ countryId: 'EE' });
    today.engine.hydrate(today.state);
    assert.equal(euMember('EE', 2010), true, 'our history, for a life begun today');
  },
  'history\'s breakups can come early, late or not at all; after our date they stand'() {
    const { engine, state } = life({ countryId: 'HR', startYear: 1975 });
    (state.era.skipped ??= []).push('yugoslaviaBreakup', 'velvetDivorce');
    state.character.birthYear = 1975; state.character.age = 25;
    engine.hydrate(state);
    assert.equal(pcn(state, 'HR', 'Croatia'), 'Yugoslavia', 'Yugoslavia held together');
    assert.equal(pflag(state, 'HR').id, 'yugoslavia');
    assert.equal(sovIn('HR', 2000), false, 'no independent Croatia in this world');
    const late = life({ countryId: 'SK', startYear: 1975 }).state;
    late.era.events.velvetDivorce = { year: 2003 };
    late.character.age = 25;
    assert.equal(pcn(late, 'SK', 'Slovakia'), 'Czechoslovakia', 'not yet, in 2000');
    late.character.age = 29;
    assert.notEqual(pcn(late, 'SK', 'Slovakia'), 'Czechoslovakia', 'split in 2003');
    const today = life({ countryId: 'HR', startYear: 2000 }).state;
    assert.equal(today.era.events.yugoslaviaBreakup?.year, 1991, 'a life begun in 2000 has our history behind it');
    assert.ok(today.era.events.sovietCollapse);
  },
  'a life started today has all of history behind it and nothing changes'() {
    const { engine, state } = life({ countryId: 'RU' });
    assert.equal(state.character.birthYear, PRESENT);
    // (The economy's crashes are the world model's: some worlds never have a tech bust.)
    assert.ok(Object.keys(EVENTS).filter((id) => !EVENTS[id].future && !EVENTS[id].econ && !EVENTS[id].war).every((id) => state.era.events[id]), 'every past event is behind it');
    assert.ok(Object.keys(EVENTS).filter((id) => EVENTS[id].future).every((id) => !state.era.events[id]), 'the future is ahead');
    assert.deepEqual(eraLayer(state), {});
    assert.doesNotMatch(regimeHere(state).name ?? '', /Soviet|Tsar/);
    state.character.age = 30;
    engine.hydrate(state);
    assert.ok(applicationEligibility(state, 'dataScience').reason !== "Doesn't exist yet (from about 2010)");
    assert.ok(hasTech(state, 'crypto'));
  },
  'a 1930 start: the past is seeded, the Depression still ahead'() {
    const { state } = life({ countryId: 'US', startYear: 1930, economy: 'historical' });
    assert.equal(yearNow(state), 1930);
    assert.ok(state.era.events.ww1?.ended, 'the Great War is over');
    assert.ok(state.era.events.fascismIT, 'Mussolini is in power');
    assert.equal(state.era.events.depression, undefined, 'the crash can still come');
    assert.equal(state.log[0].year, 1930);
  },
  'jobs open by year, some closed to women'() {
    const { engine, state } = life({ countryId: 'US', startYear: 1930, gender: 'female' });
    state.character.age = 22;
    engine.hydrate(state);
    assert.match(applicationEligibility(state, 'tech').reason, /Doesn't exist yet/);
    assert.match(applicationEligibility(state, 'ems').reason, /Doesn't exist yet/);
    assert.match(applicationEligibility(state, 'fire').reason, /Closed to women/);
    assert.equal(gigEligibility(state, 'rideshare').ok, false);
    assert.equal(hasTech(state, 'internet'), false);
    assert.ok(hasTech(state, 'radio'));
  },
  'Russia before and after the revolution; the Soviet layer over Ukraine'() {
    const { engine, state } = life({ countryId: 'RU', startYear: 1910 });
    assert.match(regimeHere(state).name, /Tsar/);
    live(engine, state, 30);
    assert.ok(state.era.events.russianRevolution, 'the revolution came');
    const y = state.era.events.russianRevolution.year;
    assert.ok(y >= EVENTS.russianRevolution.window[0] && y <= EVENTS.russianRevolution.window[1]);
    assert.match(regimeHere(state).name, /Soviet/);
    assert.equal(regimeHere(state).jobs, 'assigned');
    assert.match(regimeOf('UA').name, /Soviet republic/);
  },
  'a colony: foreign rule, then independence within its window'() {
    const { engine, state } = life({ countryId: 'KE', startYear: 1950 });
    assert.match(regimeHere(state).name, /Kenya Colony, ruled from London/);
    assert.equal(colonyHere(state).ruler, 'GB');
    live(engine, state, 17);
    assert.equal(colonyHere(state), null, 'independent by 1967');
    const since = state.era.colonies.KE.since;
    assert.ok(since >= 1959 && since <= 1966, `independence in ${since}`);
    assert.ok(allText(state).some((t) => /Independence!/.test(t)));
    assert.doesNotMatch(regimeHere(state).name ?? '', /Colony/);
  },
  'joining the movement earns the independence medal'() {
    const { engine, state } = life({ countryId: 'GH', startYear: 1930 }, 2);
    live(engine, state, 20);
    state.era.colonies.GH = { ...(state.era.colonies.GH ?? { done: [] }), joined: true, pressure: 4 };
    live(engine, state, 12);
    if (state.character.alive) assert.ok(state.honors.some((h) => h.id === 'independence.GH'), 'medal for the movement');
  },
  'every event fires inside its window, and a long life reads cleanly'() {
    for (const seed of [1, 2, 3]) {
      const { engine, state } = life({ countryId: 'GB', startYear: 1910 }, seed);
      live(engine, state, 75);
      for (const [id, e] of Object.entries(state.era.events)) {
        // (The economy's crashes come when the world model has them, not in a window.)
        if (e.past || e.emergent) continue;
        const [a, b] = EVENTS[id].window;
        assert.ok(e.year >= a && e.year <= b, `${id} in ${e.year}`);
      }
      for (const t of allText(state)) assert.doesNotMatch(t, /undefined|NaN|\[object/, t);
      const html = VIEWS.life(state, {});
      if (yearNow(state) <= PRESENT) assert.match(html, /The World in/);
    }
  },
  'the world wars come with drafts, and end'() {
    const { engine, state } = life({ countryId: 'GB', startYear: 1930, economy: 'historical' }, 4);
    live(engine, state, 25);
    const w = state.era.events.ww2;
    if (w) {
      assert.ok(w.ended, 'the war ended');
      assert.ok(state.world.history.some((h) => /Second World War/.test(h.name)), 'Britain fought it');
      assert.equal(Object.values(state.world.wars).filter((x) => x.id === 'ww2').length, 0, 'every front closed');
    } else assert.ok(state.era.skipped.includes('ww2') || !state.era.events.fascismDE);
  },
  'a colonial subject may settle in Britain until 1962'() {
    const { engine, state } = life({ countryId: 'KE', startYear: 1930 });
    state.character.age = 25;
    engine.hydrate(state);
    assert.ok(routesTo(state, 'GB').some((r) => r.kind === 'freeMovement' && /British subject/.test(r.label)), 'British subject');
    assert.ok(!routesTo(state, 'FR').some((r) => r.kind === 'freeMovement'), 'not French');
    state.character.age = 40; // 1970
    assert.ok(!routesTo(state, 'GB').some((r) => r.kind === 'freeMovement'), 'the door closed in 1962');
  },
  'the colonial service: open in a colony, handed over or wound up at independence'() {
    const { engine, state } = life({ countryId: 'KE', startYear: 1930 }, 3);
    live(engine, state, 22);
    const ctx = engine.context();
    if (!colonyHere(state)) return; // independence came very early in this world
    assert.ok(applicationEligibility(state, 'colonialService').ok || /Needs/.test(applicationEligibility(state, 'colonialService').reason));
    const p = getProfession('colonialService');
    hire(ctx, { professionId: 'colonialService', levelId: 'clerk', employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
    assert.equal(state.career.job?.professionId, 'colonialService');
    live(engine, state, 40);
    if (!state.character.alive) return;
    // Kept on by the new government, or let go with compensation.
    const kept = state.career.job?.professionId === 'colonialService' && state.career.job.nationalized;
    assert.ok(kept || state.career.job?.professionId !== 'colonialService', 'no colonial service after independence unless the new state kept you');
    assert.ok(kept || allText(state).some((t) => /loss of career|passed to the new government/.test(t)) || state.career.history.some((h) => h.professionId === 'colonialService'));
    const today = life({ countryId: 'KE' });
    today.state.character.age = 30;
    assert.equal(applicationEligibility(today.state, 'colonialService').ok, false);
  },
  'a colonial tour is lived in the colony, and you come home after'() {
    const { engine, state } = life({ countryId: 'GB', startYear: 1876 }, 5);
    state.character.age = 24; state.prompts = []; engine.ageUp(); state.prompts = [];
    const homeRegion = state.character.regionId;
    const ctx = engine.context();
    hire(ctx, { professionId: 'colonialService', levelId: 'clerk', employer: createEmployer(ctx.rng, state, getProfession('colonialService'), state.character.regionId) });
    const p = state.character.posting;
    assert.equal(p?.kind, 'colonial');
    assert.equal(state.character.countryId, p.colony, 'you live in the colony');
    assert.notEqual(state.character.regionId, homeRegion);
    assert.deepEqual(state.character.citizenships, ['GB'], 'still a British subject');
    assert.doesNotMatch(state.career.job.employer.name, p.colony === 'IN' ? /^$/ : /Indian/);
    for (let i = 0; i < 8 && state.character.posting; i++) {
      for (const q of [...state.prompts]) engine.resolvePrompt(q.id, q.type === 'history.tourEnds' ? 'home' : (q.options.find((x) => !x.disabled && x.tone !== 'danger') ?? q.options[0]).id);
      if (state.character.posting) engine.ageUp();
    }
    for (const q of [...state.prompts]) if (q.type === 'history.tourEnds') engine.resolvePrompt(q.id, 'home');
    assert.equal(state.character.posting, null);
    assert.equal(state.character.countryId, 'GB', 'home again');
    assert.equal(state.character.regionId, homeRegion);
  },
  'a trade that ends offers the work that replaced it'() {
    const { engine, state } = life({ countryId: 'GB', startYear: 1934 }, 4);
    state.character.age = 30; state.prompts = []; engine.ageUp(); state.prompts = [];
    const ctx = engine.context();
    const p = getProfession('steamRailway');
    hire(ctx, { professionId: 'steamRailway', levelId: 'driver', employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
    let q = null;
    for (let i = 0; i < 6 && !q; i++) { state.prompts = []; engine.ageUp(); q = state.prompts.find((x) => x.type === 'history.tradeEnds'); }
    assert.ok(q, 'offered a move when steam ends');
    assert.ok(q.options.some((o) => /Railroads/.test(o.label)) && q.options.some((o) => o.id === 'leave'));
    engine.resolvePrompt(q.id, '0');
    assert.equal(state.career.job?.professionId, 'railroad');
    assert.equal(state.career.job?.levelId, 'engineer', 'a driver drives the diesels');
  },
  'modern content waits for its technology'() {
    const { state } = life({ countryId: 'US', startYear: 1950 });
    state.character.age = 30;
    assert.equal(fitsEra(state, { text: 'A match on a dating app wants to meet.' }), false);
    assert.equal(fitsEra(state, { text: 'Your neighbour asks you to water the plants.' }), true);
    assert.equal(fitsEra(state, { text: 'You watched the game on TV.' }), true, 'TV by 1980');
    const pool = eligible(LIFE_EVENTS, state).map((e) => e.id);
    assert.ok(!pool.includes('datingApp') && !pool.includes('cryptoTip'));
    const now = life({ countryId: 'US' });
    now.state.character.age = 30;
    assert.equal(fitsEra(now.state, { text: 'A match on a dating app wants to meet.' }), true);
  },
  'Jim Crow: segregation in the South until the Civil Rights Act'() {
    const { engine, state } = life({ countryId: 'US', startYear: 1950, skinTone: 5 });
    state.character.regionId = 'atlanta';
    state.character.age = 10; // 1960
    engine.hydrate(state);
    assert.ok(jimCrowHere(state));
    state.character.age = 21;
    if (!state.era.events.civilRights) {
      assert.match(applicationEligibility(state, 'police').reason, /Jim Crow/);
      const ga = universitiesIn('US').find((u) => u.region === 'atlanta' && u.type !== 'online' && u.type !== 'community');
      if (ga) assert.ok(segregatedFrom(state, ga));
    }
    const white = life({ countryId: 'US', startYear: 1950, skinTone: 1 });
    white.state.character.regionId = 'atlanta';
    white.state.character.age = 21;
    assert.equal(jimCrowHere(white.state), false);
    live(engine, state, 25); // into the 1980s
    assert.ok(state.era.events.civilRights, 'the Civil Rights Act came');
    assert.equal(jimCrowHere(state), false);
  },
  'the old thrones stand in 1910 and fall with history'() {
    const { engine, state } = life({ countryId: 'RU', startYear: 1910, housePlace: 'heir' }, 4);
    assert.equal(state.royal?.crownId, 'RU', 'born a Romanov heir under a reigning Tsar');
    assert.equal(crownOf(state, 'RU'), 'RU');
    live(engine, state, 15);
    assert.equal(crownOf(state, 'RU'), null, 'the revolution ended the monarchy');
    assert.equal(state.royal, null);
    assert.equal(state.house?.cc, 'RU', 'a former ruling house now');
    const today = life({ countryId: 'DE' });
    assert.equal(crownOf(today.state, 'DE'), null, 'no Kaiser today');
  },
  'loose futures: after today, the future comes in its windows, and some never does'() {
    const seen = new Set();
    const skipped = new Set();
    for (const seed of [1, 2, 3, 4]) {
      const { engine, state } = life({ countryId: 'US' }, seed);
      assert.match(applicationEligibility(state, 'aiOps').reason ?? '', /Doesn't exist yet|Must be/);
      live(engine, state, 60);
      for (const [id, e] of Object.entries(state.era.events)) {
        if (!EVENTS[id].future) continue;
        seen.add(id);
        if (!e.quiet) assert.ok(e.year >= EVENTS[id].window[0] && e.year <= EVENTS[id].window[1], `${id} in ${e.year}`);
      }
      for (const id of state.era.skipped ?? []) skipped.add(id);
      for (const t of allText(state)) assert.doesNotMatch(t, /undefined|NaN|\[object/, t);
    }
    assert.ok(seen.has('aiWave'), 'the AI wave always comes');
    assert.ok(seen.size >= 6, `${seen.size} futures`);
    assert.ok(skipped.size >= 1, 'some futures never come');
  },
  'the future changes jobs, money and lifespans'() {
    const { state } = life({ countryId: 'FI' });
    state.character.age = 30;
    assert.equal(automationRisk(state, 'trucking'), 0);
    state.era.events.aiWave = { year: 2030 };
    state.era.events.selfDriving = { year: 2034 };
    assert.ok(automationRisk(state, 'trucking') > 0.05, 'robotaxis');
    assert.ok(automationRisk(state, 'legalSupport') > 0, 'AI');
    assert.equal(automationRisk(state, 'nursing'), 0);
    assert.equal(gigEligibility(state, 'rideshare').ok, false);
    assert.equal(applicationEligibility(state, 'aiOps').reason !== "Doesn't exist yet", true);
    const base = longevityFactor(state, 70);
    assert.ok(base > 0.6 && base <= 1.5, `today's rate here (${base})`);
    state.era.events.longevity = { year: 2040 };
    assert.ok(longevityFactor(state, 70) < base);
  },
  'early eras have their own work, their own decade and their own money'() {
    const { engine, state } = life({ countryId: 'GB', startYear: 1910 });
    state.character.age = 18; // 1928
    engine.hydrate(state);
    const board = professionsFor(state).map((p) => p.id);
    assert.ok(board.includes('coalMining') && board.includes('domesticService'), 'period jobs on the board');
    assert.ok(!board.includes('dataScience') && !board.includes('aiOps'), 'no future jobs');
    assert.ok(['millWork', 'coalMining', 'domesticService', 'docks', 'milkRound', 'steamRailway'].some((id) => applicationEligibility(state, id).ok), 'a period job is hiring');
    const today = life({ countryId: 'GB' });
    today.state.character.age = 18;
    assert.ok(!professionsFor(today.state).some((p) => ['coalMining', 'lamplighter', 'colonialService'].includes(p.id)), 'none of it today');
    const ids = eligible(LIFE_EVENTS, state).map((e) => e.id);
    assert.ok(ids.some((id) => id.startsWith('dec.')), 'a decade event can happen in 1928');
    assert.ok(!eligible(LIFE_EVENTS, today.state).some((e) => e.id.startsWith('dec.')), 'not today');
    assert.ok(priceIndex(1930) > 0.03 && priceIndex(1930) < 0.07);
    assert.equal(periodDollars(today.state, 1000), null);
    assert.ok(periodDollars(state, 50000) < 5000);
  },
  'a dying trade lays you off'() {
    const { engine, state } = life({ countryId: 'GB', startYear: 1910 }, 2);
    state.character.age = 20;
    engine.hydrate(state);
    const ctx = engine.context();
    const p = getProfession('lamplighter');
    hire(ctx, { professionId: 'lamplighter', levelId: 'lamplighter', employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
    live(engine, state, 15); // to 1945
    if (state.character.alive) assert.notEqual(state.career.job?.professionId, 'lamplighter');
  },
  'lead the movement, and lead the country when it wins'() {
    const { engine, state } = life({ countryId: 'KE', startYear: 1930 }, 5);
    live(engine, state, 26); // 1956
    if (!colonyHere(state)) return;
    state.era.colonies.KE = { ...(state.era.colonies.KE ?? { done: [] }), joined: true, leader: true, pressure: 8 };
    state.legal.incarceration = null;
    for (let i = 0; i < 12 && colonyHere(state) && state.character.alive; i++) { live(engine, state, 1); state.legal.incarceration = null; }
    if (!state.character.alive) return;
    assert.equal(colonyHere(state), null);
    assert.equal(state.politics.office?.id, 'ke_president', 'the first President of independent Kenya');
    assert.ok(state.honors.some((h) => h.id === 'founder.KE'));
  },
  'a head of government rewrites the rules'() {
    const { engine, state } = life({ countryId: 'RU', startYear: 1950 }, 6);
    state.character.age = 50;
    engine.hydrate(state);
    assert.equal(regimeHere(state).business, 'state');
    engine.context().emit('politics:take', { officeId: LEGISLATURES.RU.execOffice, appointed: true });
    assert.ok(governsHere(state), 'in charge');
    assert.ok(reformsOpen(state).some((r) => r.id === 'freeElections'));
    state.prompts = [];
    engine.dispatch('reforms.enact', 'marketReform');
    assert.equal(regimeHere(state).business, 'free', 'private enterprise is legal');
    engine.dispatch('reforms.enact', 'freeElections');
    assert.notEqual(regimeHere(state).elections, 'free', 'one reform a year');
    state.yearly = {};
    engine.dispatch('reforms.enact', 'freeElections');
    state.yearly = {};
    engine.dispatch('reforms.enact', 'freePress');
    assert.equal(regimeHere(state).kind, 'democracy', 'free elections and a free press: a democracy');
    assert.match(VIEWS.politics(state, {}), /Change the rules/);
  },
  'licences and schools keep to their era'() {
    const { engine, state } = life({ countryId: 'US', startYear: 1930 });
    state.character.age = 20; // 1950
    engine.hydrate(state);
    assert.match(pursueEligibility(state, 'emt').reason, /Doesn't exist yet/);
    assert.match(pursueEligibility(state, 'cdlA').reason, /Doesn't exist yet/);
    assert.doesNotMatch(pursueEligibility(state, 'driverLicense').reason ?? '', /Doesn't exist yet/);
    // A job that today needs a CNA certificate doesn't need one in 1950.
    assert.ok(!(applicationEligibility(state, 'nursing').reason ?? '').includes('CNA'));
    assert.match(schoolAccess(state, 'charter').reason ?? '', /No charter schools yet/);
    const early = life({ countryId: 'US', startYear: 1910 }, 2);
    early.state.character.age = 13;
    early.engine.hydrate(early.state);
    early.state.prompts = [];
    early.engine.ageUp();
    assert.ok(early.state.prompts.some((p) => p.type === 'history.leaveSchool'), 'leave school at 14 in 1924');
    const today = life({ countryId: 'US' });
    today.state.character.age = 20;
    assert.doesNotMatch(pursueEligibility(today.state, 'emt').reason ?? '', /Doesn't exist yet/);
  },
  'the wars of history have their own medals'() {
    const gb = warMedals('ww2', 'GB', true).map((m) => m.name);
    assert.ok(gb.includes('1939–45 Star') && gb.includes('War Medal 1939–1945') && gb.includes('World War II Victory Medal'));
    assert.ok(!warMedals('ww1', 'DE', false).some((m) => /Victory/.test(m.name)), 'no victory medal for the losers');
    assert.ok(warMedals('koreanWar', 'CA', false).some((m) => m.name === 'United Nations Korea Medal'));
    for (const m of warMedals('ww1', 'US', true)) assert.ok(m.ribbon.length >= 1 && m.ribbon.every(([c, w]) => /^#/.test(c) && w > 0));
  },
  'lives can start in any year from 1800, or a random one'() {
    const a = life({ countryId: 'FR', startYear: 1800 }, 3);
    assert.equal(a.state.character.birthYear, 1800);
    assert.equal(Object.values(a.state.era.events).filter((e) => e.past).length, 0, 'no history before 1800');
    assert.match(regimeHere(a.state).name ?? '', /Consulate/);
    const c = life({ countryId: 'US', startYear: 1863 }, 3);
    assert.equal(c.state.character.birthYear, 1863);
    for (let seed = 1; seed < 8; seed++) {
      const r = life({ countryId: 'GB', startYear: 'random' }, seed).state.character.birthYear;
      assert.ok(r >= 1800 && r <= PRESENT, `random year ${r}`);
    }
  },
  'the start screen picks an era, then any year in it or a chosen one'() {
    assert.deepEqual(startYearOf('worldWars', 'any'), { from: 1914, to: 1945 });
    assert.equal(startYearOf('worldWars', '1939'), 1939);
    assert.deepEqual(startYearOf('worldWars', '1990'), { from: 1914, to: 1945 }, 'a year outside the era falls back to the era');
    assert.equal(startYearOf('today', null), PRESENT);
    assert.equal(startYearOf('random', null), 'random');
    for (const e of START_ERAS) {
      const html = eraYearOptions(e.id);
      assert.ok(html.includes(`value="${e.from}"`) && html.includes(`value="${e.to}"`), e.id);
    }
    for (let seed = 1; seed < 8; seed++) {
      const y = life({ countryId: 'GB', startYear: { from: 1815, to: 1870 } }, seed).state.character.birthYear;
      assert.ok(y >= 1815 && y <= 1870, `era year ${y}`);
    }
    // The eras cover every year from 1800 to today, without gaps or overlaps.
    const years = START_ERAS.flatMap((e) => Array.from({ length: e.to - e.from + 1 }, (_, i) => e.from + i)).sort((a, b) => a - b);
    assert.equal(years.length, PRESENT - 1800 + 1);
    assert.equal(years[0], 1800);
    assert.equal(new Set(years).size, years.length);
  },
  'an 1800s life hears nothing of the modern world'() {
    const MODERN = /\binternet\b|smartphone|posted about|porch pirate|laptop|doorbell|vaccine has been approved|\bGED\b|Bundestag|Car accident|credit cards?\b|community college|Blended Retirement|airport|roadside bomb|helicopter|Les Républicains|CDU|Labour Party|factories bombed|claim asylum/i;
    const seen = [];
    for (const [cc, year, seed] of [['US', 1820, 1], ['GB', 1800, 2], ['DE', 1830, 3], ['FR', 1840, 4]]) {
      const { engine, state } = life({ countryId: cc, startYear: year }, seed);
      for (let y = 0; y < 60 && state.character.alive && state.character.birthYear + state.character.age < 1895; y++) {
        for (let g = 0; g < 40 && state.prompts.length; g++) {
          const p = state.prompts[0];
          const t = `${p.title} ${p.text} ${p.options.map((o) => o.label).join(' ')}`;
          if (MODERN.test(t)) seen.push(`${state.character.birthYear + state.character.age} [${p.type}] ${t.slice(0, 100)}`);
          const o = p.options.filter((x) => !x.disabled);
          engine.resolvePrompt(p.id, o[(g + y) % o.length].id);
        }
        engine.ageUp();
        for (const e of state.log.at(-1)?.entries ?? []) if (MODERN.test(e.text)) seen.push(`${state.character.birthYear + state.character.age - 1} ${e.text.slice(0, 100)}`);
      }
    }
    assert.deepEqual(seen, []);
  },
  'no job asks for a licence or an exam before its time'() {
    for (const [y, prof] of [[1850, 'police'], [1925, 'police'], [1925, 'postal'], [1870, 'municipalAdmin']]) {
      const { engine, state } = life({ countryId: 'US', startYear: y - 30 }, 2);
      state.character.age = 30;
      state.stats.smarts = 90;
      engine.hydrate(state);
      const r = applicationEligibility(state, prof).reason ?? '';
      // Exams existed by 1925 (and can be sat); a driving licence wasn't asked of a policeman or a postman.
      assert.doesNotMatch(r, y < 1900 ? /Driver's License|Civil Service Exam|Entrance Exam/ : /Driver's License/, `${prof} in ${y}: ${r}`);
    }
    const { engine, state } = life({ countryId: 'US', startYear: 1930 }, 2);
    state.character.age = 30;
    engine.hydrate(state);
    assert.match(applicationEligibility(state, 'police').reason ?? '', /Exam|Needs|License/, 'by 1960 the police want both');
  },
  'every tab keeps to 1850: garage, money, health, legal, crime, business, civic and home'() {
    const MODERN = /\b(SUV|minivan|Electric Car|Pickup Truck|Roth|401\(k\)|IRA\b|Crypto|Marketplace \(ACA\)|Medicare|Medicaid|Fentanyl|Methamphetamine|Carjack|Ransomware|Online Scam|Tech Startup|Food Truck|LLC|S Corporation|FEMA|AmeriCorps|Peace Corps|Team Rubicon|30-yr Fixed|Condo\b|Travel Rewards Card|Lease\b)/;
    const { engine, state } = life({ countryId: 'US', startYear: 1820 }, 1);
    state.character.age = 30;
    state.finances.cash = 200000;
    engine.hydrate(state);
    for (const tab of ['garage', 'money', 'health', 'legal', 'crime', 'business', 'civic', 'emergency', 'home']) {
      const text = VIEWS[tab](state, {}).replace(/<[^>]+>/g, ' ');
      assert.doesNotMatch(text, MODERN, tab);
    }
    assert.ok(VIEWS.garage(state, {}).includes('Riding Horse'), 'horses for sale');
    assert.match(healthAll(state), /Charity ward|Sick club|Pay the doctor/);
  },
  'popes, thrones and governments of their time'() {
    const rome = life({ countryId: 'IT', startYear: 1850 }, 1);
    assert.equal(holySeeOf(rome.state).pope.name, 'Pius IX');
    assert.ok(currentYear(rome.state) - holySeeOf(rome.state).pope.born > 0, 'a pope of a sensible age');
    live(rome.engine, rome.state, 30);
    if (rome.state.character.alive) assert.equal(holySeeOf(rome.state).pope.name, 'Leo XIII', 'Pius IX dies in 1878; Leo XIII follows');
    const fr = life({ countryId: 'FR', startYear: 1860, royalLevel: 'child' }, 1).state;
    assert.equal(fr.royal?.crownId, 'FR', 'born to the Second Empire');
    const es = life({ countryId: 'ES', startYear: 1940, royalLevel: 'child' }, 1).state;
    assert.ok(!es.royal && es.house?.cc === 'ES', 'Spain has no king in 1940: born into the Bourbons in exile');
    const af = life({ countryId: 'AF', startYear: 1980 }, 1).state;
    assert.equal(regimeHere(af).kind, 'totalitarian', 'the communist Democratic Republic');
    const om = life({ countryId: 'OM' }, 1).state;
    assert.notEqual(regimeHere(om).kind, 'democracy', 'Oman is a sultanate');
  },
  'every tab keeps to its decade (1870, 1930, 1960)'() {
    const TERMS = [[/\bSUV\b|Minivan|Electric Car/, 1984], [/\bLease\b/, 1990], [/Roth/, 1998], [/401\(k\)/, 1978], [/Crypto/, 2010], [/Medicare|Medicaid/, 1966], [/\bACA\b|Marketplace/, 2014],
      [/TRICARE/, 1995], [/Fentanyl|Ransomware|Online Scam/, 1995], [/Tech Startup|Food Truck/, 1995], [/FEMA|AmeriCorps|Team Rubicon/, 1979], [/\bFBI\b/, 1935], [/\bIRS\b/, 1953],
      [/S&(?:amp;)?P/, 1957], [/credit score/i, 1989], [/Film, TV/, 1950], [/\bCDL\b/, 1986], [/SBA/, 1953], [/Computer Science/, 1965]];
    for (const year of [1870, 1930, 1960]) {
      const { engine, state } = life({ countryId: 'US', startYear: year - 35 }, 2);
      state.character.age = 35;
      state.finances.cash = 300000;
      engine.hydrate(state);
      for (const tab of ['garage', 'money', 'health', 'legal', 'crime', 'business', 'civic', 'emergency', 'home', 'career', 'school']) {
        const text = periodText(VIEWS[tab](state, {})).replace(/<[^>]+>/g, ' ');
        for (const [re, from] of TERMS) if (year < from) assert.doesNotMatch(text, re, `${tab} in ${year}`);
      }
    }
  },
  'New Spain becomes Mexico'() {
    const { engine, state } = life({ countryId: 'MX', startYear: 1800 }, 2);
    assert.equal(colonyHere(state)?.ruler, 'ES');
    live(engine, state, 30);
    if (state.character.alive) assert.ok(!colonyHere(state) || colonyHere(state).ruler !== 'ES', 'independent of Spain by 1830');
  },
  'flags of their time'() {
    const ru = life({ countryId: 'RU', startYear: 1950 }, 1).state;
    assert.equal(eraFlag(ru, 'RU', COUNTRIES), '🚩');
    const now = life({ countryId: 'RU' }, 1).state;
    assert.equal(eraFlag(now, 'RU', COUNTRIES), COUNTRIES.RU.flag);
    const cn = life({ countryId: 'CN', startYear: 1850 }, 1).state;
    assert.equal(eraFlag(cn, 'CN', COUNTRIES), '🐉');
  },
  'loose history is still deterministic for a seed'() {
    const a = life({ countryId: 'FR', startYear: 1910 }, 7);
    const b = life({ countryId: 'FR', startYear: 1910 }, 7);
    live(a.engine, a.state, 50);
    live(b.engine, b.state, 50);
    assert.deepEqual(a.state.era.events, b.state.era.events);
    assert.deepEqual(colonyStage(a.state, 'DZ'), colonyStage(b.state, 'DZ'));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) { console.log(`\n${failed} history test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} history tests passed`);
