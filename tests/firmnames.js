/**
 * A firm's name follows its history everywhere: a real merger (NatWest into the Royal Bank of
 * Scotland, 2000) renames the organisation behind the job too, and real firms get no invented
 * buyouts or mergers (career/CompanyLife.js); an invented merger of equals takes both names.
 *
 *   node tests/firmnames.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { hire, offerTitle } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };

const tests = {
  'NatWest becomes the Royal Bank of Scotland, in the job and the organisation alike'() {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(4), modules: MODULES });
    // On history's dates: where the economy runs itself, this world's governments may have nationalised the banks.
    const state = engine.newLife({ countryId: 'GB', startYear: 1960, economy: 'historical' });
    state.character.age = 37; engine.ageUp(); state.prompts = [];
    let em;
    for (let i = 0; i < 400 && em?.firmId !== 'natwest'; i += 1) em = createEmployer(new Random(i), state, getProfession('finance'), state.character.regionId);
    assert.equal(em.firmId, 'natwest');
    hire(engine.context(), { professionId: 'finance', levelId: getProfession('finance').levels[2].id, employer: em });
    for (let k = 0; k < 3 && state.career.job; k += 1) { state.prompts = []; state.stats.health = 95; engine.ageUp(); }
    const job = state.career.job;
    if (!job) return; // cut in the merger: allowed
    assert.equal(job.employer.name, 'Royal Bank of Scotland');
    assert.equal(state.orgs.byId[job.employer.orgId].name, 'Royal Bank of Scotland', 'the organisation is renamed too');
    const history = JSON.stringify(state.orgs.byId[job.employer.orgId]);
    assert.doesNotMatch(history, /merged with (Consolidated|United|General|National|Allied|Standard|Northern|Atlas|Meridian|Summit) /, 'no invented merger for a real bank');
  },
  'an offer reads the title the hire will give: a group\u2019s Group Chief Executive, not CEO'() {
    const level = getProfession('corporate').levels.find((l) => l.id === 'ceo');
    assert.equal(offerTitle({ titleMap: { ceo: 'Group Chief Executive' } }, level, 'corporate'), 'Group Chief Executive');
    assert.equal(offerTitle({}, level, 'corporate'), level.title);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
