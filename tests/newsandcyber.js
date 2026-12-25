/**
 * The newsroom's dangers (libel law of the day, the war of the day, the phone-hacking reckoning,
 * the local paper closing) and computer crime by era (the phreaks, the boards, the carding forums,
 * ransomware; the law that made hacking a crime; the defenders' moments).
 *
 *   node tests/newsandcyber.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { yearNow } from '../src/modules/world/Eras.js';
import { NewsroomModule, libelLaw, warNow, NEWS_MOMENTS } from '../src/modules/media/Newsroom.js';
import { CybercrimeModule, sceneNow, hackingLaw, caught, SCENES, DEFENDER_MOMENTS } from '../src/modules/crime/Cybercrime.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(countryId = 'US', year = 1990, age = 30, seed = 5) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  state.legal.record = [];
  state.legal.investigations = [];
  state.character.age = age;
  state.character.birthYear = year - age;
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const giveJob = (engine, professionId, levelId) => {
  const profession = getProfession(professionId);
  const job = hire(engine.context(), { professionId, levelId, employer: createEmployer(engine.rng, engine.state, profession, engine.state.character.regionId) });
  engine.state.prompts = [];
  return job;
};
const at = (state, year) => { state.character.birthYear = year - state.character.age; };

const tests = {
  'libel by the law of the day: Sullivan in 1964, Reynolds in 1999, the Defamation Act in 2014'() {
    const { state } = life('US', 1960);
    const before = libelLaw(state).risk;
    at(state, 1970);
    assert.ok(libelLaw(state).risk < before);
    assert.match(libelLaw(state).why, /Sullivan/);
    const gb = life('GB', 1990).state;
    const r90 = libelLaw(gb).risk;
    at(gb, 2005);
    assert.match(libelLaw(gb).why, /Reynolds/);
    at(gb, 2016);
    assert.match(libelLaw(gb).why, /Defamation Act 2013/);
    assert.ok(libelLaw(gb).risk < r90);
  },
  'the war of the day: Vietnam in 1968, the Blitz years for a Briton, nothing for an American in 1940'() {
    assert.equal(warNow(life('US', 1968).state)?.id, 'vietnam');
    assert.equal(warNow(life('GB', 1941).state)?.id, 'ww2');
    assert.equal(warNow(life('US', 1941).state), null);
    assert.equal(warNow(life('US', 2006).state)?.id, 'iraq');
  },
  'a reporter sent to a war comes back (or does not), and it is counted'() {
    const { engine, state, ctx } = life('US', 2006);
    giveJob(engine, 'journalism', 'senior');
    NewsroomModule.resolvers.war(ctx, { war: 'iraq' }, 'embed');
    assert.equal(state.newsroom.war, 1);
    assert.ok(state.character.alive || /Killed reporting/.test(state.character.causeOfDeath));
  },
  'the hacking reckoning comes for a British reporter who used the transcripts'() {
    const { engine, state } = life('GB', 2012);
    giveJob(engine, 'journalism', 'reporter');
    state.newsroom = { seen: {}, sources: 0, libel: 0, war: 0, kidnapped: 0, hacked: 2004 };
    for (let i = 0; i < 30 && !state.newsroom.reckoned; i++) {
      state.character.age = 30 + i;
      at(state, 2012);
      state.prompts = [];
      NewsroomModule.onAgeUp(engine.context());
    }
    assert.equal(state.newsroom.reckoned, 2012);
    assert.notEqual(state.career.job?.professionId, 'journalism', 'suspended');
  },
  'moments of the trade belong to their place: Wapping in Britain, the yellow press in America'() {
    const ids = (c, y, s) => NEWS_MOMENTS.filter(([, when]) => when(y, c, s)).map((m) => m[0]);
    const gb = life('GB', 1986).state;
    assert.ok(ids('GB', 1986, gb).includes('wapping'));
    assert.ok(!ids('US', 1986, gb).includes('wapping'));
    assert.ok(ids('US', 1897, gb).includes('yellow'));
  },
  'the underground of each era: phreaks in 1975, the boards in 1985, carding in 2008, ransomware after 2016'() {
    assert.equal(sceneNow(life('US', 1975).state)?.id, 'phreak');
    assert.equal(sceneNow(life('US', 1985).state)?.id, 'bbs');
    assert.equal(sceneNow(life('US', 2008).state)?.id, 'carding');
    assert.equal(sceneNow(life('GB', 2020).state)?.id, 'ransom');
    assert.equal(sceneNow(life('IN', 1985).state), null, 'no boards in India in 1985');
    assert.equal(sceneNow(life('KP', 2020).state), null, 'no internet');
  },
  'hacking became a crime when the law said so: nothing to charge in Britain in 1988, the Computer Misuse Act after 1990'() {
    const bbs = SCENES.find((s) => s.id === 'bbs');
    const a = life('GB', 1988, 19);
    assert.equal(hackingLaw(a.state)[0], 1990);
    caught(a.ctx, bbs, 'test');
    assert.equal(a.state.legal.record.length, 0, 'no record before 1990');
    const b = life('GB', 1994, 19);
    caught(b.ctx, bbs, 'test');
    assert.ok(b.state.log.some((bl) => bl.entries?.some((e) => /Computer Misuse Act 1990/.test(e.text))), 'charged under the Act');
  },
  'defenders see their own year: WannaCry in Britain, NotPetya in Ukraine'() {
    const fits = (c, y) => DEFENDER_MOMENTS.filter(([, when]) => when(y, c, { career: { job: { professionId: 'cybersecurity' } } })).map((m) => m[0]);
    assert.ok(fits('GB', 2017).includes('wannacry'));
    assert.ok(fits('UA', 2017).includes('notpetya') && !fits('UA', 2017).includes('wannacry'));
    assert.ok(fits('US', 1988).includes('morris'));
  },
  'a few years in the newsroom and underground run cleanly, prompts answered'() {
    const cases = [['US', 2006, 'journalism', 'senior'], ['GB', 2003, 'journalism', 'reporter'], ['GB', 2015, 'cybersecurity', 'engineer'], ['US', 1984, null, null]];
    for (const [c, y, p, l] of cases) {
      const a = life(c, y, p ? 30 : 15);
      if (p) giveJob(a.engine, p, l);
      a.state.stats.smarts = 90;
      if (!p) a.state.cybercrime = { seen: {}, scene: { id: sceneNow(a.state).id, joined: y, skill: 1 }, years: 0 };
      for (let i = 0; i < 5 && a.state.character.alive; i++) {
        a.state.stats.health = 90;
        a.engine.ageUp();
        for (const q of [...a.state.prompts]) {
          if (/^(newsroom|cybercrime)\./.test(q.type)) a.engine.resolvePrompt(q.id, q.options.at(-1).id);
        }
        a.state.prompts = [];
      }
      assert.ok(yearNow(a.state) >= y, `${c} ${p} aged`);
      assert.ok(a.state.newsroom || a.state.cybercrime, `${c} ${p} kept a record`);
    }
    assert.ok(CybercrimeModule.id && NewsroomModule.id);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
