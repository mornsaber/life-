/**
 * Household staff with perks, and protection for anyone worth guarding.
 *
 *   node tests/protection.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { coverOf, threatOf, kidnapFactor, stateCover, stateAssessment, alertOf, enmityOf, detailOf } from '../src/modules/life/Protection.js';
import { formerLeaderUntil } from '../src/modules/politics/OfficeLife.js';
import { ProtectionDutyModule, onProtection, principalThreat } from '../src/modules/publicsafety/ProtectionDuty.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { chauffeured, PERKS, STAFF } from '../src/modules/life/Property.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, year, age = 40) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(3), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age });
  state.character.age = age; state.prompts = []; state.finances.cash = 5e7;
  return { engine, state };
};

const tests = {
  'your detail are people; enemies you made raise the threat; ex-presidents by the law of the day'() {
    const { engine, state } = life('US', 2005);
    state.politics.office = { id: 'president', approval: 50, termYearsLeft: 4 };
    engine.ageUp();
    assert.ok(detailOf(state).length >= 3, 'a detail with names');
    assert.ok(detailOf(state)[0].role.startsWith('Principal'));
    const before = threatOf(state).threat;
    state.laws.enacted.push({ age: state.character.age, lawId: 'x', sponsor: 'you' }, { age: state.character.age, lawId: 'y', sponsor: 'you' });
    assert.ok(enmityOf(state).enmity >= 10 && threatOf(state).threat >= Math.min(100, before), 'laws you pushed make enemies');
    const at = (y) => { const s = life('US', y).state; return formerLeaderUntil(s, { president: true }); };
    assert.equal(at(1990), null, 'for life');
    assert.equal(at(2005) - 40, 10, 'ten years, 1997–2012');
    assert.equal(at(2020), null, 'for life again from 2013');
    assert.equal(at(1955), 40, 'nothing before 1965');
  },
  'guarding a principal: assigned, overtime by budget, the threat by alert'() {
    const { engine, state } = life('US', 2005, 30);
    const p = getProfession('usss');
    const ctx = engine.context();
    hire(ctx, { professionId: 'usss', levelId: p.levels[1].id, employer: createEmployer(ctx.rng, state, p, state.character.regionId) });
    assert.ok(onProtection(state));
    ProtectionDutyModule.onAgeUp(engine.context());
    assert.ok(state.protectionDuty.principal, 'a principal');
    assert.ok(principalThreat(state) > 0);
  },
  'state protection is assessed: threat, budget, the national alert, a recent attack'() {
    const { state } = life('US', 2005);
    state.politics.office = { id: 'president', approval: 50, termYearsLeft: 4 };
    const a = stateAssessment(state);
    assert.ok(a, 'a president has a detail');
    assert.ok(alertOf('GB', 1985), 'the Troubles');
    assert.ok(a.factors.some(([l]) => /9\/11/.test(l)), 'the years after 9/11 raise it');
    const base = a.cover;
    state.serviceBudget = { police: 0.65 };
    assert.ok(stateAssessment(state).cover < base, 'budget cuts thin the detail');
    state.serviceBudget = { police: 1 };
    state.protection.raisedUntil = state.character.age + 2;
    assert.ok(stateAssessment(state).cover > base, 'raised after an attack');
    state.protection.declined = true;
    assert.equal(stateCover(state), null, 'declined');
  },
  'every post has a perk, and staff have skill and loyalty'() {
    for (const role of Object.keys(STAFF)) assert.ok(PERKS[role], role);
    const { engine, state } = life('GB', 1905);
    engine.dispatch('property.hire', 'chauffeur|agency');
    const s = state.property.staff[0];
    assert.ok(s.skill >= 50 && s.loyalty > 0);
    assert.ok(chauffeured(state), 'driven by your chauffeur');
    const before = s.loyalty;
    engine.dispatch('property.reward', s.id);
    assert.ok(s.loyalty > before);
    assert.match(VIEWS.property(state, {}), /no drink-driving/);
  },
  'a secretary helps at work; a butler raises your standing'() {
    const { engine, state } = life('GB', 1900);
    for (const role of ['maid', 'cook', 'housekeeper', 'butler', 'secretary']) engine.dispatch('property.hire', role);
    assert.ok(state.property.staff.some((x) => x.role === 'butler'));
    const standing = state.society?.standing ?? 0;
    state.prompts = []; engine.ageUp();
    assert.ok((state.society?.standing ?? 0) > standing);
  },
  'cover adds up: your team, a bodyguard, an armoured car; posture scales it'() {
    const { engine, state } = life('IT', 1976);
    assert.equal(coverOf(state).cover, 0);
    assert.ok(threatOf(state).kidnap > threatOf(state).threat, 'kidnapping was an industry in 1970s Italy');
    engine.dispatch('protection.firm', 2);
    engine.dispatch('protection.armour');
    engine.dispatch('property.hire', 'bodyguard');
    const c = coverOf(state).cover;
    assert.ok(c >= 40, `cover ${c}`);
    engine.dispatch('protection.posture', 'low');
    assert.ok(coverOf(state).cover < c);
    assert.match(VIEWS.property(state, {}), /Protection/);
  },
  'no armoured cars before 1930; kidnap hot spots by place and year'() {
    const { engine, state } = life('GB', 1900);
    engine.dispatch('protection.armour');
    assert.ok(!state.protection.armoured);
    assert.equal(kidnapFactor('IT', 1960), 1);
    assert.ok(kidnapFactor('CO', 1995) > 1);
  },
  'heads of government get the state\'s detail, and can turn it down'() {
    const { engine, state } = life('US', 2000, 55);
    state.politics.office = { id: 'president', approval: 50, termYearsLeft: 4 };
    assert.match(stateCover(state)?.agency ?? '', /Secret Service/);
    engine.dispatch('protection.decline');
    assert.equal(stateCover(state), null);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
if (failed) process.exit(1);
