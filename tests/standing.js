/**
 * Your place in society (world/Standing.js): ancestry, the legal categories of the day, and what
 * they decided.
 *
 *   node tests/standing.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { eraWorkBlock } from '../src/modules/world/Eras.js';
import { standingOf, ancestryOf, groupHere, standingPay, standingPromo, standingTopGate, deriveGroup } from '../src/modules/world/Standing.js';
import { voteHere, mixedMarriageBlock } from '../src/modules/legal/Rights.js';
import { standingCard } from '../src/ui/views/LawDayCard.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
/** A life of 30 in `year`, born there, of the given background. */
function life(cc, year, ancestry, extra = {}) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(11), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: year - 30, gender: 'male', ancestry: ['jewish', 'asian', 'indigenous', 'black', 'white', 'mixed'].includes(ancestry) ? ancestry : undefined });
  if (ancestry && !['jewish', 'asian', 'indigenous', 'black', 'mixed'].includes(ancestry)) state.character.ancestry = ancestry;
  Object.assign(state.character, { age: 30, birthYear: year - 30 }, extra);
  state.prompts = [];
  return { engine, state, ctx: engine.context() };
}
const flat = (state) => state.log.flatMap((g) => g.entries ?? []).map((e) => e.text).join('\n');

const tests = {
  'ancestry follows where you are born and your tone'() {
    assert.equal(deriveGroup('KE', 1, 'a'), 'white', 'a pale Kenyan is a settler\'s child');
    assert.equal(deriveGroup('KE', 5, 'a'), 'native');
    assert.equal(deriveGroup('US', 5, 'a'), 'black', 'America\'s colour line');
    assert.equal(deriveGroup('SN', 5, 'a'), 'native', 'no table: the region\'s own people');
    assert.equal(deriveGroup('GB', 2, 'a'), 'white');
    const { state } = life('IN', 1900, 'white');
    assert.equal(ancestryOf(state), 'white');
  },
  'chosen on the form: a background, and a tone to match'() {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(3), modules: MODULES });
    const s = engine.newLife({ countryId: 'AU', startYear: 1920, ancestry: 'indigenous' });
    assert.equal(s.character.ancestry, 'indigenous');
    assert.ok(s.character.skinTone >= 1);
    const j = engine.newLife({ countryId: 'UA', startYear: 1870, ancestry: 'jewish' });
    assert.equal(j.community.upbringing, 'orthodoxJewish');
  },
  'South Africa: the population register, job reservation, the vote, and 1994'() {
    const black = life('ZA', 1970, 'native').state;
    assert.equal(standingOf(black).label, 'Bantu');
    assert.match(eraWorkBlock(black, PROFESSIONS.electricalEng ?? PROFESSIONS.trades), /Reserved for White/);
    assert.match(voteHere(black).why, /Only White/);
    assert.ok(standingPay(black, { sector: 'private', employer: { size: 'small' } }) < 1);
    const white = life('ZA', 1970, 'white').state;
    assert.equal(standingOf(white).label, 'White');
    assert.equal(eraWorkBlock(white, PROFESSIONS.electricalEng ?? PROFESSIONS.trades), null);
    assert.equal(voteHere(white).ok, true);
    assert.equal(standingOf(life('ZA', 1996, 'native').state), null, 'after apartheid');
    const coloured = life('ZA', 1950, 'mixed').state;
    assert.equal(voteHere(coloured).ok, true, 'the Cape\'s Coloured voters, until 1956');
    assert.equal(voteHere(life('ZA', 1960, 'mixed').state).ok, false);
  },
  'marriage: the register in South Africa, descent under the Nuremberg Laws'() {
    const { state } = life('ZA', 1960, 'white');
    assert.match(mixedMarriageBlock(state, { id: 'x', relation: 'partner', ancestry: 'native' }), /colour line/);
    assert.equal(mixedMarriageBlock(state, { id: 'y', relation: 'partner', ancestry: 'white', skinTone: 4 }), null, 'the register, not the shade');
    const de = life('DE', 1938, 'white').state;
    assert.equal(mixedMarriageBlock(de, { id: 'z', relation: 'partner', skinTone: 5 }), null, 'not a colour law');
    const jew = life('DE', 1938, 'jewish').state;
    assert.match(mixedMarriageBlock(jew, { id: 'w', relation: 'partner' }), /Jews/);
  },
  'colonies: sujets, indígenas, Inlanders, and the ceiling over them'() {
    const dz = life('DZ', 1920, 'native').state;
    assert.match(standingOf(dz).label, /Sujet/);
    const sn = life('SN', 1950, 'native').state;
    assert.match(standingOf(sn).label, /French Union/, 'after 1946');
    assert.match(standingOf(life('AO', 1940, 'native').state).label, /Indígena/);
    assert.match(standingOf(life('ID', 1920, 'native').state).label, /Inlander/);
    assert.match(standingOf(life('ID', 1920, 'chinese').state).label, /Foreign Oriental/);
    assert.match(standingOf(life('ID', 1920, 'mixed').state).label, /European/, 'Indos counted European');
    const india = life('IN', 1900, 'native').state;
    assert.ok(standingPromo(india, {}, { grade: 7 }) < 1);
    assert.equal(standingPromo(india, {}, { grade: 3 }), 1);
    assert.match(standingTopGate(india, { grade: 10 }), /governorships/);
    assert.equal(standingOf(life('IN', 1900, 'white').state)?.ceiling, undefined, 'a European in India');
    assert.equal(standingOf(life('IN', 1990, 'native', { caste: 'upper' }).state), null, 'after independence (caste aside)');
  },
  'a petition granted crosses the line'() {
    const { state, engine } = life('AO', 1940, 'native');
    state.prompts = [];
    engine.context().prompt({ type: 'standing.petition', title: 'x', text: 'x', options: [{ id: 'apply', label: 'a' }], data: { odds: 1 } });
    engine.resolvePrompt(state.prompts[0].id, 'apply');
    assert.equal(standingOf(state).label, 'Assimilado');
  },
  'settler states: the Aboriginal acts, the Indian Act, citizenship in 1924'() {
    const au = life('AU', 1950, 'indigenous').state;
    assert.equal(standingOf(au).label, 'Aboriginal');
    assert.match(voteHere(au).why, /1962/);
    assert.equal(voteHere(life('AU', 1965, 'indigenous').state).ok, true);
    assert.match(voteHere(life('CA', 1950, 'indigenous').state).why, /1960/);
    assert.match(voteHere(life('US', 1920, 'indigenous', { gender: 'male' }).state).why ?? '', /citizens|Poll/);
  },
  'the Pale: closed work, pogroms, and the boat to America'() {
    const { state, engine } = life('UA', 1890, 'jewish');
    assert.equal(standingOf(state).system, 'pale');
    assert.match(eraWorkBlock(state, PROFESSIONS.law) ?? '', /Jews/);
    let asked = false;
    for (let i = 0; i < 25 && !asked; i++) {
      state.prompts = [];
      state.character.age += 1;
      state.character.birthYear -= 1;
      engine.ageUp();
      asked = state.prompts.some((p) => p.type === 'standing.emigrate') || /pogrom|mobs/.test(flat(state));
    }
    assert.ok(asked, 'emigration or a pogrom in the Pale years');
  },
  'internment: Executive Order 9066, the camp, release and redress'() {
    const { state, engine } = life('US', 1942, 'japanese', { regionId: state0Region('US', 'CA') });
    if (!state.character.regionId) return;
    assert.equal(groupHere(state), 'japanese');
    state.character.age = 29; state.character.birthYear = 1913;
    engine.ageUp();
    assert.ok(state.standing?.interned, 'interned');
    assert.match(eraWorkBlock(state, PROFESSIONS.retail ?? PROFESSIONS.trades) ?? '', /interned/);
    for (let y = 0; y < 4; y++) { state.prompts = []; engine.ageUp(); }
    assert.ok(state.standing.interned.released, 'released');
  },
  'the card on the Legal tab'() {
    const html = standingCard(life('ZA', 1970, 'native').state);
    assert.match(html, /Your Place in Society/);
    assert.match(html, /pass/);
    assert.equal(standingCard(life('GB', 1970, 'white').state), '');
  },
};

function state0Region(cc, st) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(1), modules: MODULES });
  const s = engine.newLife({ countryId: cc, startYear: 1900 });
  return regionsOf(s, st);
}
import { regionsIn } from '../src/modules/life/Regions.js';
function regionsOf(s, st) { return regionsIn('US').find((r) => r.state === st)?.id ?? null; }

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) process.exit(1);
