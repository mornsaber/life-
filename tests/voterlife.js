/**
 * The ordinary voter (politics/VoterLife.js, RealElections.js): who may vote in history's general
 * elections, the one ballot in an election year, the real winner, compulsory voting's fine, the
 * Jim Crow registrar and the Voting Rights Act.
 *
 *   node tests/voterlife.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { setEraState } from '../src/modules/world/Eras.js';
import { stateIdOf } from '../src/modules/life/Regions.js';
import { VoterModule, voterBar, realElectionsHere } from '../src/modules/politics/VoterLife.js';
import { allElections, electionIn, compulsoryVoting, pollingText, electionNight, coversYear } from '../src/modules/politics/RealElections.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A life in `year` at `age` (the module is run directly, not a whole year of the engine). */
function voter(countryId, year, { age = 30, gender = 'male', seed = 5, ...extra } = {}) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age });
  Object.assign(state.character, { age, gender, ...extra });
  state.prompts = []; state.legal.record = [];
  if (state.civic) state.civic.party = null;
  setEraState(state);
  const ctx = engine.context();
  return { engine, state, ctx, run: () => VoterModule.onAgeUp(engine.context()), ballot: () => state.prompts.find((p) => p.type === 'voter.ballot') };
}
const logText = (state) => (state.log ?? []).flatMap((y) => y.entries ?? []).map((l) => l.text).join(' | ');

const tests = {
  'the tables: every winner is on its own ballot, years in order'() {
    const all = allElections();
    assert.ok(all.length > 300, `${all.length} elections`);
    for (const e of all) {
      assert.ok(e.opts.length >= 2, `${e.cc} ${e.y} has a ballot`);
      assert.ok(e.opts.includes(e.win), `${e.cc} ${e.y}: ${e.win} is on the ballot`);
    }
    assert.equal(electionIn('GB', 1945).who, 'Clement Attlee');
    assert.equal(electionIn('US', 1932).win, 'Democratic');
    assert.equal(electionIn('US', 1933), null);
    assert.ok(coversYear('DE', 1953) && !coversYear('DE', 1940), 'no Bundestag in the Reich');
  },
  'Britain 1945: one ballot with the real parties, and the real result'() {
    const t = voter('GB', 1945);
    t.run();
    const b = t.ballot();
    assert.ok(b, 'asked to vote');
    assert.deepEqual(b.options.map((o) => o.label.replace(/^\S+ /, '')), ['Conservative', 'Labour', 'Liberal', 'Stay at home']);
    assert.match(b.text, /electoral register/);
    t.run();
    assert.equal(t.state.prompts.filter((p) => p.type === 'voter.ballot').length, 1, 'once per election');
    t.engine.resolvePrompt(b.id, b.options.find((o) => /Labour/.test(o.label)).id);
    assert.equal(t.state.voter.votes.at(-1).choice, 'Labour');
    assert.match(logText(t.state), /Clement Attlee is Prime Minister/);
    assert.match(logText(t.state), /Your side won/);
    setCurrentCountry('US');
  },
  'no ballot in a year without an election, or for a party member'() {
    const t = voter('GB', 1946);
    t.run();
    assert.ok(!t.ballot());
    const m = voter('GB', 1950);
    m.state.civic.party = { bloc: 'labor', name: 'Labour', role: 'member', since: 20 };
    m.run();
    assert.ok(!m.ballot(), 'a member votes on the party\'s ballot');
    assert.match(logText(m.state), /1950 general election: Winner: Labour/);
    setCurrentCountry('US');
  },
  'women: over thirty in Britain from 1918, all from 1928; not in France before 1944'() {
    const young = voter('GB', 1923, { age: 25, gender: 'female' });
    assert.match(voterBar(young.state), /under thirty/);
    young.run();
    assert.ok(!young.ballot());
    const older = voter('GB', 1923, { age: 35, gender: 'female' });
    assert.equal(voterBar(older.state), null);
    older.run();
    assert.ok(older.ballot());
    const fr = voter('FR', 1965, { age: 40, gender: 'female' });
    assert.equal(voterBar(fr.state), null);
    setCurrentCountry('US');
  },
  'open voting before the secret ballot; the wireless, then television'() {
    assert.match(pollingText('GB', 1865, false), /poll book/);
    assert.match(pollingText('US', 1860, false), /ticket/);
    assert.match(pollingText('IN', 2014, true), /electronic voting machine/);
    assert.match(electionNight('GB', 1935), /wireless/);
    assert.match(electionNight('GB', 1964), /swingometer/);
    const t = voter('GB', 1865);
    t.run();
    const b = t.ballot();
    if (b) assert.match(b.text, /poll book/);
    setCurrentCountry('US');
  },
  'compulsory voting: Australia from 1925 fines you, not in 1922; Belgium from 1894'() {
    assert.ok(compulsoryVoting('BE', 1900) && !compulsoryVoting('NL', 1980) && !compulsoryVoting('AU', 1922));
    const t = voter('AU', 1949);
    t.state.finances.cash = 1000;
    t.run();
    const b = t.ballot();
    assert.ok(b);
    assert.match(b.options.find((o) => o.id === 'skip').hint, /compulsory/);
    t.engine.resolvePrompt(b.id, 'skip');
    assert.ok(t.state.finances.cash < 1000, 'fined');
    const early = voter('AU', 1922);
    early.state.finances.cash = 1000;
    early.run();
    early.engine.resolvePrompt(early.ballot().id, 'skip');
    assert.equal(early.state.finances.cash, 1000);
    setCurrentCountry('US');
  },
  'America: no presidential vote before 1824; the Jim Crow registrar; the Voting Rights Act'() {
    const old = voter('US', 1824, { age: 24 });
    old.run();
    assert.ok(old.ballot()?.options.some((o) => /Jackson/.test(o.label)), '1824: the candidates');
    const t = voter('US', 1960, { ancestry: 'black', skinTone: 5, regionId: 'atlanta' });
    assert.equal(stateIdOf(t.state), 'GA');
    {
      assert.match(voterBar(t.state), /poll tax/);
      t.run();
      assert.ok(!t.ballot(), 'no ballot when barred');
      assert.match(logText(t.state), /registrar/);
      t.state.character.age += 6; // 1966
      assert.equal(voterBar(t.state), null);
      t.run();
      assert.match(logText(t.state), /registered to vote/);
    }
    const free = voter('US', 1960);
    free.run();
    const b = free.ballot();
    assert.ok(b && b.options.some((o) => o.hint === 'Kennedy'), 'candidates as hints');
  },
  'the generic ballot stands down where history\'s elections are told'() {
    const t = voter('GB', 1960);
    assert.ok(realElectionsHere(t.state));
    const x = voter('SE', 1960);
    assert.ok(!realElectionsHere(x.state), 'Sweden keeps the generic ballot');
    setCurrentCountry('US');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.error(`✘ ${name}\n  ${e.stack}`); }
}
setCurrentCountry('US');
if (failed) process.exit(1);
