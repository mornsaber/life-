/**
 * Internal migration: permits (hukou, propiska), the schemes that move you within your country,
 * the year after (prejudice, money home, the Spring Festival), Katrina, the Okies and going home.
 *
 *   node tests/internalmigration.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { InternalMigrationModule, SCHEMES, permitBlock, papersLine, ensureInMig, internalMigrationSummary } from '../src/modules/life/migration/InternalMigration.js';
import { REGIONS } from '../src/modules/life/Regions.js';
import { moveView } from '../src/ui/views/MoveView.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
function life(countryId, year, regionId, age = 22) {
  setCurrentCountry(countryId);
  const engine = new Engine({ store: new Store(memory()), rng: new Random(4), modules: MODULES });
  const state = engine.newLife({ countryId, startYear: year - age, gender: 'male' });
  state.character.age = age;
  state.character.regionId = regionId;
  state.prompts = [];
  state.legal.record = [];
  state.finances.cash = 50000;
  if (state.career.job) state.career.job = null;
  const m = ensureInMig(state);
  m.origin = regionId; m.away = null; m.seen = {}; m.lastOffer = null;
  if (countryId === 'CN') m.hukou = REGIONS[regionId].type === 'Rural' ? 'agricultural' : 'non-agricultural';
  return { engine, state, ctx: engine.context() };
}
function offer(engine, ctx, id, option = 'go') {
  const s = SCHEMES.find((x) => x.id === id);
  ctx.prompt({ type: 'internalMigration.offer', icon: s.icon, title: s.title, text: 'x', options: [{ id: 'go', label: 'Go' }, { id: 'stay', label: 'Stay' }, ...(s.extra ? [s.extra(1960)].filter(Boolean) : [])], data: { id } });
  const p = engine.state.prompts.find((q) => q.type === 'internalMigration.offer');
  engine.resolvePrompt(p.id, option);
}
const logs = (state) => state.log.flatMap((b) => b.entries ?? [b]).map((l) => l.text).join('\n');
const run = (fn) => { try { fn(); } finally { setCurrentCountry('US'); } };

const tests = {
  'an agricultural hukou keeps you out of the city until 1984; then you float'() {
    run(() => {
      const { engine, state } = life('CN', 1970, 'kangding', 25);
      assert.match(permitBlock(state, 'kangding', 'beijing'), /hukou is agricultural/);
      engine.dispatch('region.move', 'beijing');
      assert.equal(state.character.regionId, 'kangding', 'blocked');
      assert.equal(permitBlock(state, 'kangding', 'langzhong'), null, 'another village is fine');
      const later = life('CN', 1995, 'kangding', 25);
      assert.equal(permitBlock(later.state, 'kangding', 'chengdu'), null);
      later.engine.dispatch('region.move', 'chengdu');
      assert.equal(later.state.character.regionId, 'chengdu');
      assert.equal(later.state.inMig.away?.kind, 'floating');
      assert.match(papersLine(later.state), /temporary residence permit/);
      assert.ok(moveView(later.state).includes('Away from Home'), 'the card shows');
    });
  },
  'Moscow is a regime city: the way in is on the limit'() {
    run(() => {
      const { engine, state, ctx } = life('RU', 1970, 'kazan', 20);
      assert.match(permitBlock(state, 'kazan', 'moscow'), /regime city/);
      engine.dispatch('region.move', 'moscow');
      assert.equal(state.character.regionId, 'kazan');
      offer(engine, ctx, 'limitchik');
      assert.equal(state.character.regionId, 'moscow');
      assert.equal(state.inMig.away.kind, 'limit');
      assert.ok(state.career.job, 'hired on the limit');
      assert.match(papersLine(state), /on the limit/);
      // Ten years on, the permanent propiska.
      state.prompts = [];
      for (let i = 0; i < 11; i++) { state.prompts = []; state.stats.health = 95; InternalMigrationModule.onAgeUp(engine.context()); state.character.age += 1; }
      assert.equal(state.inMig.propiska, 'moscow');
    });
  },
  'the Mezzogiorno to Turin: a job, the prejudice, money home'() {
    run(() => {
      const { engine, state, ctx } = life('IT', 1960, 'naples', 20);
      state.people.list.push({ id: 'ma', firstName: 'Maria', lastName: state.character.lastName, gender: 'female', relation: 'mother', ageOffset: 25, alive: true, relationship: 80 });
      offer(engine, ctx, 'mezzogiorno');
      assert.ok(['turin', 'milan'].includes(state.character.regionId));
      assert.ok(state.career.job, 'hired at the works');
      InternalMigrationModule.onAgeUp(engine.context());
      assert.match(logs(state), /meridionali/);
      assert.ok(state.inMig.sent > 0, 'money sent home');
    });
  },
  'Katrina moves a child to Houston; an adult chooses'() {
    run(() => {
      const kid = life('US', 2005, 'neworleans', 12);
      InternalMigrationModule.onAgeUp(kid.engine.context());
      assert.equal(kid.state.character.regionId, 'houston');
      assert.equal(kid.state.inMig.away.kind, 'evacuee');
      const adult = life('US', 2005, 'neworleans', 30);
      InternalMigrationModule.onAgeUp(adult.engine.context());
      const p = adult.state.prompts.find((q) => q.type === 'internalMigration.katrina');
      assert.ok(p);
      adult.engine.resolvePrompt(p.id, 'atlanta');
      assert.equal(adult.state.character.regionId, 'atlanta');
    });
  },
  'the Okies: a Dust Bowl family that chose the road west reaches California'() {
    run(() => {
      const { engine, state } = life('US', 1935, 'amarillo', 25);
      state.lived = [{ id: 'dustBowl', year: 1934, option: 'west' }];
      InternalMigrationModule.onAgeUp(engine.context());
      assert.equal(state.character.regionId, 'losangeles');
      InternalMigrationModule.onAgeUp(engine.context());
      assert.match(logs(state), /bum blockade/);
    });
  },
  'the boat to England from the west of Ireland'() {
    run(() => {
      const { engine, state, ctx } = life('IE', 1955, 'clifden', 19);
      offer(engine, ctx, 'dublin', 'england');
      assert.equal(state.character.countryId, 'GB');
      assert.ok(['london', 'birmingham'].includes(state.character.regionId));
    });
  },
  'going home after years away'() {
    run(() => {
      const { engine, state, ctx } = life('JP', 1960, 'furano', 15);
      offer(engine, ctx, 'shudan');
      assert.equal(state.character.regionId, 'tokyo');
      state.inMig.away.since -= 10; state.inMig.away.told = true;
      let p = null;
      for (let i = 0; i < 40 && !p; i++) { state.prompts = []; state.character.age += 1; InternalMigrationModule.onAgeUp(engine.context()); p = state.prompts.find((q) => q.type === 'internalMigration.home'); if (!p) state.inMig.lastAsked = null; }
      assert.ok(p, 'asked about going home');
      engine.resolvePrompt(p.id, 'go');
      assert.equal(state.character.regionId, 'furano');
      assert.equal(state.inMig.away, null);
      assert.equal(internalMigrationSummary(state), null, 'nothing to show at home in Japan');
    });
  },
  'a few years of ordinary life with the module running, in every scheme country'() {
    for (const [c, y, r] of [['CN', 1988, 'kangding'], ['ZA', 1970, 'mthatha'], ['ID', 1980, 'garut'], ['BR', 1957, 'recife'], ['AU', 2005, 'sydney'], ['IN', 1970, 'bankura']]) {
      run(() => {
        const { engine, state } = life(c, y, r, 20);
        for (let i = 0; i < 5; i++) { state.stats.health = 95; engine.ageUp(); for (const p of [...state.prompts]) engine.resolvePrompt(p.id, (p.options.find((o) => !o.disabled) ?? p.options[0]).id); state.prompts = []; }
        assert.ok(state.character.alive, c);
      });
    }
  },
  'every scheme points at real places in its own country'() {
    for (const s of SCHEMES) {
      const list = Array.isArray(s.to) ? s.to : [];
      for (const id of [...list, ...(s.tree ?? [])]) assert.equal(REGIONS[id]?.country ?? 'US', s.c[0], `${s.id}: ${id}`);
      assert.ok(s.years[0] <= s.years[1] && s.ages[0] <= s.ages[1], s.id);
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
