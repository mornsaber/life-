/**
 * Politics and protest: the named protest movements (who may join, the moments of each year, the
 * reprisals of each kind of state), exile and the governments in exile, the great revolutions
 * lived from inside, the franchise by descent, and how campaigns were fought era by era.
 *
 *   node tests/protestpolitics.js
 */
import assert from 'node:assert/strict';
import { sync as syncWorld } from '../src/modules/world/History.js';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { joinBar, movementsNow, severityHere, MOVEMENTS, ProtestMovementsModule } from '../src/modules/civic/ProtestMovements.js';
import { flee, governmentFor, routesFrom, ExileModule } from '../src/modules/world/Exile.js';
import { ARCS, historicRevolutionHere, RevolutionArcsModule } from '../src/modules/world/RevolutionArcs.js';
import { runEligibility } from '../src/modules/politics/Campaigns.js';
import { voteBar } from '../src/modules/politics/PoliticsOfTheDay.js';
import { eraEventsNow } from '../src/modules/politics/CampaignEras.js';
import { protestCard } from '../src/ui/views/ProtestCards.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, year, { gender = 'female', seed = 7, age = 30, regionId } = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender });
  state.character.age = age;
  if (regionId) state.character.regionId = regionId;
  state.prompts = [];
  // Jumping the age skips the year tick, so bring the world (regimes, laws) up to the life's year by hand.
  syncWorld(state);
  return { engine, state, ctx: engine.context() };
}
const done = () => setCurrentCountry('US');

const tests = {
  'the WSPU takes women only, in Britain, in its years; the NUWSS takes anyone'() {
    const { state } = life('GB', 1908);
    assert.equal(joinBar(state, 'wspu'), null);
    assert.ok(movementsNow(state).includes('nuwss'));
    state.character.gender = 'male';
    assert.match(joinBar(state, 'wspu'), /women only/);
    assert.equal(joinBar(state, 'nuwss'), null);
    assert.ok(joinBar(state, 'civilRights'), 'no civil rights movement in Edwardian Britain');
    const late = life('GB', 1925).state;
    assert.ok(joinBar(late, 'wspu'), 'the WSPU was gone by 1925');
    done();
  },
  'joining brings the year\'s real moment, and a hunger strike can follow a broken window'() {
    const { engine, state } = life('GB', 1909);
    engine.dispatch('protestMovements.join', 'wspu');
    assert.equal(state.protest.member.id, 'wspu');
    const p = state.prompts.find((x) => x.type === 'protestMovements.moment');
    assert.ok(p, 'the moment of 1909');
    assert.equal(p.title, 'The Hunger Strike');
    engine.resolvePrompt(p.id, 'window');
    assert.ok(state.protest.member.standing >= 8);
    assert.ok(state.log.flatMap((g) => g.entries ?? [g]).some((l) => /window in Whitehall/.test(l.text)));
    done();
  },
  'the Jim Crow South is harsh; a one-party state is repressive'() {
    const south = life('US', 1961, { regionId: 'atlanta' }).state;
    assert.equal(severityHere(south, MOVEMENTS.civilRights), 'harsh');
    const north = life('US', 1961, { regionId: 'nyc' }).state;
    assert.equal(severityHere(north, MOVEMENTS.civilRights), 'open');
    const pl = life('PL', 1982).state;
    assert.equal(severityHere(pl, MOVEMENTS.solidarity), 'repressive');
    done();
  },
  'arrested in martial-law Poland: the file, and sometimes the wolf ticket; repeated, a hunted organiser'() {
    let sacked = false;
    let hunted = false;
    for (let seed = 1; seed < 40 && !(sacked && hunted); seed++) {
      const { engine, state } = life('PL', 1982, { seed });
      engine.dispatch('protestMovements.join', 'solidarity');
      state.protest.member.standing = 20;
      const p = state.prompts.find((x) => x.type === 'protestMovements.moment');
      engine.resolvePrompt(p.id, 'streets');
      if (state.protest.member?.arrests) {
        assert.ok(state.regime.dissent >= 1);
        if (state.workLife?.blacklist) sacked = true;
        if (state.legal.flags.persecuted === 'PL') hunted = true;
      }
    }
    assert.ok(hunted, 'an organiser arrested is marked as persecuted');
    done();
  },
  'a draft resister goes to Canada, and may go home after the 1977 pardon'() {
    const { engine, state } = life('US', 1969, { gender: 'male', age: 20 });
    state.era.events = { ...(state.era.events ?? {}), vietnamWar: { year: 1965 } };
    engine.dispatch('protestMovements.join', 'antiwarUS');
    const p = state.prompts.find((x) => x.type === 'protestMovements.moment');
    assert.ok(p.options.some((o) => o.id === 'resist'));
    engine.resolvePrompt(p.id, 'resist');
    assert.equal(state.character.countryId, 'CA');
    assert.equal(state.exile?.why, 'draft resistance');
    done();
  },
  'exile: routes of the day, a government in exile where it sat, and the way home when the regime falls'() {
    assert.deepEqual(routesFrom('HU', 1956).slice(0, 1), ['AT']);
    assert.ok(governmentFor('PL', 'GB', 1960));
    assert.equal(governmentFor('PL', 'GB', 1991), null);
    assert.ok(governmentFor('ES', 'FR', 1960));
    const { state, ctx } = life('PL', 1952);
    flee(ctx, 'GB', { why: 'politics' });
    assert.equal(state.character.countryId, 'GB');
    assert.equal(state.exile.from, 'PL');
    state.prompts = [];
    ExileModule.onAgeUp(ctx);
    const g = state.prompts.find((p) => p.type === 'exile.government');
    assert.ok(g, 'the Polish government in London asks');
    assert.match(g.text, /Polish government in exile in London/);
    done();
  },
  'Russia 1917: February, then October, in one year; the generic unrest stands aside'() {
    const { engine, state, ctx } = life('RU', 1917, { gender: 'male' });
    state.era ??= {};
    state.era.events = { ...(state.era.events ?? {}), russianRevolution: { year: 1917 } };
    assert.ok(historicRevolutionHere(state));
    state.prompts = [];
    RevolutionArcsModule.onAgeUp(ctx);
    const feb = state.prompts.find((p) => p.type === 'revolutionArcs.phase');
    assert.equal(feb?.title, 'February');
    engine.resolvePrompt(feb.id, 'soviet');
    const oct = state.prompts.find((p) => p.type === 'revolutionArcs.phase');
    assert.equal(oct?.title, 'October');
    engine.resolvePrompt(oct.id, 'sr');
    assert.equal(state.revolutionArcs.ru1917.side, 'sr');
    assert.ok(Object.keys(ARCS).includes('ir1979'));
    done();
  },
  'apartheid: a Black South African can neither vote nor stand; the Jim Crow South bars Black candidates too'() {
    const { state } = life('ZA', 1970, { gender: 'male' });
    state.character.ancestry = 'native';
    assert.match(voteBar(state) ?? '', /White South Africans/);
    const r = runEligibility(state, Object.keys((state.politics.offices ?? {})).at(0) ?? 'cityCouncil');
    assert.equal(r.ok, false);
    const us = life('US', 1950, { gender: 'male', regionId: 'atlanta' }).state;
    us.character.ancestry = 'black';
    const rc = runEligibility(us, 'cityCouncil');
    assert.equal(rc.ok, false);
    assert.match(rc.reason, /electors|poll tax/i);
    done();
  },
  'campaign moments of their era: the televised debate from 1960, social media from 2008'() {
    const at = (y) => ({ character: { countryId: undefined, birthYear: y - 40, age: 40 }, politics: { campaign: { eraSeen: [] } }, era: null });
    const ids = (y) => eraEventsNow(life('US', y).state).map((e) => e.id);
    assert.ok(ids(1964).includes('tvdebate'));
    assert.ok(!ids(1964).includes('social'));
    assert.ok(ids(2012).includes('social'));
    assert.ok(!ids(1880).includes('tvdebate'));
    assert.ok(life('GB', 1870).state && eraEventsNow(life('GB', 1870).state).some((e) => e.id === 'treating'));
    void at;
    done();
  },
  'the card shows the movements open here, and stays away when there are none'() {
    const { state } = life('PL', 1984);
    assert.match(protestCard(state), /Solidarność/);
    const quiet = life('US', 2015).state;
    assert.equal(protestCard(quiet), '');
    void ProtestMovementsModule;
    done();
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed++; console.log(`✘ ${name}\n  ${e.stack}`); setCurrentCountry('US'); }
}
if (failed) process.exit(1);
