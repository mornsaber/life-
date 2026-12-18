/**
 * The public service in history: what the play-tests found (no Selective Service in the 1870s, no
 * 2022 church in 1873), teachers' and police pay scales, the scandals and purges, the state
 * companies' crises and share offers, mortgages in their years, China's cadre grades, India's state
 * services and the Gulf's citizens-only government posts.
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession, professionsFor } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire, applicationEligibility } from '../src/modules/career/CareerEngine.js';
import { officialGrade } from '../src/modules/career/PaySchedules.js';
import { PUBLIC_SCANDALS, PublicScandalsModule } from '../src/modules/publicservice/PublicScandals.js';
import { StateEnterprisesModule, SHARE_OFFERS } from '../src/modules/world/StateEnterprises.js';
import { loanInEra } from '../src/modules/world/Eras.js';
import { loansFor } from '../src/modules/realestate/MortgageSystem.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (countryId, region, y, gender = 'male') => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(5), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: y - 30, gender });
  state.character.birthYear = y - 30; state.character.age = 30; state.character.regionId = region; state.prompts = [];
  return { engine, state };
};
const grade = (pid, levelId, cc, y) => { const p = getProfession(pid); const l = p.levels.find((x) => x.id === levelId); return officialGrade(p, l.grade, { levelId, title: l.title }, cc, y); };
const texts = (state) => state.log.flatMap((e) => (e.entries ?? []).map((x) => x.text));

const tests = {
  'no Selective Service registration before 1980'() {
    const { engine, state } = life('US', 'nyc', 1874);
    state.character.age = 25;
    for (let i = 0; i < 2; i++) { state.prompts = []; engine.ageUp(); }
    assert.ok(!texts(state).some((t) => /Selective Service/.test(t)), 'nothing about the Selective Service in the 1870s');
  },
  'teachers and police on their own pay scales'() {
    assert.equal(grade('education', 'teacher', 'GB', 1980), 'Burnham Scale 1');
    assert.equal(grade('education', 'teacher', 'GB', 2010), 'Main Pay Range');
    assert.equal(grade('education', 'teacher', 'US', 1910), null, 'no single salary schedule before 1921');
    assert.match(grade('police', 'officer', 'GB', 2020), /^PC pay (point \d|scale)$/, 'a constable is on the PC points');
    assert.equal(grade('police', 'lieutenant', 'GB', 2020), 'Inspector scale', 'no fixed point pinned to a rank');
    assert.equal(grade('statePolice', 'trooper', 'DE', 2000), 'A 7');
    assert.equal(grade('cn_ministry', 'chief', 'CN', 2000), 'Deputy bureau level (fujuji)');
    assert.equal(grade('cn_ministry', 'chief', 'CN', 1980), 'Admin. Grade 13');
  },
  'scandals in their years, once a life, with consequences'() {
    for (const s of PUBLIC_SCANDALS) assert.ok(s.from <= s.until && s.options.length >= 2, s.id);
    const { engine, state } = life('US', 'dc', 1950);
    hire(engine.context(), { professionId: 'ministry', levelId: 'specialist', employer: createEmployer(new Random(1), state, getProfession('ministry'), 'dc') });
    PublicScandalsModule.resolvers.event(engine.context(), { id: 'loyaltyBoard' }, 'refuse');
    assert.ok(!state.career.job, 'refusing the loyalty board cost you the job');
    assert.match(state.career.history.at(-1).reason ?? state.career.history.at(-1).outcome ?? '', /Loyalty/);
  },
  'the miners\' strike, the share offers, the JNR breakup'() {
    const { engine, state } = life('GB', 'london', 1984);
    const job = hire(engine.context(), { professionId: 'coalMining', levelId: getProfession('coalMining').levels[0].id, employer: createEmployer(new Random(1), state, getProfession('coalMining'), 'london') });
    job.employer.ownership = 'state';
    StateEnterprisesModule.onAgeUp(engine.context());
    assert.ok(state.prompts.some((p) => p.type === 'stateEnterprises.strike'), 'the NUM calls the men out');
    const cash = state.finances.cash;
    StateEnterprisesModule.resolvers.strike(engine.context(), {}, 'out');
    assert.ok(state.finances.cash < cash, 'a year without pay');
    assert.ok(SHARE_OFFERS.some(([cc, y, n]) => cc === 'GB' && y === 1986 && /Sid/.test(n)));
    const jp = life('JP', 'tokyo', 1987);
    const j2 = hire(jp.engine.context(), { professionId: 'railroad', levelId: getProfession('railroad').levels[0].id, employer: createEmployer(new Random(1), jp.state, getProfession('railroad'), 'tokyo') });
    j2.employer.ownership = 'state';
    StateEnterprisesModule.onAgeUp(jp.engine.context());
    assert.ok(jp.state.prompts.some((p) => p.type === 'stateEnterprises.jnr'));
  },
  'mortgages in their years: building and loans, Japan\'s housing loans'() {
    const us = life('US', 'nyc', 1890);
    assert.ok(loansFor('starter', us.state).includes('buildingLoan'));
    const jp = life('JP', 'tokyo', 1975);
    const ids = loansFor('starter', jp.state);
    assert.ok(ids.includes('JP_kouko') && !ids.includes('JP_flat35'), ids.join());
    const jp2 = life('JP', 'tokyo', 2010);
    assert.ok(loansFor('starter', jp2.state).includes('JP_flat35') && !loanInEra(jp2.state, 'JP_kouko'));
  },
  'India\'s state services; the Gulf keeps government posts for citizens'() {
    const india = life('IN', 'mumbai', 2000);
    assert.ok(professionsFor(india.state).some((p) => p.id === 'stateCivilService'));
    const gulf = life('AE', 'dubai', 2010);
    gulf.state.character.citizenships = ['IN'];
    const why = applicationEligibility(gulf.state, 'municipalAdmin').reason ?? '';
    assert.match(why, /citizens/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 5).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} public-service history test(s) failed`); process.exit(1); }
