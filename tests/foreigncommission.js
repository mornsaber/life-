/**
 * Contract commissions in foreign armies (military/ForeignCommission.js): a real rank in that
 * country's own words, worn on its uniform; a residence permit, house, driver and tax relief for
 * the term; approval from home for American retirees; a decoration, an honorary rank and a line
 * in the service record and obituary at the end.
 *
 *   node tests/foreigncommission.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { commissionRank, commissionLines } from '../src/modules/military/ForeignCommissionRank.js';
import { routesTo } from '../src/modules/world/Migration.js';
import { uniformCard } from '../src/ui/Uniform.js';
import { obituaryText } from '../src/modules/people/Obituary.js';
import { clientOffers } from '../src/modules/military/Kingmakers.js';
import { setEraYear, yearNow } from '../src/modules/world/Eras.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function retiree(countryId, { grade = 5, nation = null, seed = 5, year = 2010 } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, gender: 'male', startYear: year });
  // A retiree of 52 in that year (the world as it stood then: colonies already independent).
  state.character.birthYear = year - 52;
  state.character.age = 52;
  setEraYear(yearNow(state));
  state.prompts = [];
  state.legal.record = [];
  state.career.job = null;
  state.military.history.push({ branch: 'army', specialty: 'infantry', track: 'officer', grade, rankTitle: 'Colonel', rankCode: nation ? 'OF-6' : 'O-6', discharge: 'retired', yearsOfService: 26, startAge: 22, endAge: 48, ...(nation ? { nation } : {}) });
  state.retirement.pensions = [...(state.retirement.pensions ?? []), { id: 'military', label: 'Army retired pay', annual: 60000, startAge: 48, source: 'military' }];
  return { engine, state };
}
const offer = (state, data, options) => {
  state.prompts.push({ id: 'fc1', type: 'warRoles.contract', icon: '🌍', title: 'An Offer from Abroad', text: '', data, options: options.map((id) => ({ id, label: id })) });
};

const tests = {
  'the rank is the country\'s own: Somali, Gulf Arabic, Francophone, Lusophone, Soviet-pattern'() {
    assert.equal(commissionRank('SO', 5).title, 'Gaashaanle Sare (Colonel)');
    assert.equal(commissionRank('SO', 5).service, 'Somali National Army');
    assert.equal(commissionRank('AE', 5).title, 'Aqid (Colonel)');
    assert.equal(commissionRank('ML', 6).title, 'Général de brigade');
    assert.equal(commissionRank('MZ', 5).title, 'Coronel');
    assert.equal(commissionRank('NG', 6).title, 'Brigadier');
    // Georgia's table starts at junior lieutenant: its colonel is one place up.
    assert.equal(commissionRank('GE', 5).title, 'Colonel');
  },
  'an American retiree signs without approval: a Somali colonel\'s commission, the retired pay withheld, the rank on the uniform'() {
    const { engine, state } = retiree('US');
    offer(state, { id: 'africa', country: 'SO', pay: 150000, consent: true }, ['accept', 'unapproved', 'decline']);
    engine.resolvePrompt('fc1', 'unapproved');
    const fc = state.foreignCommission;
    assert.ok(fc, 'commissioned');
    assert.equal(fc.title, 'Gaashaanle Sare (Colonel)');
    assert.equal(fc.consent, 'none');
    assert.ok(state.retirement.pensions.find((p) => p.id === 'military').suspended, 'retired pay withheld');
    assert.match(state.military.contract.title, /Gaashaanle Sare \(Colonel\) \(contract\), Somali National Army/);
    // Living there for the term, and free to move there on the contract permit.
    assert.equal(state.character.posting?.countryId, 'SO');
    const routes = routesTo(state, 'SO');
    assert.equal(routes[0].kind, 'contract');
    assert.ok(routes[0].ok);
    // The uniform is the Somali army's, with its rank.
    assert.match(uniformCard(state), /Gaashaanle Sare \(Colonel\), Somali National Army/);
    assert.match(VIEWS.military(state, {}), /Foreign Commission/);
    state.military.contract.risk = 0;
    state.prompts = [];
    const cash = state.finances.cash;
    engine.ageUp();
    assert.ok(state.finances.cash > cash, 'paid, and housed');
    state.prompts = [];
    engine.ageUp();
    assert.equal(state.foreignCommission, null, 'the term ended');
    assert.equal(state.military.contract, null);
    assert.ok(!state.retirement.pensions.find((p) => p.id === 'military').suspended, 'retired pay resumes');
    assert.equal(state.character.posting, null, 'home again');
    // Without approval, the decoration went to the State Department.
    assert.ok(!state.honors.some((h) => h.id === 'foreign.SO'));
    const lines = commissionLines(state);
    assert.match(lines[0], /^Gaashaanle Sare \(Colonel\), Somali National Army, 2010–2012 \(contract; rank held as honorary\)$/);
  },
  'with approval sought and given, the pay continues and the order is kept'() {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const { engine, state } = retiree('US', { seed });
      offer(state, { id: 'africa', country: 'NG', pay: 150000, consent: true }, ['accept', 'unapproved', 'decline']);
      engine.resolvePrompt('fc1', 'accept');
      const fc = state.foreignCommission;
      if (!fc) { assert.equal(state.military.contract ?? null, null, 'refused: no contract'); continue; }
      assert.equal(fc.consent, 'approved');
      assert.equal(fc.title, 'Colonel');
      assert.ok(!state.retirement.pensions.find((p) => p.id === 'military').suspended);
      state.military.contract.risk = 0;
      for (let i = 0; i < 2; i++) { state.prompts = []; engine.ageUp(); }
      const h = state.honors.find((x) => x.id === 'foreign.NG');
      assert.ok(h, 'decorated');
      assert.match(h.name, /Order of the Niger/);
      assert.ok(h.ribbon, 'on the ribbon rack');
      return;
    }
    assert.fail('approval never given in eight tries');
  },
  'a retired British brigadier advises a defence ministry as its own general, and wears its order by restricted permission'() {
    const { engine, state } = retiree('GB', { grade: 6, nation: 'GB' });
    const html = VIEWS.military(state, {});
    const cc = /data-action="kingmakers.advise" data-arg="([A-Z]{2})"/.exec(html)[1];
    engine.dispatch('kingmakers.advise', cc);
    const fc = state.foreignCommission;
    assert.ok(fc, 'commissioned');
    assert.equal(fc.grade >= 7, true, 'a major general\'s grade');
    assert.equal(fc.title, commissionRank(cc, 7).title);
    assert.ok(state.foreignAdvisor.title.startsWith(fc.title));
    assert.equal(fc.consent, null, 'no approval needed from London to work abroad');
    fc.fromAge -= 3;
    state.foreignAdvisor.readiness = 70;
    engine.dispatch('kingmakers.resignAdvisor');
    assert.equal(state.foreignCommission, null);
    const h = state.honors.find((x) => x.id === `foreign.${cc}`);
    assert.ok(h, 'decorated');
    assert.equal(h.wear, 'restricted');
    assert.equal(state.military.foreignCommissions.length, 1);
    state.character.alive = false;
    state.character.causeOfDeath = 'natural causes';
    assert.match(obituaryText(state), /held a foreign commission/);
  },
  'no commission from a state that did not yet exist'() {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const { state } = retiree('US', { seed, year: 1965 });
      state.world.seed = seed;
      for (let age = 40; age < 57; age++) { state.character.age = age; for (const cc of clientOffers(state)) assert.ok(!['AE', 'QA', 'BH', 'SS', 'TL'].includes(cc), `${cc} at age ${age}`); }
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} foreign commission test(s) failed`); process.exit(1); }
