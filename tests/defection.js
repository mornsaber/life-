/**
 * Defection by country and year (world/Defection.js): the S-Bahn and the Wall, a Soviet dancer on
 * tour, the freedom swimmers, the boat people, and the Tumen. Only the North Korean ends up in Seoul.
 *
 *   node tests/defection.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { regimeHere } from '../src/modules/world/Regimes.js';
import { defectionPlan } from '../src/modules/world/Defection.js';
import { residencyOf } from '../src/modules/world/Immigration.js';
import { citizenshipsOf } from '../src/modules/world/Countries.js';
import { cityStateOfDay } from '../src/modules/world/Eras.js';
import { sync } from '../src/modules/world/History.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { getProfession } from '../src/modules/career/JobTrees.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(year, cc, { region = null, age = 30, seed = 3 } = {}) {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age });
  state.character.age = age;
  if (region) state.character.regionId = region;
  state.era.events ??= {};
  if (year >= 1947) state.era.events.coldWar = { year: 1947 };
  if (year < 1991) delete state.era.events.sovietCollapse;
  if (cc === 'CN' && year < 1978) { delete state.era.events.reformOpening; state.era.events.prc = { year: 1949 }; }
  // The colonial stages are over (French Indochina): the world decides independence as it goes.
  if (['VN', 'KH'].includes(cc)) (state.era.colonies ??= {})[cc] = { done: [0, 1, 2, 3, 4, 5] };
  state.prompts = [];
  state.legal.record = [];
  state.finances.cash = 1e6;
  sync(state);
  return { engine, state };
}
/** Ask to defect and pick an option, with the odds forced (the caught path is the other test). */
function defect({ engine, state }, optionId, { ok = true } = {}) {
  engine.dispatch('regime.defect');
  const p = state.prompts.find((x) => x.type === 'regime.defect');
  assert.ok(p, 'the defect prompt');
  assert.ok(p.options.length >= 3, '3+ options');
  assert.ok(p.options.some((o) => o.id === 'wait'), 'a quiet "not now"');
  assert.ok(p.options.some((o) => o.id === optionId), `${optionId} offered: ${p.options.map((o) => o.id)}`);
  const rng = engine.context().rng;
  const chance = rng.chance;
  let first = true;
  // The attempt itself is forced; after it, no deaths or losses at sea (ok), or the court's own odds (caught).
  rng.chance = (p) => { if (first) { first = false; return ok; } return ok ? false : chance.call(rng, p); };
  engine.resolvePrompt(p.id, optionId);
  rng.chance = chance;
  return p;
}
const cc = (s) => s.character.countryId ?? 'US';
const logText = (state) => JSON.stringify(state.log ?? []);

const tests = {
  'East Germany 1955: the S-Bahn to West Berlin, a West German already'() {
    const w = life(1955, 'DE', { region: 'leipzig' });
    assert.equal(regimeHere(w.state).exit, 'closed', 'the GDR keeps its people in');
    assert.match(defectionPlan(w.state).hint, /S-Bahn/);
    defect(w, 'sbahn');
    assert.equal(cc(w.state), 'DE');
    assert.ok(!cityStateOfDay(w.state, w.state.character.regionId), `in the West: ${w.state.character.regionId}`);
    assert.ok(citizenshipsOf(w.state).includes('DE'));
    assert.match(logText(w.state), /Marienfelde/);
    assert.equal(w.state.legal.record.length, 0, 'no Republikflucht law until 1957');
  },
  'East Germany 1975: the Wall, a car or an application; caught, it is Republikflucht'() {
    const w = life(1975, 'DE', { region: 'leipzig' });
    const p = defect(w, 'car');
    assert.ok(['wall', 'border', 'car', 'bloc', 'apply'].every((id) => p.options.some((o) => o.id === id)));
    assert.ok(!p.options.some((o) => o.id === 'sbahn'), 'no S-Bahn after 1961');
    assert.equal(cc(w.state), 'DE');
    assert.ok(!cityStateOfDay(w.state, w.state.character.regionId), 'in the West');
    assert.ok(w.state.legal.record.some((r) => r.offenseId === 'republikflucht' && r.absentia), 'sentenced in absentia');
    const caught = life(1975, 'DE', { region: 'leipzig', seed: 4 });
    defect(caught, 'bloc', { ok: false });
    assert.equal(caught.state.character.regionId, 'leipzig', 'still in the East');
    const charged = caught.state.legal.record.some((r) => r.offenseId === 'republikflucht') || caught.state.prompts.some((p) => /legal/.test(p.type) && JSON.stringify(p).includes('Republikflucht'));
    assert.ok(charged, `charged with Republikflucht: ${JSON.stringify(caught.state.prompts.map((p) => p.type))} ${JSON.stringify(caught.state.log).slice(-400)}`);
  },
  'a Soviet scientist abroad asks for asylum in the West, and is tried in absentia'() {
    const w = life(1975, 'RU', { region: 'moscow' });
    assert.equal(regimeHere(w.state).exit, 'closed');
    hire(w.engine.context(), { professionId: 'research', levelId: getProfession('research').levels?.[0]?.id, employer: createEmployer(w.engine.context().rng, w.state, getProfession('research'), w.state.character.regionId) });
    assert.match(defectionPlan(w.state).hint, /tour abroad/);
    defect(w, 'tour');
    assert.ok(['US', 'GB', 'FR', 'SE', 'CA'].includes(cc(w.state)), cc(w.state));
    assert.equal(residencyOf(w.state)?.status, 'permanent', 'refugee status');
    assert.ok(w.state.legal.record.some((r) => r.offenseId === 'treasonFlight' && r.country === 'RU'));
  },
  'a Chinese freedom swimmer in 1962 lands in Hong Kong with residence'() {
    const w = life(1962, 'CN', { region: 'shenzhen' });
    assert.equal(regimeHere(w.state).exit, 'closed');
    defect(w, 'deepbay');
    assert.equal(cc(w.state), 'HK');
    assert.equal(residencyOf(w.state)?.status, 'permanent');
  },
  'a Vietnamese boat person in 1979 is resettled from the camps'() {
    const w = life(1979, 'VN', { region: 'hcmc' });
    assert.equal(regimeHere(w.state).exit, 'closed');
    const p = defect(w, 'boat');
    assert.ok(p.options.some((o) => o.id === 'odp'), 'the Orderly Departure Program from 1979');
    assert.ok(['US', 'AU', 'CA', 'FR'].includes(cc(w.state)), cc(w.state));
    assert.equal(residencyOf(w.state)?.status, 'permanent');
  },
  'a North Korean in 2005 crosses the Tumen and becomes a South Korean citizen'() {
    const w = life(2005, 'KP', { region: 'chongjin' });
    defect(w, 'broker');
    assert.equal(cc(w.state), 'KR');
    assert.ok(citizenshipsOf(w.state).includes('KR'));
    assert.match(logText(w.state), /Hanawon/);
  },
  'before the famine a North Korean has only the DMZ, the sea or China'() {
    const p = defectionPlan(life(1975, 'KP').state);
    assert.ok(['dmz', 'sea', 'china'].every((id) => p.options.some((o) => o.id === id)));
    assert.ok(p.options.filter((o) => o.id !== 'wait').every((o) => o.odds <= 0.3));
  },
  'nobody but the North Korean is sent to South Korea'() {
    const cases = [[1955, 'DE', 'leipzig'], [1975, 'DE', 'leipzig'], [1989, 'DE', 'leipzig'], [1975, 'RU', 'moscow'], [1956, 'HU'], [1968, 'CZ'], [1975, 'RO'], [1980, 'BG'], [1990, 'AL'], [1962, 'CN', 'shenzhen'], [1979, 'VN'], [1977, 'KH'], [1985, 'AF'], [1990, 'IQ'], [1980, 'ET'], [1960, 'OM'], [1840, 'JP'], [1870, 'KR']];
    for (const [y, c, region] of cases) {
      const w = life(y, c, { region });
      if (regimeHere(w.state).exit !== 'closed') continue;
      const plan = defectionPlan(w.state);
      assert.doesNotMatch(plan.hint, /Seoul/, `${c} ${y}`);
      assert.ok(plan.options.length >= 3, `${c} ${y}: 3+ options`);
      for (const o of plan.options.filter((x) => x.land)) {
        for (let i = 0; i < 6; i++) {
          const d = typeof o.land === 'function' ? o.land(w.state, new Random(i + 1)) : o.land;
          assert.notEqual(d.to, 'KR', `${c} ${y} ${o.id} goes to South Korea`);
        }
      }
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.stack}`); } finally { setCurrentCountry('US'); }
}
if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
