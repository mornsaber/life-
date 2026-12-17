/**
 * Private firms and charities by name (world/NamedFirms.js, world/Charities.js): who hires in which
 * year, renames, mergers that carry your job, collapses that end it, contractors taking over city
 * services, charities and their law, aid postings, and a peerage for a captain of industry.
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { firmsFor, firmById, firmName, firmSuccessor, FirmsModule } from '../src/modules/world/NamedFirms.js';
import { charityLaw, CharitiesModule, crisesIn } from '../src/modules/world/Charities.js';
import { providerFor } from '../src/modules/politics/PublicServices.js';
import { setEraState } from '../src/modules/world/Eras.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (countryId, y, regionId = 'nyc') => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(4), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: y - 40 });
  state.character.birthYear = y - 40; state.character.age = 40; state.character.regionId = regionId; state.prompts = [];
  setEraState(state);
  return { engine, state };
};
const at = (engine, state, firmId, y) => {
  state.character.birthYear = y - 40;
  state.career.job = { professionId: 'accounting', levelId: 'senior', grade: 4, title: 'Senior Associate', salary: 80000, sector: 'private', yearsAtEmployer: 6, employer: { name: firmName(firmById(firmId), y - 1), firmId, size: 'enterprise', sector: 'private', benefits: { match: 0 } } };
  const ctx = engine.context();
  FirmsModule.onAgeUp(ctx);
  return state.career.job;
};

const tests = {
  'the firms of their day: the Big Eight in 1985, the Big Four in 2010'() {
    const names = (y) => firmsFor('accounting', 'US', y).map((f) => firmName(f, y));
    assert.ok(names(1985).includes('Arthur Andersen') && names(1985).includes('Peat, Marwick, Mitchell & Co.'));
    assert.ok(!names(1985).includes('KPMG'));
    assert.deepEqual(names(2010).sort(), ['Deloitte', 'Ernst & Young', 'KPMG', 'PwC'].sort());
  },
  'mergers carry you along, collapses end the job'() {
    assert.equal(firmSuccessor(firmById('twa'), 2002).id, 'american');
    assert.equal(firmSuccessor(firmById('lehman'), 2009), null);
    const { engine, state } = life('US', 2002);
    at(engine, state, 'andersen', 2002);
    assert.equal(state.career.job, null, 'Arthur Andersen is gone in 2002');
    const b = life('US', 1987);
    b.state.career.job = { professionId: 'accounting', levelId: 'senior', grade: 4, salary: 80000, sector: 'private', employer: { name: 'Peat, Marwick, Mitchell & Co.', firmId: 'pmm', size: 'enterprise', sector: 'private', benefits: { match: 0 } } };
    FirmsModule.onAgeUp(b.engine.context());
    if (b.state.career.job) assert.equal(b.state.career.job.employer.name, 'KPMG');
  },
  'a city contracting out its bins or its jail hires the firm of the day'() {
    const { state } = life('US', 1995);
    assert.equal(providerFor(state, 'sanitation', 'private').name, 'Waste Management, Inc.');
    assert.equal(providerFor(state, 'jail', 'private').name, 'Corrections Corporation of America');
    const old = life('US', 1960);
    assert.equal(providerFor(old.state, 'sanitation', 'private').name, 'a private waste hauler');
  },
  'charities by name and by law'() {
    const names = (pid, cc, y) => firmsFor(pid, cc, y).map((f) => firmName(f, y));
    assert.ok(names('aidWorker', 'GB', 1950).includes('Oxford Committee for Famine Relief'));
    assert.ok(names('aidWorker', 'GB', 1970).includes('Oxfam'));
    assert.ok(!names('aidWorker', 'FR', 1965).includes('Médecins Sans Frontières (MSF)'));
    const { state } = life('US', 1960);
    assert.match(charityLaw(state), /501\(c\)\(3\)/);
    const gb = life('GB', 1995, 'london');
    assert.match(charityLaw(gb.state), /Gift Aid/);
  },
  'aid postings go to the crises of the year'() {
    assert.ok(crisesIn(1985).some(([, , place]) => place === 'Ethiopia'));
    assert.ok(!crisesIn(1985).some(([, , place]) => place === 'Darfur'));
    const { engine, state } = life('GB', 1994, 'london');
    state.career.job = { professionId: 'aidWorker', levelId: 'field', grade: 3, salary: 30000, sector: 'private', employer: { name: 'Oxfam', firmId: 'oxfam', size: 'enterprise', sector: 'private', benefits: { match: 0 } } };
    CharitiesModule.resolvers.posting(engine.context(), { place: 'Rwanda and Goma' }, 'go');
    assert.equal(state.charity.posting.place, 'Rwanda and Goma');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} private-sector test(s) failed`); process.exit(1); }
