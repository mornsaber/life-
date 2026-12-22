/**
 * Working for a foreign firm at home (world/ForeignFirms.js): Japanese transplants with team
 * titles, top jobs for those who speak the parent's language, takeovers by foreign groups, and the
 * parent's country among the firm's offices.
 *
 *   node tests/foreignfirms.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { foreignFactor, ownerNote } from '../src/modules/world/ForeignFirms.js';
import { officesOf } from '../src/modules/world/CompanyOffices.js';
import { LANGUAGE_FLUENT } from '../src/modules/world/Immigration.js';
import { ensureMigration, arrive } from '../src/modules/world/Migration.js';
import { VIEWS } from '../src/ui/Renderer.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc = 'US', startYear = 1950, seed = 4) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear });
  state.character.age = 39; state.prompts = [];
  engine.ageUp(); state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const employers = (state, pid, n = 300) => Array.from({ length: n }, (_, i) => createEmployer(new Random(i + 1), state, getProfession(pid), state.character.regionId));

const tests = {
  'a Japanese transplant in America: its parent, its team titles'() {
    const { state, ctx } = life('US', 1950);
    const plant = employers(state, 'manufacturing').find((e) => e.firmId === 'toyotaKY' || e.firmId === 'hondaUS' || e.firmId === 'nissanUS');
    assert.ok(plant, 'a Japanese plant among the big employers of 1990');
    assert.equal(plant.parent, 'JP');
    assert.equal(plant.hostCc ?? 'US', 'US');
    const job = hire(ctx, { professionId: 'manufacturing', levelId: 'assembler', employer: plant });
    assert.equal(job.title, 'Team Member');
    assert.match(ownerNote(state, job), /Japanese group/);
    assert.deepEqual(officesOf(state, job, 1990).slice(0, 2), ['JP', 'US'], 'head office in Japan, the plant at home');
  },
  'no transplants before they were built'() {
    const { state } = life('US', 1930);
    assert.ok(!employers(state, 'manufacturing').some((e) => ['toyotaKY', 'hondaUS', 'nissanUS', 'bmwUS'].includes(e.firmId)), 'none in 1970');
  },
  'the top jobs go to those who speak the parent\'s language'() {
    const { state, ctx } = life('US', 1950);
    const plant = employers(state, 'manufacturing').find((e) => e.parent === 'JP');
    const job = hire(ctx, { professionId: 'manufacturing', levelId: 'supervisor', employer: plant });
    assert.equal(foreignFactor(state, job, { grade: 5 }), 1, 'not below the top');
    assert.equal(foreignFactor(state, job, { grade: 8 }), 0.6, 'the plant manager comes from Japan');
    ensureMigration(state).languages.Japanese = LANGUAGE_FLUENT;
    assert.ok(foreignFactor(state, job, { grade: 8 }) > 1, 'unless you speak Japanese');
  },
  'a takeover makes the firm a foreign group\'s, with head office abroad'() {
    const { engine, state, ctx } = life('GB', 1950);
    const p = getProfession('corporate');
    const employer = createEmployer(ctx.rng, state, p, state.character.regionId);
    employer.size = 'large'; delete employer.parent; delete employer.hq; delete employer.firmId;
    hire(ctx, { professionId: 'corporate', levelId: 'analyst', employer });
    state.prompts.push({ id: 'pT', type: 'foreignFirms.takeover', title: 'x', options: [{ id: 'stay', label: 'stay' }], data: { buyer: 'US' } });
    engine.resolvePrompt('pT', 'stay');
    const job = state.career.job;
    assert.equal(job.employer.parent, 'US');
    assert.ok(officesOf(state, job, 1990).includes('US') && officesOf(state, job, 1990).includes('GB'));
  },
  'a multinational group\'s head is its Group Chief Executive; a foreign subsidiary\'s, its Country Managing Director'() {
    const titlesAt = (cc, startYear) => {
      const { state } = life(cc, startYear);
      return employers(state, 'corporate', 200).filter((e) => ['enterprise', 'mega'].includes(e.size));
    };
    const gb = titlesAt('GB', 1950);
    const home = gb.find((e) => !e.parent && e.titleMap?.ceo);
    assert.equal(home?.titleMap.ceo, 'Group Chief Executive', 'a British group in 1990');
    assert.equal(home.titleMap.vp, 'Group Director');
    const sub = gb.find((e) => e.parent);
    if (sub) assert.equal(sub.titleMap?.ceo, 'Country Managing Director');
    assert.ok(titlesAt('GB', 1930).some((e) => !e.parent && e.titleMap?.ceo === 'Group Managing Director'), 'before the mid-1980s, the Group Managing Director');
    const us = titlesAt('US', 1950).filter((e) => !e.parent);
    assert.ok(us.length && us.every((e) => !e.titleMap?.ceo || e.titleMap.ceo !== 'Group Chief Executive'), 'an American group\'s head stays its CEO');
  },
  'six language classes, the ones that matter to this life'() {
    const { state, ctx } = life('US', 1950);
    arrive(ctx, 'DE', { visa: 'work' });
    state.people.list.push({ id: 'sp1', alive: true, relation: 'spouse', nationality: 'JP', firstName: 'Aiko' });
    const offered = [...VIEWS.move(state, {}).matchAll(/data-action="migration.study" data-arg="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(offered.length, 6);
    assert.deepEqual(offered.slice(0, 2), ['German', 'Japanese'], 'the language here, then the family\'s');
  },
  'no foreign groups in a planned economy'() {
    const { state } = life('RU', 1930);
    assert.ok(!employers(state, 'manufacturing', 120).some((e) => e.parent), 'the Soviet Union in 1970');
  },
  'the parent\'s ways come up, and lessons in its language help'() {
    const { engine, state, ctx } = life('US', 1950);
    const plant = employers(state, 'manufacturing').find((e) => e.parent === 'JP');
    hire(ctx, { professionId: 'manufacturing', levelId: 'operator', employer: plant });
    state.prompts.push({ id: 'pL', type: 'foreignFirms.event', title: 'x', options: [{ id: 'learn', label: 'learn' }], data: { id: 'language', parent: 'JP' } });
    engine.resolvePrompt('pL', 'learn');
    assert.ok((state.migration.languages.Japanese ?? 0) > 0, 'lessons in Japanese');
    let seen = 0;
    for (let i = 0; i < 12 && state.career.job; i += 1) {
      state.prompts = []; state.stats.health = 95;
      engine.ageUp();
      const e = state.prompts.find((x) => x.type === 'foreignFirms.event');
      if (e) { seen += 1; engine.resolvePrompt(e.id, e.options[0].id); }
    }
    assert.ok(seen >= 1, 'the parent\'s ways came up');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
