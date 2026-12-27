/**
 * Inheritance law by country and era (people/InheritanceLaw.js): the death duties of their day,
 * gifts and the look-back, the widow's and the children's rights, children born outside marriage,
 * daughters under the law of the line, and who takes a title.
 *
 *   node tests/inheritancelaw.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { settleEstate, heirShares } from '../src/modules/people/Legacy.js';
import { parentsEstate } from '../src/modules/people/Succession.js';
import {
  dutyRegime, historicDeathDuty, payYear, giftLookback, outsideShare, lineWeights, titleHeir, markBirth, inheritanceLawLines, spouseRight,
} from '../src/modules/people/InheritanceLaw.js';
import { inheritanceLawNote } from '../src/ui/views/InheritanceLawCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A life in `year`, aged `age`. */
const life = (countryId, year, { age = 60, gender = 'male', seed = 3 } = {}) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age, gender });
  state.character.age = age;
  state.people.list = state.people.list.filter((p) => !['spouse', 'child', 'sibling'].includes(p.relation));
  state.prompts = [];
  // Raised Hindu (or nothing): Muslim personal law is its own case.
  state.community = { ...(state.community ?? {}), upbringing: countryId === 'IN' ? 'hindu' : null, faith: null };
  return { engine, state, ctx: engine.context() };
};
let n = 0;
const person = (state, relation, extra = {}) => {
  const p = { id: `per_l${++n}`, firstName: `${relation}${n}`, lastName: 'Test', gender: 'female', relation, ageOffset: relation === 'child' ? -30 : 0, relationship: 70, alive: true, income: 0, ...extra };
  state.people.list.push(p);
  return p;
};
const share = (shares, id) => shares.filter((s) => s.to === id).reduce((a, s) => a + s.share, 0);
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

const tests = {
  'Britain: Harcourt\'s estate duty, Cripps\'s 80%, the spouse exempt from 1975, today\'s law after 1988'() {
    try {
      const a = life('GB', 1900);
      assert.match(dutyRegime(a.state).name, /Harcourt/);
      const big = 20000 * payYear(a.state);
      assert.ok(near(historicDeathDuty(a.state, big).total / big, 0.08, 0.001), '8% on a millionaire\'s estate, 1900');
      const b = life('GB', 1955);
      const huge = 3000 * payYear(b.state);
      assert.ok(near(historicDeathDuty(b.state, huge).total / huge, 0.8, 0.001), '80% in the 1950s');
      assert.equal(historicDeathDuty(b.state, huge, { spouseShare: 1 }).total, historicDeathDuty(b.state, huge).total, 'the widow paid too');
      const c = life('GB', 1980);
      assert.equal(historicDeathDuty(c.state, huge, { spouseShare: 1 }).total, 0, 'capital transfer tax spared the spouse');
      assert.equal(dutyRegime(life('GB', 2000).state), null, 'today\'s inheritance tax');
    } finally { setCurrentCountry('US'); }
  },
  'the US: none before 1916, 77% in 1950, none in 2010, half the widow\'s share free from 1948'() {
    const a = life('US', 1910);
    assert.equal(historicDeathDuty(a.state, 1e9).total, 0);
    const b = life('US', 1950);
    const huge = 10000 * payYear(b.state);
    const t = historicDeathDuty(b.state, huge).total;
    assert.ok(t / huge > 0.7 && t / huge < 0.77, `${t / huge}`);
    assert.ok(historicDeathDuty(b.state, huge, { spouseShare: 1 }).total < t, 'the marital deduction');
    assert.equal(historicDeathDuty(b.state, 5 * payYear(b.state)).total, 0, 'a modest estate pays nothing');
    assert.equal(historicDeathDuty(life('US', 2010).state, 1e9).total, 0);
    assert.equal(dutyRegime(life('US', 2026, { age: 50 }).state), null, 'today');
  },
  'abolitions and exemptions: India 1953–85, Sweden 2004, Australia 1979, Germany\'s children before 1919'() {
    try {
      const i = life('IN', 1960);
      assert.ok(historicDeathDuty(i.state, 1000 * payYear(i.state)).total > 0);
      assert.equal(historicDeathDuty(life('IN', 1940).state, 1e9).total, 0);
      assert.equal(historicDeathDuty(life('IN', 1990).state, 1e9).total, 0);
      assert.equal(historicDeathDuty(life('SE', 2010).state, 1e9).total, 0);
      assert.ok(historicDeathDuty(life('SE', 1990).state, 1e9).total > 0);
      assert.equal(historicDeathDuty(life('AU', 1985).state, 1e9).total, 0);
      assert.equal(historicDeathDuty(life('DE', 1910).state, 1e9).total, 0, 'the 1906 Reich tax spared children');
      assert.ok(historicDeathDuty(life('DE', 1930).state, 1e9).total > 0);
    } finally { setCurrentCountry('US'); }
  },
  'a rich British estate in 1955 settles with estate duty, and the books balance'() {
    try {
      const { state } = life('GB', 1955, { age: 70 });
      person(state, 'child', { gender: 'male' });
      state.finances.cash = Math.round(1500 * payYear(state));
      state.character.alive = false;
      const l = settleEstate(state);
      assert.ok(l.tax > l.assets * 0.5, `duty ${l.tax} of ${l.assets}`);
      const paid = l.funeral + l.debtsPaid + l.probate + l.tax + l.bequests.reduce((a, b) => a + b.amount, 0);
      assert.equal(paid, l.assets);
    } finally { setCurrentCountry('US'); }
  },
  'a gift is clawed back inside the look-back, and free after it'() {
    try {
      const { state } = life('GB', 1960, { age: 70 });
      assert.equal(giftLookback(state), 5);
      const unit = payYear(state);
      state.people.plan.giftLog = [{ age: 68, amount: 200 * unit, to: 'x' }];
      const inside = historicDeathDuty(state, 200 * unit).total;
      state.people.plan.giftLog = [{ age: 60, amount: 200 * unit, to: 'x' }];
      const after = historicDeathDuty(state, 200 * unit).total;
      assert.ok(inside > after * 2, `${inside} vs ${after}`);
    } finally { setCurrentCountry('US'); }
  },
  'children born outside marriage: nothing from a father in England before 1970, equal after'() {
    assert.equal(outsideShare('GB', 1950), 0);
    assert.equal(outsideShare('GB', 1950, { fromMother: true }), 1);
    assert.equal(outsideShare('GB', 1990), 1);
    assert.equal(outsideShare('FR', 1990, { adulterine: true }), 0.5);
    assert.equal(outsideShare('FR', 2005, { adulterine: true }), 1);
    assert.equal(outsideShare('JP', 2000), 0.5);
    assert.equal(outsideShare('US', 1960), 0);
    assert.equal(outsideShare('US', 1980), 1);
    try {
      const { state } = life('GB', 1950);
      const a = person(state, 'child');
      const b = person(state, 'child', { bornOutside: 'natural' });
      assert.equal(share(heirShares(state), b.id), 0);
      assert.ok(near(share(heirShares(state), a.id), 1));
      const later = life('GB', 1995);
      const c = person(later.state, 'child');
      const d = person(later.state, 'child', { bornOutside: 'natural' });
      assert.ok(near(share(heirShares(later.state), c.id), share(heirShares(later.state), d.id)));
      // A birth to an unmarried parent is marked.
      const kid = { relation: 'child', otherParentId: null };
      markBirth(later.state, kid);
      assert.equal(kid.bornOutside, 'natural');
    } finally { setCurrentCountry('US'); }
  },
  'daughters and the line: Mitakshara, the Hindu Succession Act, the Qing code, the Meiji household, Korea'() {
    const kids = [{ id: 's', gender: 'male', age: 30 }, { id: 'd', gender: 'female', age: 32 }, { id: 's2', gender: 'male', age: 25 }];
    try {
      assert.deepEqual(lineWeights(life('IN', 1940).state, kids).w, [1, 0, 1]);
      assert.deepEqual(lineWeights(life('IN', 1980).state, kids).w, [1, 0.75, 1]);
      assert.equal(lineWeights(life('IN', 2010).state, kids), null, 'equal coparceners from 2005');
      const muslim = life('IN', 1980);
      muslim.state.community.upbringing = 'sunni';
      assert.deepEqual(lineWeights(muslim.state, kids).w, [2, 1, 2], 'the Shariat Act 1937');
      assert.deepEqual(lineWeights(life('CN', 1920).state, kids).w, [1, 0, 1]);
      assert.equal(lineWeights(life('CN', 1990).state, kids), null);
      assert.deepEqual(lineWeights(life('JP', 1930).state, kids, { intestate: false }).w, [1, 0, 0], 'the eldest son takes the household');
      assert.deepEqual(lineWeights(life('KR', 1970).state, kids).w, [1.5, 0.5, 1]);
      assert.equal(lineWeights(life('KR', 2000).state, kids), null);
    } finally { setCurrentCountry('US'); }
  },
  'your parents\' estate in India in 1940 goes to your brother, not you'() {
    try {
      const { state, ctx } = life('IN', 1940, { age: 40, gender: 'female' });
      person(state, 'sibling', { gender: 'male', ageOffset: 2 });
      const before = state.finances.cash;
      parentsEstate(ctx, 50000);
      assert.equal(state.finances.cash, before, 'a daughter took nothing beside a son');
      assert.ok(state.log.some((b) => (b.entries ?? []).some((e) => /Mitakshara/.test(e.text ?? ''))), 'and was told why');
    } finally { setCurrentCountry('US'); }
  },
  'a spouse cut out of the will is owed the elective share; Scotland\'s legitim'() {
    const { state } = life('US', 1990);
    const sp = person(state, 'spouse', { gender: 'female' });
    person(state, 'child');
    state.people.will = { plan: 'children', age: 60 };
    assert.equal(spouseRight(state).floor, 1 / 3);
    assert.ok(near(share(heirShares(state), sp.id), 1 / 3), 'a third');
    try {
      const s = life('GB', 1990);
      s.state.character.regionId = 'edinburgh';
      const kid = person(s.state, 'child');
      person(s.state, 'spouse', { gender: 'female' });
      s.state.people.will = { plan: 'spouse', age: 60 };
      assert.ok(share(heirShares(s.state), kid.id) >= 1 / 3 - 1e-6, 'legitim');
    } finally { setCurrentCountry('US'); }
  },
  'titles: heirs male in Britain, the eldest child in Spain from 2006'() {
    const kids = [{ id: 'a', gender: 'female' }, { id: 'b', gender: 'female' }];
    assert.equal(titleHeir({ cc: 'GB', kind: 'hereditary' }, kids, 2020), null);
    assert.equal(titleHeir({ cc: 'GB', kind: 'hereditary' }, [...kids, { id: 'c', gender: 'male' }], 2020).id, 'c');
    assert.equal(titleHeir({ cc: 'ES', kind: 'hereditary' }, [...kids, { id: 'c', gender: 'male' }], 2010).id, 'a');
    assert.equal(titleHeir({ cc: 'ES', kind: 'hereditary' }, [...kids, { id: 'c', gender: 'male' }], 1990).id, 'c');
  },
  'before the duty falls: the prompt, and a gift that leaves the estate'() {
    try {
      let asked = false;
      for (let seed = 1; seed < 30 && !asked; seed++) {
        const { engine, state } = life('GB', 1955, { age: 66, seed });
        const kid = person(state, 'child', { gender: 'male' });
        state.finances.cash = Math.round(2000 * payYear(state));
        for (let y = 0; y < 4 && !asked; y++) {
          state.prompts = [];
          engine.ageUp();
          const p = state.prompts.find((q) => q.type === 'inheritLaw.planning');
          if (!p) continue;
          asked = true;
          assert.ok(p.options.some((o) => o.id === 'trust'), 'a discretionary trust still shelters, before 1969');
          const cash = state.finances.cash;
          engine.resolvePrompt(p.id, 'give');
          assert.ok(state.finances.cash < cash);
          assert.ok(state.people.plan.giftLog.some((g) => g.to === kid.id));
        }
      }
      assert.ok(asked, 'asked');
    } finally { setCurrentCountry('US'); }
  },
  'the card names the duty of the day'() {
    try {
      const { state } = life('GB', 1955);
      person(state, 'child', { bornOutside: 'natural' });
      const lines = inheritanceLawLines(state).join(' ');
      assert.match(lines, /Estate duty/);
      assert.match(lines, /no right to inherit/);
      assert.match(inheritanceLawNote(state), /Death duties and heirs/);
    } finally { setCurrentCountry('US'); }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
