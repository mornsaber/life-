/**
 * Professional sport careers (career/sport/ProCareers.js): leagues by era and country, pay of its
 * day, contracts and agents, boxing purses, career-ending injuries, and life after the game.
 *
 *   node tests/procareers.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { leagueHere, payRatio, contractRules } from '../src/modules/career/sport/ProLeagues.js';
import { ProSportModule, ProSportResolvers, proOf, stageLabel } from '../src/modules/career/sport/ProCareers.js';
import { proSportCard } from '../src/ui/views/ProSportCards.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function athlete({ seed = 5, countryId = 'GB', levelId = 'starter', year = 2010, code = 'football', gender = 'male' } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - 24 });
  state.character.age = 24;
  state.character.gender = gender;
  state.stats.fitness = 90;
  state.prompts = [];
  const ctx = engine.context();
  hire(ctx, { professionId: 'athletics', levelId, employer: createEmployer(ctx.rng, state, getProfession('athletics'), state.character.regionId) });
  state.prompts = [];
  state.sport = { discipline: null, caps: 0, olympics: [], cups: [], pro: { code, seasons: 0, injuries: [], earned: 0, peak: 0, flags: {} } };
  return { engine, state, ctx };
}

const tests = {
  'leagues of their day: the Football League, the J.League, the IPL, outlawed boxing'() {
    const { state } = athlete({ year: 1900 });
    assert.match(leagueHere(state, 'football').top, /First Division/);
    assert.equal(leagueHere(state, 'football', { year: 1880 }), null, 'no professional football before 1885');
    assert.match(leagueHere(state, 'football', { year: 1995 }).top, /Premier League/);
    assert.equal(leagueHere(state, 'football', { cc: 'JP', year: 1980 }).status, 'semi');
    assert.match(leagueHere(state, 'football', { cc: 'JP', year: 1994 }).top, /J\.League/);
    assert.match(leagueHere(state, 'baseball', { cc: 'US', year: 1880 }).top, /National League/);
    assert.equal(leagueHere(state, 'boxing', { cc: 'SE', year: 1990 }).status, 'banned');
    assert.equal(leagueHere(state, 'athletics', { cc: 'GB', year: 1960 }).status, 'amateur');
    assert.equal(leagueHere(state, 'cricket', { cc: 'IN', year: 2010 }).t20, 'the Indian Premier League');
    state.character.gender = 'female';
    assert.equal(leagueHere(state, 'football', { year: 2000 }).status, 'amateur');
    assert.equal(leagueHere(state, 'football', { year: 2019 }).status, 'pro');
  },
  'pay of its day: the maximum wage, and the modern star'() {
    const old = athlete({ year: 1955, levelId: 'allStar' });
    assert.ok(payRatio(old.state, 'football', 'allStar', 3) <= 2, 'capped at about twice a working wage');
    const now = athlete({ year: 2020, countryId: 'US', levelId: 'allStar', code: 'baseball' });
    ProSportModule.onAgeUp(now.engine.context());
    assert.ok(now.state.career.job.salary > 3000000, `an MLB star: ${now.state.career.job.salary}`);
    assert.ok(old.state.career.job && payRatio(old.state, 'baseball', 'minor') <= 0.4, 'the minors pay next to nothing');
    assert.equal(contractRules(old.state, 'football'), 'retain');
    assert.equal(contractRules(now.state, 'baseball'), 'freeAgency');
  },
  'a debut, a stage, a card; a free transfer brings a signing-on fee under Bosman'() {
    const { engine, state } = athlete({ year: 2005, countryId: 'ES' });
    state.sport.club = { name: 'Riverside City', tier: 2, years: 0, wage: 900000 };
    ProSportModule.onAgeUp(engine.context());
    const p = proOf(state);
    assert.equal(p.debut, 24);
    assert.equal(stageLabel(state), 'the first team');
    p.lastYears = 0;
    state.sport.club = { name: 'Westvale United', tier: 3, years: 4, wage: 2000000 };
    const before = state.finances.cash;
    state.prompts = [];
    ProSportModule.onAgeUp(engine.context());
    assert.ok(state.finances.ledger.income.some((x) => x.source === 'Signing-on fee'), 'signing-on fee');
    assert.ok(state.finances.cash > before);
    assert.match(proSportCard(state), /Playing Career/);
    assert.match(proSportCard(state), /Bosman/);
    assert.ok(VIEWS.career(state).includes('Your Playing Career'));
  },
  'a boxer fights for purses, keeps a record, and the damage adds up'() {
    const { engine, state } = athlete({ year: 1950, countryId: 'US', code: 'boxing' });
    for (let i = 0; i < 4 && state.career.job; i++) { state.prompts = []; ProSportModule.onAgeUp(engine.context()); state.character.age += 1; }
    const p = proOf(state);
    assert.ok(p.record.w + p.record.l > 0, 'fights');
    assert.ok(p.damage > 0);
    assert.ok(state.finances.ledger.income.some((x) => /Purse/.test(x.source)));
  },
  'an injury before the surgery existed usually ends it; afterwards, the second career'() {
    const { engine, state } = athlete({ year: 1960 });
    ProSportModule.onAgeUp(engine.context());
    const ctx = engine.context();
    ProSportResolvers.injury(ctx, { what: 'a torn cruciate ligament', surgery: false }, 'retire');
    assert.equal(state.career.job, null, 'retired hurt');
    state.prompts = [];
    ProSportModule.onAgeUp(engine.context());
    const p = proOf(state);
    assert.equal(p.retiredAt, 24);
    state.character.age = 25;
    ProSportModule.onAgeUp(engine.context());
    const second = state.prompts.find((x) => x.type === 'proSport.second');
    assert.ok(second, 'what now?');
    ProSportResolvers.second(engine.context(), {}, 'scout');
    assert.equal(p.gig, 'scout');
    ProSportResolvers.slide(engine.context(), { kind: 'lifestyle' }, 'keep');
    assert.ok(state.finances.ledger.expenses.some((x) => x.reason === 'Keeping up the lifestyle'));
  },
  'a scouted boy goes into the youth route and may sign professional'() {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(9), modules: MODULES });
    const state = engine.newLife({ countryId: 'GB', startYear: 1990 });
    state.character.age = 14;
    state.sport = { pro: { code: null, seasons: 0, injuries: [], earned: 0, peak: 0, flags: {} } };
    const ctx = engine.context();
    const c = ctx.rng.chance; ctx.rng.chance = () => true;
    try { ProSportResolvers.scout(ctx, { code: 'football', route: 'the club academy' }, 'trial'); } finally { ctx.rng.chance = c; }
    assert.equal(proOf(state).youth.route, 'the club academy');
    assert.match(proSportCard(state), /academy/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
if (failed) process.exit(1);
