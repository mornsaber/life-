/**
 * Working at sea by era (career/eras/SeaEras.js): whaling, fishing, the Cod Wars, the cod
 * moratorium, the convoys, liners, containers, flags of convenience and cruise crews.
 *
 *   node tests/seaeras.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { yearNow } from '../src/modules/world/Eras.js';
import { warIn } from '../src/modules/world/War.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { SeaErasModule, SEA_MOMENTS, torpedoOdds } from '../src/modules/career/eras/SeaEras.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A worker in a given job at a given age; the year is birth + age. */
function worker(cc, birth, age, professionId, levelId, seed = 11) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: birth, economy: 'historical' });
  for (let i = 0; i < 18; i++) { state.prompts = []; state.stats.health = 90; engine.ageUp(); }
  // A childhood that ended early: try another life.
  if (!state.character.alive) return worker(cc, birth, age, professionId, levelId, seed + 1);
  state.prompts = [];
  state.character.age = age;
  const ctx = engine.context();
  const prof = getProfession(professionId);
  hire(ctx, { professionId, levelId: levelId ?? prof.levels[0].id, employer: createEmployer(ctx.rng, state, prof, state.character.regionId) });
  state.prompts = [];
  return { engine, state, ctx };
}
/** Run the module's year with its own dice loaded to "yes". */
const yesYear = (ctx) => { const c = Random.prototype.chance; Random.prototype.chance = () => true; try { SeaErasModule.onAgeUp(ctx); } finally { Random.prototype.chance = c; } };
const prompt = (state, t) => state.prompts.find((p) => p.type === `seaEras.${t}`);

const tests = {
  'every sea moment has an id, a test, a text and an icon, and the ids are unique'() {
    for (const m of SEA_MOMENTS) assert.ok(typeof m[0] === 'string' && typeof m[1] === 'function' && m[2] && m[3], String(m[0]));
    assert.equal(new Set(SEA_MOMENTS.map((m) => m[0])).size, SEA_MOMENTS.length);
  },
  'a British seaman in 1941 can be torpedoed; in 1950 he cannot; the brave are decorated'() {
    try {
      const a = worker('GB', 1923, 18, 'merchantMarine', 'able');
      assert.equal(yearNow(a.state), 1941);
      assert.equal(warIn(a.state, 'GB')?.id, 'ww2', 'Britain at war');
      {
        assert.ok(torpedoOdds(a.state, 1941, 'GB') > 0.1);
        a.state.merchantReserve = { mobilized: null, served: [] };
        yesYear(a.ctx);
        assert.ok(prompt(a.state, 'torpedoed'), 'torpedoed');
        assert.ok(a.state.honors.some((h) => h.id === 'sea.star3945'), 'the 1939–45 Star');
      }
      const c = Random.prototype.chance;
      Random.prototype.chance = () => false;
      try { SeaErasModule.resolvers.torpedoed(a.ctx, { war: 'ww2', ship: 'SS Test' }, 'help'); } finally { Random.prototype.chance = c; }
      assert.ok(a.state.character.alive);
      assert.ok(a.state.honors.some((h) => /King's Commendation/.test(h.name)));
      const b = worker('GB', 1932, 18, 'merchantMarine', 'able');
      assert.equal(torpedoOdds(b.state, 1950, 'GB'), 0);
    } finally { setCurrentCountry('US'); }
  },
  'the cod moratorium ends a Newfoundland fisherman\'s job in 1992'() {
    try {
      const { state, ctx } = worker('CA', 1960, 32, 'fishing', 'deckhand');
      assert.equal(yearNow(state), 1992);
      state.character.regionId = 'ca_stjohns';
      SeaErasModule.onAgeUp(ctx);
      assert.equal(state.career.job, null, 'the fishery closed');
      assert.ok(state.finances.ledger.income.some((i) => /NCARP/.test(i.source)));
    } finally { setCurrentCountry('US'); }
  },
  'a Hull trawlerman meets the Icelandic net-cutters in 1973'() {
    try {
      const { state, ctx } = worker('GB', 1943, 30, 'fishing', 'deckhand');
      yesYear(ctx);
      const p = prompt(state, 'codWar');
      assert.ok(p, 'the Cod Wars');
      assert.match(p.text, /50-mile/);
      SeaErasModule.resolvers.codWar(ctx, p.data, 'haul');
    } finally { setCurrentCountry('US'); }
  },
  'a Norwegian seaman is offered an Antarctic whaling season in 1950, not in 1980'() {
    try {
      const a = worker('NO', 1920, 30, 'merchantMarine', 'able');
      a.state.career.job.ship = { ...a.state.career.job.ship, type: 'tanker' };
      yesYear(a.ctx);
      assert.ok(prompt(a.state, 'whaleSeason'), 'south for the season');
      const before = a.state.finances.ledger.income.length;
      const c = Random.prototype.chance; Random.prototype.chance = () => false;
      try { SeaErasModule.resolvers.whaleSeason(a.ctx, {}, 'sign'); } finally { Random.prototype.chance = c; }
      assert.ok(a.state.finances.ledger.income.length > before, 'paid for the season');
      const b = worker('NO', 1950, 30, 'merchantMarine', 'able');
      yesYear(b.ctx);
      assert.ok(!prompt(b.state, 'whaleSeason'), 'no Norwegian whaling in the Antarctic after 1968');
    } finally { setCurrentCountry('US'); }
  },
  'a British officer\'s ship is flagged out in 1980'() {
    try {
      const { state, ctx } = worker('GB', 1940, 40, 'merchantMarine', 'able');
      state.career.job.ship = { name: 'MV Test', flag: 'GB', type: 'bulk', route: 'atlantic' };
      yesYear(ctx);
      const p = prompt(state, 'flagOut');
      assert.ok(p, 'flagged out');
      const pay = state.career.job.salary;
      SeaErasModule.resolvers.flagOut(ctx, p.data, 'stay');
      assert.notEqual(state.career.job.ship.flag, 'GB');
      assert.ok(state.career.job.salary < pay);
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} sea era test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} sea era tests passed`);
