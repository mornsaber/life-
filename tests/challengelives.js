/**
 * Achievements across lives and the daily/weekly challenge lives.
 *
 *   node tests/challengelives.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { ACHIEVEMENTS, CHALLENGES, trophies } from '../src/modules/life/Achievements.js';
import { datedSpec, dayKey, weekKey, hashSeed, STARTS, GOALS } from '../src/modules/life/achievements/DatedChallenges.js';
import { dailyStreak } from '../src/modules/life/achievements/ChallengeLives.js';
import { ledger, challengeLog } from '../src/modules/life/achievements/Ledger.js';
import { scenarioOptions } from '../src/modules/life/Scenarios.js';
import { REGIONS } from '../src/modules/life/Regions.js';
import { VIEWS } from '../src/ui/Renderer.js';
import { newLifeForm } from '../src/ui/Components.js';
import { galleryCard, categoryOf, SHELVES } from '../src/ui/views/AchievementGallery.js';
import { challengeResultCard } from '../src/ui/views/ChallengeLifeCards.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const clean = (html) => { const i = html.search(/NaN|undefined|\[object/); assert.ok(i < 0, i < 0 ? '' : html.slice(Math.max(0, i - 60), i + 70)); };
function life(options = {}, storage = memory()) {
  const engine = new Engine({ store: new Store(storage), rng: new Random(9), modules: MODULES });
  const state = engine.newLife(options);
  return { engine, state };
}
const year = (engine) => {
  engine.state.prompts = [];
  engine.ageUp();
  for (let j = 0; j < 10 && engine.state.prompts.length; j++) {
    const p = engine.state.prompts[0];
    engine.resolvePrompt(p.id, (p.options.find((o) => !o.disabled && o.tone !== 'danger') ?? p.options[0]).id);
  }
};
const at = (iso) => new Date(`${iso}T12:00:00Z`);

const tests = {
  'the same date gives the same challenge, and days and weeks change it'() {
    assert.deepEqual(datedSpec('daily', at('2026-12-31')), datedSpec('daily', new Date('2026-12-31T23:59:00Z')));
    assert.equal(dayKey(new Date('2026-12-31T23:59:59Z')), '2026-12-31', 'UTC, not local time');
    assert.equal(weekKey(at('2026-12-28')), weekKey(at('2027-01-03')), 'Monday to Sunday is one ISO week');
    assert.notEqual(weekKey(at('2027-01-03')), weekKey(at('2027-01-04')), 'a new week on Monday');
    assert.equal(weekKey(at('2026-12-31')), '2026-W53');
    assert.equal(hashSeed('lifesim:daily:2026-12-31'), hashSeed('lifesim:daily:2026-12-31'));
    const texts = new Set(Array.from({ length: 30 }, (_, i) => datedSpec('daily', new Date(Date.UTC(2027, 0, 1 + i))).text));
    assert.ok(texts.size >= 15, `a month of days gives many challenges (${texts.size})`);
    for (let i = 0; i < 60; i++) {
      const d = new Date(Date.UTC(2026, 0, 1 + i * 6));
      for (const kind of ['daily', 'weekly']) {
        const s = datedSpec(kind, d);
        const t = STARTS.find((x) => x.id === s.start);
        assert.ok(s.scenario.startYear >= t.years[0] && s.scenario.startYear <= t.years[1], s.text);
        assert.ok(REGIONS[s.scenario.regionId], `${s.scenario.regionId} is a real place`);
        assert.equal(REGIONS[s.scenario.regionId].country ?? 'US', s.scenario.countryId, s.text);
        assert.ok(GOALS[s.goal[0]], s.goal[0]);
        if (s.goal[0] === 'seeYear') assert.ok(s.goal[1] > s.scenario.startYear + 10, s.text);
      }
    }
  },

  'a daily challenge life starts where the date says, to the family it says'() {
    const spec = datedSpec('daily');
    const { state } = life({ challenge: 'daily', ...scenarioOptions('daily') });
    assert.equal(state.challenge.id, 'daily');
    assert.equal(state.challenge.spec.key, spec.key);
    assert.equal(state.character.countryId ?? 'US', spec.scenario.countryId);
    assert.equal(state.character.birthYear, spec.scenario.startYear);
    assert.equal(state.character.regionId, spec.scenario.regionId);
    assert.equal(state.world.seed, spec.scenario.worldSeed);
    const parents = state.people.list.filter((p) => ['mother', 'father'].includes(p.relation));
    const jobs = [spec.family.father, spec.family.mother].filter(Boolean);
    assert.ok(parents.some((p) => jobs.includes(p.job)), 'a parent works the family trade');
    assert.equal(CHALLENGES.daily.won(state), false);
  },

  'a challenge life is scored at death, logged on this device, and counts towards the streak'() {
    const storage = memory();
    const { engine, state } = life({ challenge: 'daily', ...scenarioOptions('daily') }, storage);
    state.challenge.spec.goal = ['liveTo', 3];
    for (let i = 0; i < 3 && state.character.alive; i++) year(engine);
    assert.equal(state.challenge.status, 'won');
    engine.context().die('Test');
    assert.ok(state.challenge.result.score >= 1000, 'a won goal scores');
    const log = challengeLog().history;
    assert.equal(log.length, 1);
    assert.equal(log[0].key, dayKey());
    assert.equal(dailyStreak(), 1);
    const html = challengeResultCard(state);
    clean(html);
    assert.match(html, /Challenge won/);
    assert.ok(storage.getItem('lifesim.challengeLives'), 'kept under its own key');
    // A new screen shows it (and the start screen offers the next one).
    const form = newLifeForm({ firstName: 'A', lastName: 'B' });
    clean(form);
    assert.match(form, /Play today's challenge/);
    assert.match(form, /Best \d+/);
  },

  'every new achievement has a shelf, and the gallery renders'() {
    const { state } = life();
    const shelves = new Set(SHELVES.map(([c]) => c));
    for (const id of Object.keys(ACHIEVEMENTS)) assert.ok(shelves.has(categoryOf(id)), id);
    assert.ok(Object.keys(ACHIEVEMENTS).length >= 300, `a few hundred achievements (${Object.keys(ACHIEVEMENTS).length})`);
    const html = galleryCard(state);
    clean(html);
    assert.match(html, /Survival/);
    clean(VIEWS.achievements(state));
  },

  'living through history unlocks it: the Blitz'() {
    const { engine, state } = life({ countryId: 'GB', startYear: 1939 });
    for (let i = 0; i < 3 && state.character.alive; i++) {
      state.character.regionId = 'london';
      state.character.countryId = 'GB';
      year(engine);
    }
    assert.ok(state.character.alive);
    assert.ok(state.achievements.blitz != null, 'survived the Blitz in London');
    assert.equal(state.achievements.leningrad, undefined);
  },

  'born in a colony: there for its freedom, and dying a citizen of the free country'() {
    const { engine, state } = life({ countryId: 'KE', startYear: 1950 });
    assert.equal(state.footprints.born.colony, 'GB');
    for (let i = 0; i < 25 && state.character.alive && state.footprints.colonial; i++) { state.character.countryId = 'KE'; year(engine); }
    assert.equal(state.footprints.colonial, null, 'Kenya is free');
    assert.ok(state.achievements.freedom_KE != null, 'there, old enough, for independence');
    assert.equal(state.achievements.colonyToFree, undefined, 'not until the end');
    engine.context().die('Test');
    assert.ok(state.achievements.colonyToFree != null);
  },

  'achievements persist across lives, and the lifetime ones count every life'() {
    const storage = memory();
    const force = (nation, branch) => ({ ranks: [{ title: 'Private', code: 'OR-1', nation, branch }, { title: 'Sergeant', code: 'OR-4', nation, branch }], nation, branch, rankTitle: 'Sergeant' });
    const a = life({ countryId: 'GB', startYear: 1950 }, storage);
    a.state.character.age = 30;
    a.state.military.history.push(force('GB', 'army'), force('GB', 'raf'));
    year(a.engine);
    assert.ok(a.state.achievements.sergeant != null, 'sergeant');
    assert.equal(a.state.achievements.sergeantThree, undefined, 'two forces is not three');
    a.engine.context().die('Test');
    assert.equal(ledger().lives, 1);
    assert.equal(Object.keys(ledger().sergeant).length, 2);
    assert.ok(trophies().sergeant, 'in the cabinet');
    // A second life, a new engine on the same storage: the cabinet and the ledger are still there.
    const b = life({ countryId: 'AU', startYear: 1960 }, storage);
    assert.equal(ledger().lives, 1, 'the ledger outlives the life');
    assert.ok(trophies().sergeant.count === 1);
    assert.match(galleryCard(b.state), /earned in 1 life/);
    b.state.character.age = 25;
    b.state.military.history.push(force('AU', 'army'));
    year(b.engine);
    assert.ok(b.state.achievements.sergeantThree != null, 'three forces across two lives');
    b.engine.context().die('Test');
    assert.equal(ledger().lives, 2);
    // A lifetime achievement is earned once: a third life doesn't win it again.
    const c = life({ countryId: 'AU', startYear: 1970 }, storage);
    c.state.character.age = 25;
    year(c.engine);
    assert.equal(c.state.achievements.sergeantThree, undefined);
    assert.equal(trophies().sergeantThree.count, 1);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) { console.log(`\n${failed} challenge-life test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} challenge-life tests passed`);
