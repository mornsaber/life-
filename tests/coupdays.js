/**
 * Coups lived as a citizen (world/CoupDays.js): the morning and the decrees on the real date,
 * the line for your job, one choice where no episode already asks, leaving by the exile routes,
 * life under the junta, and the way back (truth commissions, trials, amnesty laws).
 *
 *   node tests/coupdays.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { CoupDaysModule, rolesOf, coupYear } from '../src/modules/world/CoupDays.js';
import { COUP_DAYS } from '../src/modules/world/CoupDaysData.js';
import { ALL_EPISODES } from '../src/modules/world/LivingHistory.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(year, cc, ageNow = 30, seed = 4) {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - ageNow });
  state.character.age = ageNow;
  state.prompts = [];
  state.coupDays = null;
  return { engine, state };
}
const text = (state) => JSON.stringify(state.log);
const tick = (engine) => CoupDaysModule.onAgeUp(engine.context());
const ours = (state) => state.prompts.filter((p) => p.type === 'coupDays.choice');

const tests = {
  'the data hangs together: real countries, episodes that exist, dated lines in order'() {
    const ids = new Set(ALL_EPISODES.map((e) => e.id));
    for (const c of COUP_DAYS) {
      assert.ok(c.morning && c.rules && c.title, c.id);
      if (c.episode) { assert.ok(ids.has(c.episode), `${c.id}: no episode ${c.episode}`); assert.ok(!c.choice, `${c.id}: two questions for one coup`); }
      for (const [y] of c.after ?? []) assert.ok(y >= c.year, `${c.id}: the way back before the coup`);
      if (c.rule?.length) assert.ok(c.rule[0] <= c.rule[1], c.id);
    }
    assert.equal(new Set(COUP_DAYS.map((c) => c.id)).size, COUP_DAYS.length);
  },
  'Greece, 21 April 1967: tanks, martial music, the ban on gatherings, and a choice'() {
    try {
      const { engine, state } = life(1967, 'GR');
      tick(engine);
      assert.match(text(state), /martial music/);
      assert.match(text(state), /more than five people/);
      const p = ours(state)[0];
      assert.ok(p, 'asked');
      assert.deepEqual(p.options.map((o) => o.id), ['low', 'protest', 'leave']);
      engine.resolvePrompt(p.id, 'leave');
      assert.notEqual(state.character.countryId, 'GR', 'left the country');
      assert.equal(state.exile?.from, 'GR', 'an exile, for Exile.js');
      // Abroad, the news from home reaches you: the colonels fall in 1974.
      state.character.age += 7;
      tick(engine);
      assert.match(text(state), /News from Greece: .*Karamanlis/);
    } finally { setCurrentCountry('US'); }
  },
  'Chile 1973 already has its episode: log lines, no second question; the Rettig report in 1991'() {
    try {
      const { engine, state } = life(1973, 'CL');
      tick(engine);
      assert.match(text(state), /bandos/);
      assert.equal(ours(state).length, 0);
      state.character.age += 18;
      tick(engine);
      assert.match(text(state), /Rettig/);
    } finally { setCurrentCountry('US'); }
  },
  'your job decides the line: a journalist in Turkey 2016, a soldier in Korea 1980'() {
    try {
      const { engine, state } = life(2016, 'TR', 35);
      state.career.job = { professionId: 'journalism', sector: 'private', title: 'Reporter' };
      assert.deepEqual(rolesOf(state), ['journalist']);
      tick(engine);
      assert.match(text(state), /media outlets were closed by decree/);
      const p = ours(state)[0];
      assert.ok(!p.options.some((o) => o.id === 'leave'), 'a failed coup: nothing to flee from that night');
      const k = life(1980, 'KR', 21);
      k.state.military.service = { nation: 'KR', track: 'enlisted', grade: 1, branch: 'army' };
      tick(k.engine);
      assert.match(text(k.state), /sent to Gwangju/);
      assert.deepEqual(ours(k.state)[0].options.map((o) => o.id).slice(0, 2), ['obey', 'refuse']);
    } finally { setCurrentCountry('US'); }
  },
  'your people: an Indo-Fijian in 1987 is told, and can leave for Australia'() {
    try {
      const { engine, state } = life(1987, 'FJ');
      state.character.ancestry = 'indian';
      tick(engine);
      assert.match(text(state), /Indo-Fijian/);
      const p = ours(state)[0];
      engine.resolvePrompt(p.id, 'leave');
      assert.equal(state.character.countryId, 'AU');
    } finally { setCurrentCountry('US'); }
  },
  'a child remembers; nobody sees it twice; Portugal waits for this world\'s revolution'() {
    try {
      const { engine, state } = life(1976, 'AR', 9);
      tick(engine);
      assert.match(text(state), /You were 9, and you remember it/);
      assert.equal(ours(state).length, 0);
      const n = state.log.length;
      tick(engine);
      assert.equal(state.log.length, n);
      const pt = life(1974, 'PT');
      if (pt.state.era) pt.state.era.events = {};
      assert.equal(coupYear(pt.state, COUP_DAYS.find((c) => c.id === 'pt1974')), null);
    } finally { setCurrentCountry('US'); }
  },
  'a protester the junta marks is a persecuted name, for Exile.js to offer flight'() {
    try {
      const { engine, state } = life(1977, 'PK', 25, 1);
      tick(engine);
      const p = ours(state)[0];
      // Make the risk certain for the test.
      const coup = COUP_DAYS.find((c) => c.id === 'pk1977');
      const risk = coup.choice.protest[2];
      coup.choice.protest[2] = 1;
      try { engine.resolvePrompt(p.id, 'protest'); } finally { coup.choice.protest[2] = risk; }
      assert.equal(state.legal.flags.persecuted, 'PK');
    } finally { setCurrentCountry('US'); }
  },
};
let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
