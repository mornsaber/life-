/**
 * Revolutions lived as a citizen: the beats of each year in turn, a phase only where it happened
 * (Munich, Odessa, Presnya), help and inform with their consequences, flight through world/Exile,
 * and the single episodes these arcs replaced gone from LivingHistory.
 *
 *   node tests/revolutionarcs.js
 */
import assert from 'node:assert/strict';
import { sync as syncWorld } from '../src/modules/world/History.js';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { ARCS, historicRevolutionHere, RevolutionArcsModule } from '../src/modules/world/RevolutionArcs.js';
import { ALL_EPISODES } from '../src/modules/world/LivingHistory.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, year, { gender = 'male', seed = 7, age = 30, regionId, events = {} } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender });
  state.character.age = age;
  if (regionId) state.character.regionId = regionId;
  state.prompts = [];
  syncWorld(state);
  state.era ??= {};
  state.era.events = { ...(state.era.events ?? {}), ...Object.fromEntries(Object.entries(events).map(([k, v]) => [k, typeof v === 'number' ? { year: v } : v])) };
  return { engine, state, ctx: engine.context() };
}
const done = () => setCurrentCountry('US');
const arcPrompt = (state) => state.prompts.find((p) => p.type === 'revolutionArcs.phase');
/** Ask this year's first beat and answer each in turn: picks[i] for the i-th beat (the last pick after that), else its last option. */
function liveYear(engine, state, ctx, picks) {
  const titles = [];
  RevolutionArcsModule.onAgeUp(ctx);
  for (let p = arcPrompt(state); p; p = arcPrompt(state)) {
    titles.push(p.title);
    const want = picks[Math.min(titles.length - 1, picks.length - 1)];
    const id = p.options.some((o) => o.id === want) ? want : p.options.at(-1).id;
    engine.resolvePrompt(p.id, id);
  }
  return titles;
}

const tests = {
  'every arc is well formed: phases with options, sides and timings'() {
    for (const [id, a] of Object.entries(ARCS)) {
      assert.ok(a.where?.length && (a.year || a.event), id);
      assert.ok(a.phases.length >= 1 && a.phases.length <= 6, `${id} has a few beats`);
      for (const ph of a.phases) {
        assert.ok(ph.title && ph.text && Number.isInteger(ph.at), `${id}: ${ph.title}`);
        assert.ok(ph.options.length >= 1 && ph.options.length <= 6, `${id}: ${ph.title} options`);
        assert.equal(new Set(ph.options.map((o) => o.id)).size, ph.options.length, `${id}: ${ph.title} ids unique`);
      }
    }
    for (const id of ['fr1871', 'ru1905', 'mx1910', 'cn1911', 'de1918', 'hu1918', 'bo1952', 'hu1956', 'cz1968', 'su1991', 'tn2011', 'eg2011', 'ly2011', 'sy2011', 'ua2014']) assert.ok(ARCS[id], id);
  },
  'Hungary 1956: three beats in one year, then the reprisals; the bridge at Andau leads to Austria'() {
    const { engine, state, ctx } = life('HU', 1956, { events: { russianRevolution: 1917 } });
    assert.ok(historicRevolutionHere(state));
    const titles = liveYear(engine, state, ctx, ['march', 'guard', 'fight']);
    assert.deepEqual(titles, ['The Twenty-Third of October', 'The Free Days', 'The Fourth of November']);
    assert.equal(state.revolutionArcs.hu1956.side, 'insurgent');
    if (state.character.countryId === 'HU' && !state.legal?.incarceration) {
      state.character.age += 1;
      syncWorld(state);
      RevolutionArcsModule.onAgeUp(ctx);
      assert.equal(arcPrompt(state)?.title, 'The Reprisals');
    }
    // Fleeing instead.
    const b = life('HU', 1956, { seed: 3, events: { russianRevolution: 1917 } });
    liveYear(b.engine, b.state, b.ctx, ['home', 'home', 'austria']);
    assert.equal(b.state.character.countryId, 'AT');
    done();
  },
  'Russia 1905: Presnya only for Moscow, the Potemkin only for Odessa'() {
    const m = life('RU', 1905, { regionId: 'moscow' });
    const tm = liveYear(m.engine, m.state, m.ctx, ['home']);
    assert.ok(tm.includes('Presnya') && !tm.includes('The Potemkin'), tm.join());
    const o = life('UA', 1905, { regionId: 'odesa' });
    const to = liveYear(o.engine, o.state, o.ctx, ['home']);
    assert.ok(to.includes('The Potemkin') && !to.includes('Presnya'), to.join());
    done();
  },
  'helping a neighbour is remembered in the neighbourhood; informing pays, and is exposed later'() {
    const { engine, state, ctx } = life('FR', 1871, { regionId: 'paris', events: { francoPrussianWar: 1870 } });
    const cash = state.finances.cash;
    liveYear(engine, state, ctx, ['help', 'inform']);
    const r = state.revolutionArcs.fr1871;
    assert.ok(r.helped && r.informed);
    assert.ok(state.finances.cash > cash, 'paid for the letter');
    // Nine years on, the amnesty brings the Communards home.
    state.character.age += 9;
    state.prompts = [];
    syncWorld(state);
    RevolutionArcsModule.onAgeUp(ctx);
    assert.ok(r.informerReckoned);
    done();
  },
  'Germany 1918–19: Spartacus week in Berlin, the soviet republic in Munich, the vote elsewhere'() {
    const ev = { ww1: { year: 1914, outcome: 'allies' } };
    const at = (regionId) => {
      const L = life('DE', 1919, { regionId, events: ev });
      L.state.revolutionArcs = { de1918: { side: 'none', done: { 0: 1918 } } };
      return liveYear(L.engine, L.state, L.ctx, ['home', 'vote'])[0];
    };
    assert.equal(at('berlin'), 'Spartacus Week');
    assert.equal(at('munich'), 'The Soviet Republic');
    assert.equal(at('hamburg'), 'The National Assembly');
    // Had Germany won the war there would have been no revolution.
    const won = life('DE', 1918, { events: { ww1: { year: 1914, outcome: 'central' } } });
    RevolutionArcsModule.onAgeUp(won.ctx);
    assert.equal(arcPrompt(won.state), undefined);
    done();
  },
  'Russia after October: the civil war and the requisitions follow 1917'() {
    const { engine, state, ctx } = life('RU', 1918, { events: { russianRevolution: 1917 } });
    state.revolutionArcs = { ru1917: { side: 'none', done: { 0: 1917, 1: 1917 } } };
    const t = liveYear(engine, state, ctx, ['white']);
    assert.deepEqual(t, ['Red or White']);
    assert.equal(state.revolutionArcs.ru1917.side, 'white');
    done();
  },
  'the arab spring: Syria is told by its arc, not the generic episode'() {
    const { engine, state, ctx } = life('SY', 2011);
    const t = liveYear(engine, state, ctx, ['home']);
    assert.deepEqual(t, ['Daraa', 'The Summer']);
    const spring = ALL_EPISODES.find((e) => e.id === 'as.spring');
    assert.equal(spring.when(state, 2011), false);
    for (const gone of ['commune', 'redOrWhite', 'ru.bloodySunday', 'ru.1991', 'ua.maidan', 'eb.hungary56', 'eb.prague68', 'eg.tahrir', 'mx.revolution']) assert.ok(!ALL_EPISODES.some((e) => e.id === gone), gone);
    done();
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.stack}`); setCurrentCountry('US'); }
}
if (failed) process.exit(1);
