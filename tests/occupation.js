/**
 * Life under occupation (world/Occupation.js): which occupation you are under by country, region
 * and this world's war; the occupier's offer and the reckoning after; the zones of 1945; the
 * Baltic, Cyprus and Kuwait.
 *
 *   node tests/occupation.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { MODULES } from '../src/modules/registry.js';
import { OccupationModule, occupationHere, stanceIn, zoneOf } from '../src/modules/world/Occupation.js';
import { OCCUPATIONS } from '../src/modules/world/OccupationData.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(cc, year, { age = 30, seed = 21, gender = 'male', regionId = null, ...extra } = {}) {
  setCurrentCountry(cc);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - age, gender });
  Object.assign(state.character, { age, birthYear: year - age }, regionId ? { regionId } : {}, extra);
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const flat = (state) => state.log.flatMap((g) => g.entries ?? []).map((e) => e.text).join('\n');
const war = (state, ...ccs) => { for (const c of ccs) state.world.wars[c] = { id: 'ww2', country: c, phase: 'active', intensity: 4, homeFront: 0.5, adversary: 'the Axis', front: 0, support: 60, casualties: 0, years: 1 }; };
const ww2 = (state, o = {}) => { state.era.events.ww2 = { year: 1939, axis: ['DE', 'AT', 'IT', 'JP'], ...o }; };
const ask = (state) => state.prompts.find((p) => p.type === 'occupation.choice');
const done = () => setCurrentCountry('US');

export const tests = {
  'the data: every occupation is dated, placed and complete'() {
    const ids = new Set();
    for (const o of OCCUPATIONS) {
      assert.ok(!ids.has(o.id), `${o.id} is unique`);
      ids.add(o.id);
      assert.ok(o.from < o.to && o.cc.length && o.name && o.arrive, o.id);
      assert.ok(['axis', 'post', 'colony', 'soviet', 'years'].includes(o.gate), o.id);
      for (const sp of [...(o.specials ?? []), ...(o.after ?? [])]) assert.ok(sp.k && (sp.log || sp.eff || sp.prompt), `${o.id}.${sp.k}`);
      if (o.reckon?.bystander) assert.ok(o.reckon.resist && o.liberation, o.id);
    }
  },
  'France 1942: only if this world\'s war came, and the Axis lost'() {
    const fr = life('FR', 1942, { regionId: 'paris' });
    assert.equal(occupationHere(fr.state), null, 'no war, no occupation');
    war(fr.state, 'FR');
    assert.equal(occupationHere(fr.state)?.id, 'fr');
    OccupationModule.onAgeUp(fr.ctx);
    assert.ok(fr.state.occupation.under.fr);
    assert.match(flat(fr.state), /demarcation line/);
    // A world where the Axis had no Germany: no German occupation.
    const alt = life('FR', 1942);
    war(alt.state, 'FR');
    ww2(alt.state, { axis: ['JP'] });
    assert.equal(occupationHere(alt.state), null);
    // A world the Axis won: it never ends.
    const won = life('FR', 1950);
    ww2(won.state, { ended: 1945, axisWon: true });
    assert.equal(occupationHere(won.state)?.id, 'fr');
    done();
  },
  'the occupier\'s offer, and the reckoning that remembers it'() {
    const { engine, state, ctx } = life('FR', 1943, { regionId: 'lyon' });
    war(state, 'FR');
    state.occupation = { under: { fr: 1940 }, freed: {}, seen: {}, st: {}, served: {}, flags: {} };
    ctx.prompt({ type: 'occupation.choice', title: 'x', text: 'x', options: [{ id: 'take', label: 'x' }], data: { occ: 'fr', k: 'offer', kind: 'offer', title: 'the Milice', pay: 30000, grave: true } });
    engine.resolvePrompt(state.prompts[0].id, 'take');
    assert.equal(state.occupation.served.fr, 'the Milice');
    assert.equal(stanceIn(state, 'fr'), 'collab');
    // 1944: the Liberation, and the épuration.
    state.character.age += 1;
    state.prompts = [];
    OccupationModule.onAgeUp(ctx);
    assert.match(flat(state), /Champs-Élysées/);
    const q = ask(state);
    assert.equal(q?.data.kind, 'reckon');
    assert.ok(q.options.some((o) => o.id === 'flee'));
    engine.resolvePrompt(q.id, 'flee');
    assert.equal(state.character.countryId, 'ES', 'over the Pyrenees');
    done();
  },
  'resisting: joining a campaign or hiding someone makes you a resister'() {
    const { state } = life('NL', 1943);
    state.occupation = { under: { nl: 1940 }, freed: {}, seen: {}, st: {}, served: {}, flags: {} };
    assert.equal(stanceIn(state, 'nl'), 'bystander');
    state.resistance = { joined: { verzet: 1943 } };
    assert.equal(stanceIn(state, 'nl'), 'resist');
    done();
  },
  'Warsaw, August 1944'() {
    const { engine, state, ctx } = life('PL', 1944, { regionId: 'warsaw', age: 20 });
    war(state, 'PL');
    state.occupation = { under: { pl: 1939 }, freed: {}, seen: { 'pl.volksliste': 1 }, st: {}, served: {}, flags: {} };
    OccupationModule.onAgeUp(ctx);
    const q = ask(state);
    assert.equal(q?.data.k, 'uprising');
    engine.resolvePrompt(q.id, 'cellar');
    assert.ok(/Pruszków/.test(flat(state)) || !state.character.alive);
    done();
  },
  'Germany 1946: the zone you are in, after an Axis defeat'() {
    const de = life('DE', 1946, { regionId: 'leipzig' });
    assert.equal(occupationHere(de.state), null, 'no war, no occupation');
    ww2(de.state, { ended: 1945, axisWon: false });
    const o = occupationHere(de.state);
    assert.equal(o?.id, 'de');
    assert.equal(zoneOf(de.state, o), 'SU');
    OccupationModule.onAgeUp(de.ctx);
    assert.match(flat(de.state), /Soviet zone/);
    // Okinawa stays American until 1972; Tokyo is sovereign from 1952.
    const ok = life('JP', 1960, { regionId: 'okinawa' });
    ww2(ok.state, { ended: 1945, axisWon: false });
    assert.equal(occupationHere(ok.state)?.id, 'okinawa');
    const tk = life('JP', 1960, { regionId: 'tokyo' });
    ww2(tk.state, { ended: 1945, axisWon: false });
    assert.equal(occupationHere(tk.state), null);
    done();
  },
  'Cyprus 1974: the flight south'() {
    const { engine, state, ctx } = life('CY', 1974, { regionId: 'kyrenia' });
    OccupationModule.onAgeUp(ctx);
    const q = ask(state);
    assert.equal(q?.data.k, 'flight');
    engine.resolvePrompt(q.id, 'limassol');
    assert.equal(state.character.regionId, 'limassol');
    assert.ok(state.occupation.flags.refugee);
    done();
  },
  'the Baltic: Soviet rule lasts as long as the Soviet Union'() {
    const { state } = life('EE', 1960, { regionId: 'tallinn' });
    if (!state.era) return void done();
    ww2(state, { ended: 1945, axisWon: false });
    assert.equal(occupationHere(state)?.id, 'balt2');
    // No German war in this world: the first Soviet occupation simply goes on.
    delete state.era.events.ww2;
    assert.equal(occupationHere(state)?.id, 'balt1');
    done();
  },
  'a run through the years, every choice taken somewhere, without a crash'() {
    const runs = [['NL', 1940, 'amsterdam', 'ww2'], ['PH', 1942, 'manila', 'ww2'], ['DE', 1945, 'berlin', 'post'], ['PS', 1985, 'beitsahour', null], ['IQ', 2003, 'baghdad', null], ['GR', 1941, 'athensgr', 'ww2'], ['KR', 1938, 'seoul', null]];
    for (const [c, y0, regionId, kind] of runs) {
      for (const pick of [0, 1, 2]) {
        const { engine, state, ctx } = life(c, y0, { regionId, age: 24, seed: 5 + pick, gender: pick === 1 ? 'female' : 'male' });
        for (let i = 0; i < 9 && state.character.alive; i++) {
          if (kind === 'ww2') { war(state, c === 'PH' ? 'US' : c); if (state.character.age - 24 + y0 >= 1946) ww2(state, { ended: 1945, axisWon: false }); }
          if (kind === 'post') ww2(state, { ended: 1945, axisWon: false });
          OccupationModule.onAgeUp(ctx);
          for (const q of state.prompts.filter((p) => p.type?.startsWith('occupation.'))) engine.resolvePrompt(q.id, q.options[Math.min(pick, q.options.length - 1)].id);
          state.prompts = [];
          state.character.age += 1;
        }
        assert.ok(state.occupation?.under && Object.keys(state.occupation.under).length, `${c} was occupied`);
      }
    }
    done();
  },
  'Kuwait 1990: one year, then the oil fires'() {
    const { state, ctx } = life('KW', 1990, { regionId: 'kuwaitcity' });
    OccupationModule.onAgeUp(ctx);
    assert.ok(state.occupation.under.kw);
    state.character.age += 1;
    state.prompts = [];
    OccupationModule.onAgeUp(ctx);
    assert.match(flat(state), /oil wells/);
    assert.equal(occupationHere(state), null);
    done();
  },
};
