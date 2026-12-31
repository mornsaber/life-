/**
 * The engagement ring is a choice when you propose (none, modest or fine, in the terms of the
 * day), bought only on a yes and never charged on its own; and the quick "go on some dates"
 * goes through the courtship ways of the era.
 *
 *   node tests/courtshipring.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { ringOptions, meetWays } from '../src/modules/people/CourtshipWays.js';
import { quickDate, proposeButtons } from '../src/ui/views/CourtshipRow.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function man(year, countryId = 'US', wealth = 'middle') {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(9), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - 26 });
  state.character.age = 26; state.character.gender = 'male'; state.prompts = [];
  state.people.wealth = wealth; state.people.orientation = 'women';
  state.people.list = state.people.list.filter((p) => !['partner', 'fiance', 'spouse'].includes(p.relation));
  state.people.list.push({ id: 'pq', firstName: 'May', lastName: 'Ross', gender: 'female', relation: 'partner', ageOffset: 0, since: 23, alive: true, relationship: 100, compatibility: 100 });
  state.finances.cash = 1e6;
  return { engine, state };
}
/** Propose until she says yes (each try a new year's counter). */
function proposeUntilYes(engine, state, ring) {
  for (let i = 0; i < 30; i++) {
    state.yearly = {};
    engine.dispatch('courtship.propose', `pq:${ring}`);
    if (state.people.list.find((p) => p.id === 'pq').relation === 'fiance') return true;
  }
  return false;
}

const tests = {
  'the rings of the day: no diamond solitaire before the advertising, one after'() {
    const label = (y, cc, w) => ringOptions(man(y, cc, w).state).map((r) => r.label);
    const r1920 = label(1920, 'US');
    assert.equal(r1920.length, 3);
    assert.ok(!r1920.some((l) => /solitaire/i.test(l)), r1920.join(', '));
    assert.ok(label(1950, 'US').includes('A diamond solitaire'));
    assert.ok(!label(1940, 'GB').some((l) => /solitaire/.test(l)), 'the diamond norm reached Britain after the war');
    assert.ok(label(1880, 'GB', 'upper').includes('Your signet'));
    assert.ok(label(1890, 'GB', 'low').includes('A love token'));
    assert.ok(label(1960, 'DE').includes('A pair of gold bands'));
    assert.equal(ringOptions(man(1950, 'JP').state), null);
    setCurrentCountry('US');
  },
  'proposing with no ring costs nothing, and the engagement year charges nothing'() {
    const { engine, state } = man(1955);
    const before = state.finances.cash;
    assert.ok(proposeUntilYes(engine, state, 'none'));
    assert.equal(state.finances.cash, before);
    state.prompts = [];
    engine.ageUp();
    assert.ok(!JSON.stringify(state.finances).includes('Engagement ring'), 'no ring bought behind your back');
  },
  'a fine ring is bought on a yes'() {
    const { engine, state } = man(1955);
    const before = state.finances.cash;
    assert.ok(proposeUntilYes(engine, state, 'fine'));
    assert.ok(state.finances.cash < before, 'the solitaire was paid for');
  },
  'the buttons: ring choices to propose, and the quick date through the era\'s ways'() {
    const { state } = man(1955);
    const html = proposeButtons(state, state.people.list.find((p) => p.id === 'pq'));
    assert.equal((html.match(/courtship\.propose/g) ?? []).length, 3, html);
    state.people.list = state.people.list.filter((p) => p.id !== 'pq');
    const quick = quickDate(state);
    assert.match(quick, /courtship\.meet/);
    assert.ok(quick.includes(meetWays(state)[0].id));
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
