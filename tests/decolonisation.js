/**
 * Decolonisation from the civil service's side (world/Localisation.js): the way into each
 * empire's service by year, Indianisation, the localisation drive, compensation for the officers
 * posted out, the top post, and the Dutch and Belgian departures.
 *
 *   node tests/decolonisation.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { sync } from '../src/modules/world/History.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { trainingLine, compensationScheme, localisationWord, LocalisationModule } from '../src/modules/world/Localisation.js';
import { colonialEmployerName } from '../src/modules/content/packs/careers-colonial.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, year, seed = 7, extra = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - 25, firstName: 'Ada', lastName: 'Okoth', gender: 'male' });
  Object.assign(state.character, { age: 25, ...extra });
  state.prompts = []; sync(state);
  Object.assign(state.stats, { smarts: 85, health: 95 });
  return { engine, state };
}
const logs = (state) => state.log.flatMap((y) => y.entries.map((e) => e.text)).join('\n');

const tests = {
  'the way in follows the empire and the year'() {
    assert.match(trainingLine('GB', 'IN', 1915, false), /London.*until 1922/);
    assert.match(trainingLine('GB', 'IN', 1930, false), /Allahabad.*Lee Commission/);
    assert.match(trainingLine('GB', 'IN', 1840, true), /Haileybury/);
    assert.match(trainingLine('GB', 'KE', 1930, true), /Tropical African Services Course/);
    assert.match(trainingLine('GB', 'KE', 1950, true), /Devonshire Course/);
    assert.match(trainingLine('GB', 'MY', 1925, true), /Eastern Cadetship/);
    assert.match(trainingLine('FR', 'SN', 1900, true), /École coloniale/);
    assert.match(trainingLine('FR', 'SN', 1950, true), /France d'Outre-Mer/);
    assert.match(trainingLine('FR', 'SN', 1930, false), /William Ponty/);
    assert.match(trainingLine('NL', 'ID', 1920, true), /Leiden/);
    assert.match(trainingLine('BE', 'CD', 1955, true), /Antwerp/);
    assert.match(trainingLine('PT', 'MZ', 1950, false), /assimilado/);
    assert.equal(trainingLine('PT', 'MZ', 1890, true), null);
  },
  'the service\'s own name: the Company\'s, the ICS, HMOCS from 1954'() {
    assert.match(colonialEmployerName('colonialService', 'GB', 'IN', 1850), /East India Company/);
    assert.equal(colonialEmployerName('colonialService', 'GB', 'IN', 1900), 'the Indian Civil Service');
    assert.equal(colonialEmployerName('colonialService', 'GB', 'KE', 1950), 'the Colonial Administrative Service');
    assert.equal(colonialEmployerName('colonialService', 'GB', 'KE', 1956), 'Her Majesty\'s Overseas Civil Service');
  },
  'compensation and the words for localisation, by empire'() {
    assert.match(compensationScheme('GB', 'IN', 1947).text, /Secretary of State/);
    assert.match(compensationScheme('GB', 'KE', 1963).text, /Overseas Service Aid Scheme/);
    assert.doesNotMatch(compensationScheme('GB', 'GH', 1957).text, /Aid Scheme/);
    assert.match(compensationScheme('PT', 'AO', 1975).text, /Quadro Geral de Adidos/);
    assert.match(compensationScheme('NL', 'ID', 1949).text, /wachtgeld/);
    assert.equal(localisationWord('NG', 'GB'), 'Nigerianisation');
    assert.equal(localisationWord('SD', 'GB'), 'Sudanisation');
    assert.equal(localisationWord('KE', 'GB'), 'Africanisation');
    assert.equal(localisationWord('SN', 'FR'), 'africanisation des cadres');
  },
  'a Kenyan cadet sees the localisation drive before 1963'() {
    let seen = false;
    for (let seed = 1; seed < 12 && !seen; seed += 1) {
      const { engine, state } = life('KE', 1956, seed);
      const ctx = engine.context();
      hire(ctx, { professionId: 'colonialService', levelId: 'cadet', employer: createEmployer(ctx.rng, state, getProfession('colonialService'), state.character.regionId) });
      for (let i = 0; i < 7; i += 1) { state.prompts = []; state.stats.health = 95; engine.ageUp(); }
      const text = logs(state);
      assert.ok(/administrative grade/.test(text), 'the way in is logged');
      seen = /Africanisation: with independence coming/.test(text);
    }
    assert.ok(seen, 'some seed sees the drive');
  },
  'the Dutch leave Indonesia in December 1957; the Belgians the Congo in July 1960'() {
    for (const [cc, y, to] of [['ID', 1957, 'NL'], ['CD', 1960, 'BE']]) {
      const { engine, state } = life(cc, y - 1, 3, { ancestry: 'white' });
      let p = null;
      for (let i = 0; i < 2 && !p; i += 1) { state.prompts = []; engine.ageUp(); p = state.prompts.find((q) => q.type === 'localisation.exodus'); }
      assert.ok(p, `${cc} exodus prompt`);
      engine.resolvePrompt(p.id, to);
      assert.equal(state.character.countryId, to);
    }
  },
  'a British officer posted out is compensated when the colony goes free'() {
    let paid = false;
    for (let seed = 1; seed < 10 && !paid; seed += 1) {
      const { engine, state } = life('GB', 1958, seed, { ancestry: 'white' });
      const ctx = engine.context();
      hire(ctx, { professionId: 'colonialService', levelId: 'cadet', employer: createEmployer(ctx.rng, state, getProfession('colonialService'), state.character.regionId) });
      for (let i = 0; i < 10 && !paid; i += 1) {
        for (let k = 0; k < 6 && state.prompts.length; k += 1) { const q = state.prompts[0]; engine.resolvePrompt(q.id, (q.options.find((o) => /extend|contract|stay/.test(o.id)) ?? q.options[0]).id); }
        state.prompts = []; state.stats.health = 95;
        engine.ageUp();
        paid = /lump sum for loss of career|Secretary of State's officers/.test(logs(state));
      }
    }
    assert.ok(paid, 'some seed sees the compensation');
  },
  'nothing fires outside an empire'() {
    const { engine, state } = life('SE', 1960);
    for (let i = 0; i < 3; i += 1) { state.prompts = []; engine.ageUp(); }
    assert.equal(state.localisation, undefined);
    assert.equal(LocalisationModule.id, 'localisation');
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
if (failed) process.exit(1);
