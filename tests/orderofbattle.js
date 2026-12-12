/**
 * Order of battle (military/Formations.js, OrderOfBattle.js): era-correct units and lineage,
 * the chain above the unit, arm shapes and colours, political officers, rank by appointment,
 * raised units disbanded at the peace.
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { LINEAGES } from '../src/modules/military/data/Lineages.js';
import { unitIdentity, nameIn, honoursOf, lineageById, armShape, armColour, politicalOfficerTitle, periodUnitName, postingCycle } from '../src/modules/military/Formations.js';
import { rankOf } from '../src/modules/military/MilitaryEngine.js';
import { ensureUnit, unitView, billetTitle } from '../src/modules/org/MilitaryUnits.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const stub = (nation, y, extra = {}) => ({ era: { start: y }, character: { birthYear: y - 25, age: 25, countryId: nation, ...extra }, world: { wars: {} }, people: { list: [] } });
const names = (nation, y, svc, n = 60) => { const rng = new Random(9); const out = new Set(); for (let i = 0; i < n; i++) out.add(unitIdentity(stub(nation, y), { nation: nation === 'US' ? null : nation, branch: 'army', specialty: 'infantry', track: 'enlisted', ...svc }, rng).name); return [...out]; };

const tests = {
  'every lineage is well formed: names in order, honours dated, amalgamations point somewhere real'() {
    const ids = new Set(LINEAGES.map((e) => e.id));
    assert.equal(ids.size, LINEAGES.length, 'ids are unique');
    for (const e of LINEAGES) {
      for (const [a, b] of e.names) assert.ok(a < b, `${e.id}: ${a}–${b}`);
      if (e.into) assert.ok(ids.has(e.into), `${e.id} → ${e.into}`);
      for (const [, y] of e.honours ?? []) assert.ok(y >= 1600 && y <= 2026, `${e.id} honour year ${y}`);
    }
  },
  'units of their time: no Rifles in 1950, no Bundeswehr in 1940, no 1881 regiments after their amalgamation'() {
    const gb1950 = names('GB', 1950, {});
    assert.ok(!gb1950.some((n) => /The Rifles\b|Royal Anglian|Royal Regiment of Scotland/.test(n)), gb1950.join('; '));
    const de1940 = names('DE', 1940, {});
    assert.ok(!de1940.some((n) => /bataillon \d|Jägerbataillon|Panzergrenadierbataillon/.test(n)), de1940.join('; '));
    const gb2010 = names('GB', 2010, {});
    assert.ok(!gb2010.some((n) => /Black Watch \(Royal|Gloucestershire|Royal Norfolk/.test(n)), gb2010.join('; '));
    assert.ok(names('US', 1960, {}).every((n) => !/^\d+\w\w Battalion, \d+\w\w Infantry/.test(n) || /Regiment/.test(n)));
  },
  'Black Americans serve in segregated units until integration'() {
    const rng = new Random(3);
    const svc = { nation: null, branch: 'army', specialty: 'infantry', track: 'enlisted' };
    const before = unitIdentity(stub('US', 1930, { ancestry: 'black' }), svc, rng);
    assert.ok(/24th Infantry|25th Infantry/.test(before.name), before.name);
    for (let i = 0; i < 20; i++) assert.ok(!/24th Infantry|25th Infantry|Buffalo/.test(unitIdentity(stub('US', 1930, { ancestry: 'white' }), svc, rng).name));
  },
  'lineage: an amalgamated regiment carries its predecessors\' honours'() {
    const rifles = lineageById('rifles');
    const h = honoursOf(rifles, 2020);
    assert.ok(h.includes('Imjin'), 'the Glosters\' Imjin');
    assert.ok(h.includes('Calais 1940'), 'the Green Jackets\' Calais');
    assert.ok(!honoursOf(lineageById('glosters'), 1950).includes('Imjin'), 'not before the battle');
    assert.equal(nameIn(lineageById('norfolk'), 1930), 'The Norfolk Regiment');
    assert.equal(nameIn(lineageById('norfolk'), 1940), 'The Royal Norfolk Regiment');
  },
  'arms have their own shapes and titles; colours where the army used them'() {
    assert.equal(armShape('GB', 'artillery', 1990).company, 'Battery');
    assert.equal(armShape('GB', 'armour', 1990).platoon, 'Troop');
    assert.equal(armShape('US', 'cavalry', 2000).battalion, 'Squadron');
    assert.equal(armShape('DE', 'artillery', 1940).battalion, 'Abteilung');
    assert.equal(billetTitle({ nation: 'GB', branch: 'army', mos: 'army.13B', specialty: 'infantry' }, 'companyCommander'), 'Battery Commander');
    assert.equal(armColour('DE', 'armour', 1940).name, 'Rosa');
    assert.equal(armColour('DE', 'infantry', 1940).name, 'Weiß');
    assert.equal(armColour('DE', 'infantry', 1990).name, 'Jägergrün');
    assert.equal(armColour('GB', 'infantry', 1990), null);
  },
  'political officers in one-party armies, by era'() {
    assert.equal(politicalOfficerTitle('RU', 1910), null);
    assert.match(politicalOfficerTitle('RU', 1930), /Commissar/);
    assert.match(politicalOfficerTitle('RU', 1970), /zampolit/);
    assert.equal(politicalOfficerTitle('GB', 1970), null);
    assert.equal(politicalOfficerTitle('PL', 1995), null);
  },
  'period names where no real unit fits'() {
    const rng = new Random(1);
    assert.match(periodUnitName('GB', 'army', 'infantry', 1850, rng), /Regiment of Foot/);
    assert.match(periodUnitName('US', 'airforce', 'air', 1916, rng), /Aero Squadron/);
    assert.match(periodUnitName('GB', 'airforce', 'air', 1916, rng), /Royal Flying Corps/);
    assert.ok(postingCycle('GB', 'army', 1990).regimental);
    assert.ok(!postingCycle('US', 'army', 1990).regimental);
  },
  'rank by appointment: an acting major commands a Commonwealth company; brevets and local rank show in the title'() {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(2), modules: MODULES });
    const state = engine.newLife({ countryId: 'GB', gender: 'male' });
    const svc = { nation: 'GB', branch: 'army', track: 'officer', grade: 2, specialty: 'infantry', mos: 'army.11B', eval: 80, yearsInGrade: 2, yearsOfService: 6, station: 'Catterick Garrison', component: 'active' };
    state.military.service = svc;
    ensureUnit(state, svc);
    svc.unit.billet = 'companyCommander';
    svc.unit.commandUntil = state.character.age + 2;
    const ctx = engine.context();
    MODULES.find((m) => m.id === 'orderOfBattle').onAgeUp(ctx);
    assert.equal(svc.grade, 3);
    assert.match(rankOf(svc).title, /^Acting Major/);
    svc.unit.billet = 'staff';
    svc.unit.commandUntil = null;
    MODULES.find((m) => m.id === 'orderOfBattle').onAgeUp(ctx);
    assert.equal(svc.grade, 2, 'the rank went with the post');
    svc.brevetGrade = 3;
    assert.match(rankOf(svc).title, /Captain \(Brevet Major\)/);
    delete svc.brevetGrade;
    svc.localRank = { grade: 3, until: 99 };
    assert.match(rankOf(svc).title, /^Local Major/);
    const v = unitView(state, svc);
    assert.ok(v.formation.chain.length >= 1, 'a chain above the unit');
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} order-of-battle test(s) failed`); process.exit(1); }
