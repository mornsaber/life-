/**
 * A division sold off (world/NamedFirms.js): a named private-equity house of its day, a name for the
 * company the division becomes, and no sale of a state railway's division.
 *   node tests/divisionsale.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const firms = MODULES.find((x) => x.id === 'firms');
function life(cc, startYear, employer, seed = 3) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear });
  state.character.age = 45;
  state.career.job = { title: 'Manager', professionId: 'logistics', levelId: 'x', sector: 'private', performance: 60, employer: { id: 'e1', size: 'large', ...employer } };
  return { engine, state, ctx: engine.context() };
}
/** Every sale offered across many years and seeds. */
function sales(cc, startYear, employer) {
  const out = [];
  for (let seed = 1; seed <= 40; seed++) {
    const { state, ctx } = life(cc, startYear, employer, seed);
    for (let i = 0; i < 25; i++) {
      state.prompts = [];
      state.character.age += 1;
      firms.onAgeUp?.(ctx);
      const p = state.prompts.find((x) => x.type === 'firms.divisionSold');
      if (p) out.push(p);
    }
  }
  return out;
}
let failed = 0;
const t = (name, fn) => { try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); } finally { setCurrentCountry('US'); } };

t('a private-equity buyer is named, and the division gets a name of its own', () => {
  const ps = sales('BE', 1975, { name: 'Bekaert Logistics NV' });
  const pe = ps.filter((p) => p.data.newco);
  assert.ok(pe.length, `some sales go to private equity (${ps.length} sales)`);
  for (const p of pe) {
    assert.doesNotMatch(p.data.buyer, /^a private-equity firm$/);
    assert.match(p.data.newco, /^Bekaert (Holdings|Solutions|Services|Group|Industries|Technologies)$/);
    assert.match(p.text, new RegExp(p.data.buyer));
  }
});
t('the sold division keeps its new name and its owner', () => {
  const { state, ctx } = life('GB', 1950, { name: 'Acme Freight Ltd' });
  state.prompts = [];
  firms.resolvers.divisionSold(ctx, { buyer: 'KKR', newco: 'Acme Holdings' }, 'go');
  assert.equal(state.career.job.employer.name, 'Acme Holdings');
  assert.equal(state.career.job.employer.owner, 'KKR');
});
t('a state railway is not carved up and sold to private equity', () => {
  assert.equal(sales('BE', 1975, { name: 'Belgian State Railways', ownership: 'state' }).length, 0);
  assert.equal(sales('BE', 1975, { name: 'Belgian State Railways' }).length, 0, 'by its name too');
});
if (failed) process.exit(1);
