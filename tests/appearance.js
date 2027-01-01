/**
 * How people look in the drawn figure: skin shades and undertones within the emoji tone, hair and
 * beards by sex, age, era, culture and regulation, headwear that replaces the hair (hijab, dastar),
 * and body shapes that every uniform fits. Old saves derive the traits; heirs inherit them.
 *
 *   node tests/appearance.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSIONS } from '../src/modules/career/JobTrees.js';
import { uniformSvg, uniformPortrait } from '../src/ui/Uniform.js';
import { setEraState } from '../src/modules/world/Eras.js';
import { appearanceOf, inheritAppearance, traitsFor, bodyOf } from '../src/modules/people/Appearance.js';
import { skinHex, figureLook, STYLES } from '../src/ui/Figure.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
let n = 0;
const BASE = {};
/** A life at this age and year (cloned from one new life per country and sex, to keep the file fast). */
function life({ cc = 'US', y = 2000, age = 30, gender = 'male', app, faith, tone, mil, job } = {}) {
  BASE[cc + gender] ??= engine.newLife({ countryId: cc, startYear: 1970, gender });
  const s = structuredClone(BASE[cc + gender]);
  Object.assign(s.character, { age, birthYear: y - age, firstName: `Pat${n++}` });
  s.prompts = [];
  if (tone) s.character.skinTone = tone;
  if (app) s.character.appearance = app;
  if (faith) s.community = { ...(s.community ?? {}), faith: { traditionId: faith } };
  setEraState(s);
  if (mil) s.military.service = { branch: mil[0], track: mil[1], component: 'active', specialty: 'infantry', grade: mil[2], yearsInGrade: 1, yearsOfService: 8, eval: 70, joinedAge: 22, ...(cc !== 'US' ? { nation: cc } : {}), ...(gender === 'female' ? { female: true } : {}) };
  if (job) { const P = PROFESSIONS[job]; const l = P.levels[Math.min(2, P.levels.length - 1)]; s.career.job = { professionId: job, levelId: l.id, title: l.title, grade: l.grade, track: l.track, sector: P.sector, employer: { name: `Town ${job}`, size: 'large', sector: P.sector, benefits: {} } }; }
  return s;
}
const lum = (h) => [1, 3, 5].reduce((a, i) => a + parseInt(h.slice(i, i + 2), 16), 0);
const hairOf = (svg) => /data-hair="([^"]*)"/.exec(svg)?.[1];
const beardOf = (svg) => /data-beard="([^"]*)"/.exec(svg)?.[1];

const tests = {
  'skin runs from very light to very dark, with undertones'() {
    const all = new Set();
    for (const t of [1, 2, 3, 4, 5]) for (const sh of [-1, 0, 1]) for (const u of ['cool', 'neutral', 'warm', 'olive']) all.add(skinHex(t, sh, u));
    assert.ok(all.size >= 50, `${all.size} distinct skin colours`);
    for (let t = 1; t < 5; t++) assert.ok(lum(skinHex(t, 0)) > lum(skinHex(t + 1, 0)), `tone ${t} lighter than ${t + 1}`);
    assert.ok(lum(skinHex(3, -1)) > lum(skinHex(3, 1)), 'the shade darkens within a tone');
    assert.notEqual(skinHex(2, 0, 'cool'), skinHex(2, 0, 'olive'));
  },
  'traits follow ancestry, are steady, and old saves derive them'() {
    const coily = Array.from({ length: 200 }, (_, i) => traitsFor('africa', `k${i}`).texture === 'coily').filter(Boolean).length;
    assert.ok(coily > 150, `West African hair mostly coily (${coily}/200)`);
    const jpBlack = Array.from({ length: 200 }, (_, i) => traitsFor('east_asia', `k${i}`).hair === 'black').filter(Boolean).length;
    assert.ok(jpBlack > 140, 'East Asian hair mostly black');
    const blond = Array.from({ length: 300 }, (_, i) => ['blond', 'fair'].includes(traitsFor('north', `k${i}`).hair)).filter(Boolean).length;
    assert.ok(blond > 20 && blond < 150, `some fair hair in the north (${blond}/300)`);
    const s = life({ cc: 'NG' });
    delete s.character.appearance;
    const a = appearanceOf(s);
    assert.deepEqual(appearanceOf(structuredClone(s)), a, 'steady for the same life (no stored field needed)');
    s.character.appearance = { frame: 'wide', shade: 7, hair: 'red' };
    const b = appearanceOf(s);
    assert.equal(b.frame, a.frame, 'a bad stored value falls back');
    assert.equal(b.hair, 'red', 'a good stored value is kept');
  },
  'a child takes after both parents, and the heir inherits'() {
    const a = { ...traitsFor('north', 'a'), shade: -0.8, texture: 'straight', hair: 'blond' };
    const b = { ...traitsFor('africa', 'b'), shade: 0.8, texture: 'coily', hair: 'black' };
    const kids = Array.from({ length: 60 }, (_, i) => inheritAppearance(a, b, `kid${i}`));
    assert.ok(kids.every((k) => k.shade > -0.9 && k.shade < 0.9), 'shade between the parents');
    assert.ok(kids.filter((k) => k.texture === 'coily').length > 30, 'curlier hair more often');
    const e = new Engine({ store: new Store(memory()), rng: new Random(3), modules: MODULES });
    const s = e.newLife({ countryId: 'GB', startYear: 1900 });
    Object.assign(s.character, { age: 70, gender: 'male', firstName: 'Albert', appearance: { hair: 'red', texture: 'curly', frame: 'stocky' } });
    s.prompts = []; s.legal.record = [];
    s.people.list.push({ id: 'sp', firstName: 'Edith', lastName: 'Lane', gender: 'female', relation: 'spouse', since: 30, ageOffset: -2, alive: true, relationship: 80 },
      { id: 'kid', firstName: 'Clara', lastName: s.character.lastName, gender: 'female', relation: 'child', ageOffset: -40, alive: true, relationship: 80, income: 0, otherParentId: 'sp' });
    e.context().die('Old age');
    const heir = e.continueAsChild('kid');
    assert.ok(heir?.character.appearance, 'the heir carries inherited traits');
    assert.ok(['slim', 'average', 'stocky'].includes(heir.character.appearance.frame));
  },
  'hair and beards by sex, age, era, culture and regulation'() {
    const men = new Set();
    const women = new Set();
    const beards = new Set();
    for (const y of [1820, 1850, 1870, 1900, 1925, 1950, 1962, 1975, 1985, 1995, 2005, 2020]) for (let i = 0; i < 8; i++) {
      const m = life({ y, job: 'tailoring', app: { beard: i / 8, texture: ['straight', 'wavy', 'curly', 'coily'][i % 4], baldAt: i === 7 ? 30 : null } });
      const w = life({ y, gender: 'female', job: 'tailoring', app: { texture: ['straight', 'wavy', 'curly', 'coily'][i % 4] } });
      const ms = uniformSvg(m); const ws = uniformSvg(w);
      men.add(hairOf(ms)); beards.add(beardOf(ms)); women.add(hairOf(ws));
    }
    assert.ok(men.size >= 14, `men's styles: ${[...men]}`);
    assert.ok(women.size >= 14, `women's styles: ${[...women]}`);
    assert.ok(beards.size >= 8, `beards: ${[...beards]}`);
    for (const s of [...men, ...women]) assert.ok([...STYLES.men, ...STYLES.women, 'headwrap'].includes(s), s);
    assert.equal(hairOf(uniformSvg(life({ cc: 'CN', y: 1900, job: 'tailoring' }))), 'queue', 'the queue under the Qing');
    assert.notEqual(hairOf(uniformSvg(life({ cc: 'CN', y: 1925, job: 'tailoring' }))), 'queue', 'cut after 1911');
    assert.equal(hairOf(uniformSvg(life({ cc: 'JP', y: 1860, job: 'tailoring' }))), 'topknot');
    // Regulation: short hair and no beard in the modern US Army; the British Army's moustache before 1916.
    for (let i = 0; i < 6; i++) {
      const sv = uniformSvg(life({ mil: ['army', 'enlisted', 4], app: { beard: 0.99 } }));
      assert.ok(['crew', 'short', 'sidePart', 'buzz', 'shortCoily', 'fade', 'receding', 'thinning', 'horseshoe'].includes(hairOf(sv)), hairOf(sv));
      assert.ok(['none', 'moustache'].includes(beardOf(sv)), beardOf(sv));
      assert.equal(hairOf(uniformSvg(life({ mil: ['army', 'enlisted', 4], gender: 'female' }))).match(/bun|pixie|hijab/) !== null, true, 'a woman soldier\'s hair is pinned up');
    }
    assert.match(beardOf(uniformSvg(life({ cc: 'GB', y: 1900, mil: ['army', 'officer', 3], app: { beard: 0.1 } }))), /moustache|handlebar|walrus/);
    // Grey with age.
    const young = figureLook(life({ age: 25, app: { greyAt: 45, hair: 'brown' } }), {}).hair;
    const old = figureLook(life({ age: 80, app: { greyAt: 45, hair: 'brown' } }), {}).hair;
    assert.ok(lum(old) > lum(young) + 200, 'white with age');
  },
  'the hijab and the dastar replace the hair, in uniform where allowed'() {
    const sikh = uniformSvg(life({ cc: 'IN', mil: ['army', 'officer', 3], faith: 'sikh' }));
    assert.match(sikh, /data-headwear="dastar"/, 'a Sikh officer in India wears the dastar');
    assert.equal(beardOf(sikh), 'fullBeard', 'and the beard');
    assert.doesNotMatch(uniformSvg(life({ cc: 'US', y: 1990, mil: ['army', 'officer', 3], faith: 'sikh' })), /data-headwear="dastar"/, 'not in the US Army of 1990');
    let hijabs = 0;
    for (let i = 0; i < 10; i++) if (hairOf(uniformSvg(life({ cc: 'SA', gender: 'female', job: 'nursing', faith: 'sunni' }))) === 'hijab') hijabs++;
    assert.ok(hijabs >= 9, 'Saudi nurses cover their hair');
    for (let i = 0; i < 10; i++) assert.notEqual(hairOf(uniformSvg(life({ cc: 'FR', gender: 'female', job: 'police', faith: 'sunni' }))), 'hijab', 'not in a French police uniform');
  },
  'every shape fits every uniform, and the insignia move with the body'() {
    const bad = [];
    for (const frame of ['slim', 'average', 'stocky']) for (const height of ['short', 'average', 'tall']) for (const gender of ['male', 'female']) {
      for (const r of [{ mil: ['army', 'officer', 4] }, { mil: ['navy', 'enlisted', 4] }, { job: 'police' }, { job: 'fire' }, { job: 'nursing' }, { job: 'culinary' }]) {
        const s = life({ ...r, gender, app: { frame, height } });
        for (const dress of [false, true]) {
          const svg = uniformSvg(s, { dress });
          if (!svg || /NaN|undefined/.test(svg)) bad.push(`${frame} ${height} ${gender} ${JSON.stringify(r)}`);
          // One body group holds everything drawn: the badge of rank included.
          const body = svg.indexOf('<g data-build=');
          if (body < 0 || body > svg.indexOf('<path')) bad.push(`no body group ${frame} ${height}`);
        }
        if (frame !== 'average' || height !== 'average' || gender === 'female') assert.match(uniformSvg(s), /<g data-build="[a-z]+" data-height="[a-z]+" transform="translate\(60 [\d.]+\) scale\(/);
      }
    }
    assert.deepEqual(bad, []);
    // The head keeps its size: the head group undoes the body's scale.
    const wide = uniformSvg(life({ mil: ['army', 'officer', 4], app: { frame: 'stocky', height: 'short' } }));
    assert.match(wide, /data-hair="[^"]*" data-beard="[^"]*" transform="translate\(60 158\) scale\(0\.9091 1\.0638\)/);
    // The portrait follows the head down.
    assert.match(uniformPortrait(life({ mil: ['army', 'officer', 4], app: { height: 'short' } })), /viewBox="31 10\.08 58 58"/);
  },
  'the body follows the life: weight, age, pregnancy'() {
    const s = life({ age: 45, app: { frame: 'average' } });
    s.health = { ...(s.health ?? {}), lifestyle: { bmi: 33 } };
    assert.equal(bodyOf(s).build, 'heavy');
    s.health.lifestyle.bmi = 17.5;
    assert.equal(bodyOf(s).build, 'slim');
    assert.equal(bodyOf(life({ age: 80 })).stoop, true);
    const p = life({ gender: 'female', job: 'police' });
    p.people.expecting = { otherParentId: null };
    assert.match(uniformSvg(p), /data-body="pregnant"/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 6).join('\n    ')}`); }
}
if (failed) { console.log(`\n${failed} appearance test(s) failed`); process.exit(1); }
console.log(`\n✔ All ${Object.keys(tests).length} appearance tests passed`);
