/**
 * Clerical celibacy (community/Celibacy.js): a Catholic priest can't marry unless he leaves; what
 * leaving meant by era; a secret relationship; the married convert priests; Orthodox priests marry
 * before ordination and never become bishops married; Buddhist monks (and Japan from 1872).
 *
 *   node tests/celibacy.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { hire, levelCheck } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { marriageBlock } from '../src/modules/legal/Rights.js';
import { CelibacyModule, celibacyBond, laicisationIn, convertCheck, monksCelibate } from '../src/modules/community/Celibacy.js';
import { clergyEligibility } from '../src/modules/community/Religions.js';
import { yearNow } from '../src/modules/world/Eras.js';
import { celibacyCard } from '../src/ui/views/CelibacyCard.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life({ countryId = 'US', traditionId = 'catholic', year, age = 35 }, seed = 5) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, gender: 'male', startYear: year - age });
  state.character.age = age;
  state.legal.record = [];
  state.prompts = [];
  state.people.list = state.people.list.filter((p) => !['spouse', 'partner', 'fiance'].includes(p.relation));
  state.community.faith = { traditionId, congregation: 'Test House', attendance: 'devout', devoutYears: 10, joinedAge: 0, raised: true, role: null };
  assert.equal(yearNow(state), year);
  return { engine, state, ctx: engine.context() };
}
const job = (engine, professionId, levelId) => {
  const p = getProfession(professionId);
  const j = hire(engine.context(), { professionId, levelId, employer: createEmployer(new Random(1), engine.state, p, engine.state.character.regionId) });
  engine.state.prompts = [];
  return j;
};
const partner = (state, relation = 'partner') => { const p = { id: 'love', firstName: 'Maria', lastName: 'Y', gender: 'female', relation, alive: true, ageOffset: -2, relationship: 85, since: state.character.age - 2 }; state.people.list.push(p); return p; };
const logged = (state, re) => state.log.some((y) => y.entries.some((e) => re.test(e.text)));
const done = () => setCurrentCountry('US');

const tests = {
  'a Catholic priest can\'t marry; ordination ends the relationship you had'() {
    const { engine, state } = life({ year: 1990 });
    const p = partner(state);
    job(engine, 'catholicClergy', 'vicar');
    assert.equal(p.relation, 'friend', 'ended at seminary');
    assert.equal(celibacyBond(state)?.kind, 'latin');
    assert.match(marriageBlock(state, p) ?? '', /celibacy/);
    done();
  },
  'what leaving to marry meant: excommunication before 1964, Paul VI\'s dispensations, the 1980 norms'() {
    assert.equal(laicisationIn(1955, 35).granted, false);
    assert.equal(laicisationIn(1970, 35).granted, true);
    assert.equal(laicisationIn(1990, 35).granted, false);
    assert.equal(laicisationIn(1990, 50).granted, true);
    assert.equal(laicisationIn(2015, 35).granted, true);
  },
  'a secret love: the prompt, and leaving the priesthood to marry'() {
    const { engine, state, ctx } = life({ year: 1972 });
    job(engine, 'catholicClergy', 'vicar');
    const p = partner(state);
    CelibacyModule.onAgeUp(ctx);
    const q = state.prompts.find((x) => x.type === 'celibacy.secret');
    assert.ok(q, 'asked');
    assert.match(celibacyCard(state), /Under a vow/);
    engine.resolvePrompt(q.id, 'leave');
    assert.equal(state.career.job, null, 'left the parish');
    assert.ok(state.community.orders.laicized);
    assert.equal(marriageBlock(state, p), null, 'free to marry');
    assert.ok(logged(state, /Paul VI/));
    done();
  },
  'kept secret, it comes out sooner or later'() {
    const { engine, state, ctx } = life({ year: 2010 });
    job(engine, 'catholicClergy', 'pastor');
    partner(state);
    CelibacyModule.onAgeUp(ctx);
    engine.resolvePrompt(state.prompts.find((x) => x.type === 'celibacy.secret').id, 'secret');
    assert.ok(state.celibacy.secret);
    for (let i = 0; i < 40 && state.celibacy.secret; i++) { state.people.expecting = { since: state.character.age }; state.character.age += 1; CelibacyModule.onAgeUp(ctx); }
    assert.equal(state.celibacy.secret, null);
    assert.ok(logged(state, /came out|removed/));
    done();
  },
  'a married Episcopal priest becomes a Catholic priest under the Pastoral Provision (US, 1980 on), never a bishop'() {
    const early = life({ year: 1975, traditionId: 'anglican' });
    job(early.engine, 'anglicanClergy', 'vicar');
    early.state.people.list.push({ id: 'wife', firstName: 'Ann', lastName: 'Z', gender: 'female', relation: 'spouse', alive: true, ageOffset: 0, relationship: 80 });
    assert.equal(convertCheck(early.state).ok, false, 'not before 1980');
    const { engine, state, ctx } = life({ year: 1990, traditionId: 'anglican' });
    job(engine, 'anglicanClergy', 'vicar');
    state.people.list.push({ id: 'wife', firstName: 'Ann', lastName: 'Z', gender: 'female', relation: 'spouse', alive: true, ageOffset: 0, relationship: 80 });
    assert.equal(convertCheck(state).route, 'the Pastoral Provision');
    engine.dispatch('celibacy.convert');
    assert.equal(state.career.job?.professionId, 'catholicClergy');
    assert.ok(state.community.orders.marriedConvert);
    assert.doesNotMatch(clergyEligibility(state).reason ?? '', /celibate/, 'being married is no bar for him');
    state.prompts = [];
    CelibacyModule.onAgeUp(ctx);
    assert.ok(state.career.job, 'not laicised for being married');
    assert.equal(celibacyBond(state), null);
    const bishop = getProfession('catholicClergy').levels.find((l) => l.id === 'bishop');
    assert.ok(levelCheck(state, bishop).missing.some((m) => /never made a bishop/.test(m)));
    done();
  },
  'Orthodox priests marry before ordination, not after; married priests are never bishops'() {
    const { engine, state } = life({ year: 1990, traditionId: 'orthodoxChristian' });
    job(engine, 'clergy', 'minister');
    assert.equal(state.community.orders?.tradition, 'orthodoxChristian');
    const p = partner(state);
    assert.match(marriageBlock(state, p) ?? '', /Orthodox priest marries before ordination/);
    p.relation = 'spouse';
    assert.equal(celibacyBond(state), null, 'married before: fine');
    const regional = getProfession('clergy').levels.find((l) => l.id === 'regional');
    if (regional) assert.ok(levelCheck(state, regional).missing.some((m) => /Orthodox bishops/.test(m)));
    done();
  },
  'Buddhist monks: celibate in Thailand, married temple priests in Japan after 1872'() {
    assert.equal(monksCelibate('TH', 1990), true);
    assert.equal(monksCelibate('JP', 1850), true);
    assert.equal(monksCelibate('JP', 1900), false);
    assert.equal(monksCelibate('US', 1990), false);
    done();
  },
  'Anglican clergy marry freely'() {
    const { engine, state } = life({ year: 1960, traditionId: 'anglican' });
    job(engine, 'anglicanClergy', 'vicar');
    const p = partner(state, 'fiance');
    assert.equal(marriageBlock(state, p), null);
    assert.equal(p.relation, 'fiance');
    done();
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; setCurrentCountry('US'); console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
