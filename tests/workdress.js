/**
 * Every career dresses for work (ui/Workwear.js jobDress, ui/MoreWorkwear.js, ui/WorkDress.js): a
 * uniform or the dress of the trade where it had one, else the era's business or working dress, at
 * every rung, in every era the career existed. And some of the dress itself: the TSA's shirts, the
 * Missionaries of Charity's sari, advocates' robes by country, court uniforms kept for the gala, the
 * conductor's ticket machine, the Land Army, the clerk's sleeve protectors, the tech hoodie.
 *
 *   node tests/workdress.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PROFESSION_LIST } from '../src/modules/career/JobTrees.js';
import { uniformSvg, uniformCard, jobHasUniform } from '../src/ui/Uniform.js';
import { jobDress, workOutfit } from '../src/ui/Workwear.js';
import { setEraState, PROFESSION_FROM, PRESENT } from '../src/modules/world/Eras.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const LIVES = {};
function life(cc, gender) {
  const k = `${cc}${gender}`;
  if (!LIVES[k]) LIVES[k] = new Engine({ store: new Store(mem()), rng: new Random(9), modules: MODULES }).newLife({ countryId: cc, startYear: 1960, gender });
  return LIVES[k];
}
function at(pid, levelId, { cc = 'US', y = 2000, gender = 'male', degrees = [] } = {}) {
  const p = PROFESSION_LIST.find((x) => x.id === pid);
  const lv = p.levels.find((l) => l.id === levelId) ?? p.levels[0];
  setCurrentCountry(cc);
  const s = life(cc, gender);
  s.character.birthYear = y - 38; s.character.age = 38; s.prompts = []; s.education.degrees = degrees;
  setEraState(s);
  s.career.job = { professionId: pid, levelId: lv.id, title: lv.title, track: lv.track ?? 'ic', employer: { name: 'Test Works', size: 'large' }, sector: p.sector };
  return s;
}
const draw = (pid, lv, o) => { const s = at(pid, lv, o); return { s, svg: uniformSvg(s, { mode: 'job' }), dress: jobDress(s, s.career.job), card: uniformCard(s) }; };

const tests = {
  'every career draws dress for work at every rung, in the eras it existed'() {
    const bad = [];
    for (const p of PROFESSION_LIST) {
      const cc = p.countries?.includes('US') || !p.countries ? 'US' : p.countries[0];
      const from = Math.max(1805, PROFESSION_FROM[p.id] ?? p.fromYear ?? 1805);
      const until = Math.min(PRESENT - 1, (p.untilByCountry?.[cc] ?? p.untilYear ?? PRESENT) - 1);
      if (until < from) continue;
      const years = [...new Set([from, Math.round((from * 2 + until) / 3), Math.round((from + until * 2) / 3), until])];
      years.forEach((y, i) => {
        for (const l of p.levels) {
          const { svg } = draw(p.id, l.id, { cc, y, gender: i % 2 ? 'female' : 'male' });
          if (!svg || svg.length < 400 || /NaN|undefined|\[object/.test(svg)) bad.push(`${p.id}/${l.id} ${cc} ${y}`);
        }
      });
    }
    setEraState(null);
    assert.deepEqual(bad.slice(0, 12), []);
  },
  'business dress is not a uniform: the avatar and the reserve keep their own'() {
    const { s, svg, dress, card } = draw('corporate', 'analyst', { y: 1995 });
    assert.equal(dress.kind, 'own');
    assert.equal(workOutfit(s, s.career.job), null);
    assert.equal(jobHasUniform(s), false, 'so the portrait stays the civilian figure');
    assert.match(svg, /data-work-dress="own"/);
    assert.match(card, /Dress for Work/);
  },
  'office dress by era and rank: the clerk\'s sleeve protectors, the director\'s suit, the tech hoodie'() {
    assert.match(draw('accounting', 'staff', { y: 1920 }).svg, /M28\.7 74 L39\.7 74/, 'sleeve protectors on a junior clerk');
    assert.doesNotMatch(draw('accounting', 'managingPartner', { y: 1920 }).svg, /M28\.7 74 L39\.7 74/, 'not on the partner');
    assert.notEqual(draw('corporate', 'jrAnalyst', { y: 1985 }).svg, draw('corporate', 'ceo', { y: 1985 }).svg);
    assert.equal(draw('tech', 'swe', { y: 2015 }).dress.civilian.id, 'techHoodie');
    assert.equal(draw('tech', 'swe', { y: 1965 }).dress.civilian.id, 'businessSuit', 'the computer room\'s suit and tie');
    assert.equal(draw('typingPool', 'typist', { y: 1900, gender: 'female' }).dress.civilian.id, 'officeBlouse');
    assert.match(draw('finance', 'associate', { y: 1995 }).dress.civilian.neck, /lapelsTie/, 'the City kept the tie');
  },
  'the TSA: white shirts from 2002, royal blue from 2008, none before'() {
    assert.match(draw('tsa', 'officer', { y: 2005 }).dress.coat, /#f2f2f2/i);
    assert.match(draw('tsa', 'officer', { y: 2012 }).dress.coat, /#3a5aa8/i);
    assert.equal(draw('tsa', 'officer', { y: 1998 }).dress.kind, 'own');
  },
  'the Missionaries of Charity: the white sari with the blue border, from vows'() {
    const sister = draw('moc', 'professed', { cc: 'IN', y: 1980, gender: 'female' }).dress;
    const novice = draw('moc', 'novice', { cc: 'IN', y: 1980, gender: 'female' }).dress;
    assert.equal(sister.civilian.skirt.border, '#2a5ab0');
    assert.notEqual(novice.civilian.skirt.border, '#2a5ab0');
  },
  'advocates robe by country: the rabat in Paris, the Robe in Germany, the wig in London, a suit in New York'() {
    assert.match(draw('law', 'associate', { cc: 'FR', y: 1990 }).dress.note, /rabat/);
    assert.match(draw('law', 'associate', { cc: 'DE', y: 1990 }).dress.note, /Anwaltsrobe/);
    assert.match(draw('law', 'associate', { cc: 'GB', y: 1990 }).dress.note, /wig/);
    assert.equal(draw('law', 'associate', { cc: 'US', y: 1990 }).dress.kind, 'own');
  },
  'diplomats: the court uniform kept for ceremonies, in the years their service had one'() {
    const gb = draw('foreignService', 'ambassador', { cc: 'GB', y: 1930 });
    assert.equal(gb.dress.kind, 'own', 'a suit every day');
    assert.ok(gb.dress.gala, 'the uniform for the gala');
    assert.match(gb.card, /Diplomatic uniform/);
    assert.equal(draw('foreignService', 'ambassador', { cc: 'GB', y: 1990 }).dress.gala, undefined);
    assert.equal(draw('foreignService', 'ambassador', { cc: 'US', y: 1930 }).dress.gala, undefined, 'America forbade them');
  },
  'academic dress: the hood in the colour of your faculty'() {
    const d = draw('communityCollege', 'professor', { y: 1990, degrees: [{ type: 'professional', programId: 'jd', major: null }] }).dress;
    assert.match(d.note, /purple \(law\)/);
    assert.match(d.gala.over, /#5b2a6b/);
  },
  'the trades: conductor, Land Army, herring girls, sanitation, the Tyvek suit'() {
    const con = draw('busConductor', 'conductor', { cc: 'GB', y: 1960 });
    assert.match(con.dress.note, /ticket machine/);
    assert.notEqual(con.svg, draw('busConductor', 'inspector', { cc: 'GB', y: 1960 }).svg, 'the inspector dresses apart');
    assert.equal(draw('landArmy', 'girl', { cc: 'GB', y: 1943, gender: 'female' }).dress.civilian.id, 'wla1939');
    assert.equal(draw('landArmy', 'girl', { cc: 'GB', y: 1930, gender: 'female' }).dress.kind, 'own', 'disbanded 1919 to 1939');
    assert.equal(draw('fishTrade', 'gutter', { cc: 'GB', y: 1910, gender: 'female' }).dress.civilian.id, 'herringGirl');
    assert.match(draw('sanitation', 'sweeper', { y: 1900 }).dress.note, /White Wings/);
    assert.equal(draw('crimeScene', 'csi', { y: 2010 }).dress.civilian.id, 'tyvek');
    assert.match(draw('munitionsGreatWar', 'hand', { cc: 'GB', y: 1916, gender: 'female' }).dress.note, /canary/);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.message ?? e).split('\n').slice(0, 14).join('\n    ')}`); }
}
setCurrentCountry('US');
setEraState(null);
if (failed) { console.log(`\n✘ ${failed} work-dress test(s) failed`); process.exit(1); }
