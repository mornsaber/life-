/**
 * Writers, painters and broadcasters of their day: outlets (penny dreadfuls, dime novels, pulps,
 * paperbacks), censors (obscenity trials, Glavlit, the Reich Chamber), the avant-garde movements
 * and the 1937 purge, socialist realism, radio and television news.
 *
 *   node tests/penandpress.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { createEmployer } from '../src/modules/career/Employers.js';
import { hire } from '../src/modules/career/CareerEngine.js';
import { outletsNow } from '../src/modules/media/Pen.js';
import { movementsNow, salonHere } from '../src/modules/media/AvantGarde.js';
import { moveCheck, onAirTitle } from '../src/modules/media/Broadcast.js';
import { censorHere, partyLineHere } from '../src/modules/media/Censors.js';
import { VIEWS } from '../src/ui/Renderer.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(opts = {}, seed = 5) {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(seed), modules: MODULES });
  const state = engine.newLife({ countryId: 'US', ...opts });
  state.legal.record = [];
  state.character.age = 30;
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
const ids = (list) => list.map((x) => x.id);
const mod = (id) => MODULES.find((m) => m.id === id);

const tests = {
  'outlets of their day: dreadfuls in Victorian London, pulps in 1930s America, none after'() {
    const { state } = life({ countryId: 'GB', startYear: 1850 });
    at(state, 1850);
    assert.ok(ids(outletsNow(state)).includes('dreadful'));
    assert.ok(!ids(outletsNow(state)).includes('pulp'));
    const us = life({ startYear: 1932 }).state;
    at(us, 1932);
    const o = ids(outletsNow(us));
    assert.ok(o.includes('pulp') && !o.includes('dime') && !o.includes('paperback'), o.join());
    at(us, 1990);
    assert.ok(!ids(outletsNow(us)).includes('pulp'));
  },
  'censors: Comstock to 1966, Lady Chatterley ends the British trials, Glavlit and the union line'() {
    const { state } = life({ startYear: 1950 });
    at(state, 1950);
    assert.match(censorHere(state, 'books').name, /Comstock/);
    at(state, 1970);
    assert.equal(censorHere(state, 'books'), null);
    const gb = life({ countryId: 'GB', startYear: 1961 }).state;
    at(gb, 1961);
    assert.equal(censorHere(gb, 'books'), null);
    const ru = life({ countryId: 'RU', startYear: 1950 }).state;
    at(ru, 1950);
    assert.ok(partyLineHere(ru, 'books') && censorHere(ru, 'books').deadlyNow);
    at(ru, 1930);
    assert.ok(!partyLineHere(ru, 'books'), 'the Writers\' Union only from 1934');
  },
  'a pulp writer gets paid; a frank book in Stalin\'s Russia can end in the camps'() {
    const { engine, state, ctx } = life({ startYear: 1935 });
    at(state, 1935);
    giveJob(engine, 'letters', 'contributor');
    const before = state.finances.cash;
    mod('pen').resolvers.market(ctx, {}, 'pulp');
    assert.ok(state.finances.cash > before);
    assert.match(VIEWS.career(state, {}), /The Writing Trade/);
    const r = life({ countryId: 'RU', startYear: 1937 }, 9);
    at(r.state, 1937);
    giveJob(r.engine, 'letters', 'author');
    for (let i = 0; i < 8 && !r.state.pen?.banned; i++) { r.state.character.age += 1; at(r.state, 1937); mod('pen').resolvers.market(r.ctx, {}, 'hard'); }
    assert.ok(r.state.pen.banned >= 1);
  },
  'painters: the Impressionists in 1870s Paris, the Salon, and the 1937 purge'() {
    const { engine, state, ctx } = life({ countryId: 'FR', startYear: 1876 });
    at(state, 1876);
    giveJob(engine, 'fineArt', 'painter');
    assert.ok(ids(movementsNow(state)).includes('impressionists'));
    assert.match(salonHere(state), /Paris Salon/);
    mod('atelier').onAgeUp(ctx);
    const p = state.prompts.find((x) => x.type === 'atelier.year');
    assert.ok(p.options.some((o) => o.id === 'join:impressionists'));
    const de = life({ countryId: 'DE', startYear: 1937 }, 4);
    at(de.state, 1937);
    giveJob(de.engine, 'fineArt', 'exhibited');
    de.state.atelier = { movements: ['bruecke'], shown: 0, medals: 0, sold: 0, line: 0, banned: 0 };
    mod('atelier').onAgeUp(de.ctx);
    assert.ok(de.state.atelier.degenerate);
    assert.ok(!de.state.prompts.find((x) => x.type === 'atelier.year').options.some((o) => o.id.startsWith('join:')));
  },
  'broadcasting: no radio news before the 1920s; a 1950s American anchor; censors in wartime'() {
    const { engine, state, ctx } = life({ startYear: 1910 });
    at(state, 1910);
    giveJob(engine, 'journalism', 'senior');
    assert.ok(!moveCheck(state, 'radio').ok);
    at(state, 1955);
    assert.ok(moveCheck(state, 'tv').ok);
    assert.equal(onAirTitle(state, 'tv'), 'News Anchor');
    const c = ctx.rng.chance; ctx.rng.chance = () => true;
    engine.dispatch('broadcast.move', 'tv');
    ctx.rng.chance = c;
    assert.match(VIEWS.career(state, {}), /On Air/);
    at(state, 1943);
    assert.match(censorHere(state, 'press').name, /Office of Censorship/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} pen and press test(s) failed`); process.exit(1); }
