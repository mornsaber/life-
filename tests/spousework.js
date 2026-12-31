/**
 * Your spouse's work (people/SpouseWork.js): who worked by era and country, children and
 * career breaks, the marriage bar, the women's rate, the choices you make together, joint or
 * separate money, how the couple is taxed, and where it shows (People and Money tabs).
 *
 *   node tests/spousework.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { money } from '../src/ui/Components.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { spouseWorkOdds, rollWork, spouseYear, spouseEarnings, spouseKept, purseBlock, wifeWorkLaw } from '../src/modules/people/SpouseWork.js';
import { coupleTaxMode, coupleTax } from '../src/modules/life/Taxes.js';
import { spouseWorkLine } from '../src/ui/views/SpouseWork.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** You at 30 in `year`, married to `spouse` (female by default), in `countryId`. */
function married(countryId, year, { gender = 'male', spouse = {}, professionId = 'corporate', grade = 3, seed = 5 } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - 30, gender });
  state.character.age = 30;
  state.prompts = [];
  state.people.list = state.people.list.filter((p) => ['mother', 'father'].includes(p.relation));
  const prof = getProfession(professionId);
  const level = prof.levels.find((l) => (l.grade ?? 0) >= grade) ?? prof.levels[0];
  const p = { id: 'sp', firstName: 'Robin', lastName: state.character.lastName, gender: 'female', relation: 'spouse', alive: true, relationship: 85, compatibility: 90, ageOffset: 0, since: 28,
    job: level.title, sector: prof.sector, income: 50000, careerIncome: 50000, career: { professionId, levelId: level.id, years: 2, inField: 6, awards: [], postings: [], elite: null, record: [] }, ...spouse };
  state.people.list.push(p);
  return { engine, state, ctx: engine.context(), p };
}
const done = () => setCurrentCountry('US');
const texts = (state) => state.log.flatMap((y) => y.entries.map((e) => e.text));
const fullTimeShare = (state, p, n = 1500) => {
  const rng = new Random(11);
  let full = 0;
  for (let i = 0; i < n; i++) if (rollWork(state, { ...p, work: {} }, rng) === 'full') full += 1;
  return full / n;
};

const tests = {
  'a British wife in 1955 rarely works full-time; in 1995 she often does'() {
    const a = married('GB', 1955);
    const ft55 = fullTimeShare(a.state, a.p);
    const b = married('GB', 1995);
    const ft95 = fullTimeShare(b.state, b.p);
    done();
    assert.ok(ft55 < 0.3, `1955: ${ft55}`);
    assert.ok(ft95 > 0.4, `1995: ${ft95}`);
    assert.ok(ft95 > ft55 * 1.6, 'the two-income household rose');
  },
  'a Soviet wife works; an Irish wife in 1965 seldom does; a husband nearly always does'() {
    const su = married('RU', 1975);
    const ie = married('IE', 1965);
    const man = married('GB', 1955, { gender: 'female', spouse: { gender: 'male' } });
    done();
    assert.ok(spouseWorkOdds(su.state, su.p).work > 0.8);
    assert.ok(spouseWorkOdds(ie.state, ie.p).work < 0.15);
    assert.ok(spouseWorkOdds(man.state, man.p).work > 0.9);
  },
  'a baby at home is a career break for many mothers, less so later in the century'() {
    const odds = (year) => {
      const { state, p } = married('US', year);
      const without = spouseWorkOdds(state, p).work;
      state.people.list.push({ id: 'kid', firstName: 'Kit', relation: 'child', gender: 'male', alive: true, ageOffset: -29, custody: 'you', relationship: 80 });
      return [without, spouseWorkOdds(state, p).work];
    };
    const [w60, b60] = odds(1960);
    const [w05, b05] = odds(2005);
    done();
    assert.ok(b60 < w60 * 0.6, `1960: ${b60} vs ${w60}`);
    assert.ok(b05 / w05 > b60 / w60, 'mothers of small children went back sooner');
  },
  'the marriage bar ends a teacher wife\'s post in 1934 (London lifted it in 1935), not in 1950'() {
    const a = married('GB', 1934, { professionId: 'education' });
    spouseYear(a.ctx, new Random(2));
    assert.equal(a.p.job, null, 'she had to resign');
    assert.equal(a.p.work.status, 'barred');
    assert.equal(spouseEarnings(a.state, a.p), 0);
    assert.ok(texts(a.state).some((t) => /married women aren't kept on in teaching/.test(t)));
    assert.match(spouseWorkLine(a.state), /marriage bar/);
    const b = married('GB', 1950, { professionId: 'education' });
    b.p.work = { status: 'full', fte: 1 };
    spouseYear(b.ctx, new Random(2));
    done();
    assert.notEqual(b.p.work.status, 'barred', 'the bar went with the Education Act 1944');
  },
  'before equal pay a wife earns the women\'s rate, and part-time halves it'() {
    const a = married('GB', 1960, { professionId: 'retail', spouse: { work: { status: 'full', fte: 1 } } });
    const before = spouseEarnings(a.state, a.p);
    a.p.work.fte = 0.5;
    const part = spouseEarnings(a.state, a.p);
    const b = married('GB', 2010, { professionId: 'retail', spouse: { work: { status: 'full', fte: 1 } } });
    const after = spouseEarnings(b.state, b.p);
    done();
    assert.equal(before, Math.round(50000 * 0.75));
    assert.equal(part, Math.round(50000 * 0.75 * 0.5));
    assert.equal(after, 50000);
  },
  'the spouse\'s pay goes into the household ledger and shows on the People and Money tabs'() {
    const { engine, state, p } = married('US', 1995, { spouse: { work: { status: 'full', fte: 1, employer: 'Meridian Inc.' } } });
    state.character.age = 29;
    engine.ageUp();
    const line = state.finances.lastLedger.income.find((i) => i.spouse);
    assert.ok(line, 'the spouse\'s income is in the ledger');
    assert.match(line.source, /Robin's income/);
    assert.ok(line.amount > 40000);
    assert.ok(state.finances.lastLedger.expenses.some((e) => /Robin's personal spending/.test(e.reason)), 'and their own spending out of it');
    p.job ??= 'Analyst'; p.work.status = 'full';
    const people = VIEWS.people(state, {});
    assert.match(people, /Robin<\/b>: [^<]*Meridian Inc\./, 'job and employer on the partner card');
    assert.ok(people.includes(money(spouseEarnings(state, p))), 'their pay on the partner card');
    assert.match(people, /spouseWork\.ask/, 'a button to talk about it');
    const moneyTab = VIEWS.money(state, {});
    assert.match(moneyTab, /Robin's pay/);
    assert.ok(moneyTab.includes(money(line.amount)), 'last year\'s pay on the Money tab');
    done();
  },
  'ask your wife to stay home with the baby (1955), and a husband at home to go back to work (2005)'() {
    const a = married('US', 1955, { spouse: { work: { status: 'full', fte: 1 } } });
    a.state.people.list.push({ id: 'kid', firstName: 'Kit', relation: 'child', gender: 'male', alive: true, ageOffset: -29, custody: 'you', relationship: 80 });
    a.engine.dispatch('spouseWork.ask');
    assert.equal(a.p.work.status, 'home');
    assert.equal(a.p.job, null);
    assert.equal(a.p.work.asked, 'home');
    a.engine.dispatch('spouseWork.ask');
    assert.equal(a.p.work.status, 'home', 'once a year');
    // The choice holds through the years that follow.
    spouseYear(a.ctx, new Random(3));
    assert.equal(a.p.work.status, 'home');
    const b = married('US', 2005, { gender: 'female', spouse: { gender: 'male', job: null, income: 0, homemaker: true, work: { status: 'home', fte: 1 } } });
    b.engine.dispatch('spouseWork.ask');
    done();
    assert.ok(['full', 'part', 'seeking'].includes(b.p.work.status), b.p.work.status);
    assert.equal(b.p.work.asked, 'work');
  },
  'part-time or full-time hours'() {
    const { engine, state, p } = married('GB', 1990, { spouse: { work: { status: 'full', fte: 1 } } });
    engine.dispatch('spouseWork.hours');
    done();
    const changed = p.work.status === 'part';
    assert.ok(changed || texts(state).some((t) => /wouldn't change/.test(t)));
    if (changed) assert.equal(p.work.fte, 0.5);
  },
  'separate accounts where the law allows them, not for a French wife in 1960'() {
    const a = married('US', 2000, { gender: 'female', spouse: { gender: 'male', income: 120000 } });
    a.state.finances.lastYear = { living: 40000 };
    assert.equal(spouseKept(a.state, a.p), 60000, 'joint: half');
    a.engine.dispatch('spouseWork.purse');
    assert.equal(a.state.people.purse, 'separate');
    assert.equal(spouseKept(a.state, a.p), 100000, 'separate: half the bills, the rest theirs');
    const b = married('FR', 1960, { gender: 'female', spouse: { gender: 'male' } });
    assert.match(purseBlock(b.state), /coverture|consent/);
    b.engine.dispatch('spouseWork.purse');
    assert.notEqual(b.state.people.purse, 'separate');
    assert.ok(wifeWorkLaw(b.state)?.strong, 'her husband may forbid her a job');
    const c = married('FR', 1970, { gender: 'female', spouse: { gender: 'male' } });
    done();
    assert.equal(wifeWorkLaw(c.state), null);
  },
  'married couples taxed jointly, separately or as one, by country and year'() {
    const at = (cc, y) => married(cc, y).state;
    const modes = [['US', 1940], ['US', 1950], ['GB', 1985], ['GB', 1995], ['DE', 1960], ['IE', 1975]].map(([cc, y]) => coupleTaxMode(at(cc, y)));
    const gb95 = at('GB', 1995);
    const gb85 = at('GB', 1985);
    done();
    assert.deepEqual(modes, ['separate', 'split', 'aggregate', 'separate', 'split', 'aggregate']);
    const progressive = (x) => (x > 30000 ? (x - 30000) * 0.4 + 3000 : x * 0.1);
    assert.ok(coupleTax(gb95, progressive, 100000, 0.5) < coupleTax(gb85, progressive, 100000, 0.5), 'two earners pay less taxed separately');
    assert.equal(coupleTax(gb95, progressive, 100000, 0), progressive(100000), 'a single earner gets nothing from it');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; setCurrentCountry('US'); console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
