/**
 * Honours worn at the neck, on a sash and as breast stars; the Gold Star above the ribbons; the
 * sleeve's overseas service bars and service stripes; and the figure drawn cleanly (no NaN, no
 * neck badge on service or combat dress, no medal on the bar that is also at the neck).
 *
 *   node tests/neckhonours.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { uniformSvg, serviceMarks } from '../src/ui/Uniform.js';
import { placementOf, arrange } from '../src/ui/NeckHonours.js';
import { overseasBars, serviceStripes } from '../src/ui/ServiceStripes.js';
import { wornHonours } from '../src/ui/WornHonours.js';
import { patternAt } from '../src/ui/HonourPatterns.js';
import { sync } from '../src/modules/world/History.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { runDeployment } from '../src/modules/military/ActiveDuty.js';
import { declareWarWith } from '../src/modules/world/War.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (cc, year, age = 40) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  const s = engine.newLife({ countryId: cc, startYear: year - age });
  s.character.age = age; s.character.birthYear = year - age; s.prompts = []; sync(s);
  return s;
};
const svc = (o) => ({ track: 'officer', component: 'active', specialty: 'infantry', grade: 3, yearsInGrade: 1, yearsOfService: 15, eval: 70, joinedAge: 22, deployments: 0, combatTours: 0, ...o });
const MOH = { id: 'moh', source: 'military', name: 'Medal of Honor', branch: 'army', year: 1968, ribbon: [['#3f8fd2', 1]] };
const BRONZE = { id: 'bronzeStar', source: 'military', name: 'Bronze Star Medal', ribbon: [['#c8102e', 1]] };
const count = (svg, re) => (svg.match(re) ?? []).length;
const noJunk = (svg, what) => assert.doesNotMatch(svg, /NaN|undefined|Infinity/, what);

const tests = {
  'where each honour is worn: neck, neck and star, sash, star, the Gold Star'() {
    const at = (name, extra = {}) => placementOf({ name, ...extra });
    assert.equal(at('Knight\'s Cross of the Iron Cross'), 'neck');
    assert.equal(at('Knight\'s Cross of the Iron Cross with Oak Leaves'), 'neck');
    assert.equal(at('Pour le Mérite'), 'neck');
    assert.equal(at('Companion of the Order of the Bath (CB)'), 'neck');
    assert.equal(at('Companion of the Order of St Michael and St George (CMG)'), 'neck');
    assert.equal(at('Commander of the Royal Victorian Order (CVO)'), 'neck');
    assert.equal(at('Commander of the Order of the British Empire (CBE)'), 'neck');
    assert.equal(at('Officer of the Order of the British Empire (OBE)'), 'breast');
    assert.equal(at('Knight Commander of the Order of the Bath (KCB)'), 'neckStar');
    assert.equal(at('Dame Commander of the Order of the British Empire (DBE)'), 'neckStar');
    assert.equal(at('Knight Grand Cross of the Order of the Bath (GCB)'), 'sash');
    assert.equal(at('Knight Bachelor'), 'star');
    assert.equal(at('Order of Merit (OM)'), 'neck');
    assert.equal(at('Member of the Order of the Companions of Honour (CH)'), 'neck');
    assert.equal(at('Commandeur de la Légion d\'honneur'), 'neck');
    assert.equal(at('Grand officier de la Légion d\'honneur'), 'starRight');
    assert.equal(at('Grand-croix de la Légion d\'honneur'), 'sash');
    assert.equal(at('Chevalier de la Légion d\'honneur'), 'breast');
    assert.equal(at('Companion of the Order of Canada (CC)'), 'neck');
    assert.equal(at('Member of the Order of Canada (CM)'), 'breast');
    assert.equal(at('Companion of the Order of Australia (AC)'), 'neck');
    assert.equal(at('Großes Verdienstkreuz'), 'neck');
    assert.equal(at('Großes Verdienstkreuz mit Stern'), 'neckStar');
    assert.equal(at('Großkreuz des Verdienstordens'), 'sash');
    assert.equal(at('Bundesverdienstkreuz 1. Klasse'), 'pinned');
    assert.equal(at('Hero of the Soviet Union'), 'hero');
    assert.equal(at('Hero of Socialist Labour (Hammer and Sickle gold medal)'), 'hero');
    assert.equal(at('Bronze Star Medal'), 'breast');
    // The Medal of Honor at the neck from its neck ribbon (the Army's 1904 pattern), on the bar before.
    assert.equal(at('Medal of Honor', { pattern: { badge: { neck: true } } }), 'neck');
    assert.equal(at('Medal of Honor', { pattern: { badge: { neck: false } } }), 'breast');
    const a = arrange([{ name: 'Knight Grand Cross of the Order of the Bath (GCB)' }, { name: 'Knight Commander of the Royal Victorian Order (KCVO)' }, { name: 'Bronze Star Medal' }]);
    assert.ok(a.sash && a.neck.length === 1 && a.stars.length === 2 && a.breast.length === 1);
  },
  'the Knight\'s Cross is a neck decoration in its pattern, and its Oak Leaves clasp it'() {
    const p = patternAt({ name: 'Knight\'s Cross of the Iron Cross with Oak Leaves', year: 1942 }, 1942, { military: true });
    assert.ok(p.badge.neck, 'marked as worn at the neck');
    assert.equal(p.badge.top, 'oak');
    assert.ok(!patternAt({ name: 'Iron Cross, 2nd Class', year: 1940 }, 1940, { military: true }).badge.neck);
    assert.ok(patternAt({ name: 'Pour le Mérite', year: 1916 }, 1916, {}).badge.neck);
  },
  'parade dress puts the Medal of Honor at the collar, not on the medal bar; service and combat dress do not'() {
    const s = life('US', 1975);
    s.military.service = svc({ branch: 'army' });
    s.honors = [MOH, BRONZE];
    const parade = uniformSvg(s, { dress: true, mode: 'military' });
    noJunk(parade, 'parade');
    assert.equal(count(parade, /data-neck="/g), 1, 'one neck badge');
    assert.equal(count(parade, /data-medal="/g), 1, 'only the Bronze Star on the bar');
    const neckY = Number(/<g data-neck="0">[\s\S]*?cy="([\d.]+)"/.exec(parade)?.[1] ?? /data-neck="0"[\s\S]*?points="[\d.]+,([\d.]+)/.exec(parade)?.[1]);
    assert.ok(neckY > 40 && neckY < 58, `hung at the throat (${neckY})`);
    const service = uniformSvg(s, { mode: 'military' });
    assert.doesNotMatch(service, /data-neck=/, 'not on service dress: the ribbon stands for it');
    assert.match(service, /<title>Medal of Honor<\/title>/, 'its ribbon in the rack');
    const field = life('US', 2010);
    field.military.service = svc({ branch: 'army' });
    field.honors = [MOH];
    assert.doesNotMatch(uniformSvg(field, { mode: 'military' }), /data-neck=|data-medal=/, 'nothing on combat dress');
  },
  'a German officer of 1942 wears the Knight\'s Cross at the neck; a Bundeswehr general its 1957 pattern; none 1945-57'() {
    const rk = { id: 'moh', source: 'military', name: 'Knight\'s Cross of the Iron Cross', year: 1942, country: 'DE' };
    const s = life('DE', 1942);
    s.military.service = svc({ branch: 'army', nation: 'DE' });
    s.honors = [rk];
    assert.match(uniformSvg(s, { dress: true, mode: 'military' }), /data-neck="0"><title>Knight's Cross/);
    const b = life('DE', 1965);
    b.military.service = svc({ branch: 'army', nation: 'DE', grade: 6 });
    b.honors = [rk];
    const worn = wornHonours(b, 'DE');
    assert.equal(worn[0].pattern.badge.centre.oak, true, 'the de-Nazified cross');
    assert.match(uniformSvg(b, { dress: true, mode: 'military' }), /data-neck="0"/);
    const ban = life('DE', 1950);
    ban.honors = [rk];
    assert.equal(wornHonours(ban, 'DE').length, 0, 'not worn 1945-57');
  },
  'a British general\'s grand cross: the sash over the right shoulder and the stars on the left breast'() {
    const s = life('GB', 2000);
    s.military.service = svc({ branch: 'army', nation: 'GB', grade: 8 });
    s.honors = [
      { id: 'c1', source: 'order', country: 'GB', name: 'Knight Grand Cross of the Order of the Bath (GCB)', order: 'Order of the Bath', ribbon: [['#c8102e', 1]] },
      { id: 'c2', source: 'order', country: 'GB', name: 'Commander of the Order of the British Empire (CBE)', order: 'Order of the British Empire', year: 1985 },
    ];
    const svg = uniformSvg(s, { dress: true, mode: 'military' });
    noJunk(svg, 'GCB');
    assert.match(svg, /data-sash="right"/);
    assert.equal(count(svg, /data-neck="/g), 1, 'the CBE at the neck');
    const star = /data-star="1"><title>[^<]*<\/title><polygon points="([\d.]+),/.exec(svg);
    assert.ok(star && Number(star[1]) > 60, 'the breast star on the left breast (the viewer\'s right)');
  },
  'a Hero of the Soviet Union wears the Gold Star above the ribbons on service dress too'() {
    setCurrentCountry('RU');
    try {
      const s = life('RU', 1975);
      s.military.service = svc({ branch: 'army', nation: 'RU', grade: 5 });
      s.honors = [{ id: 'hsu', source: 'military', name: 'Hero of the Soviet Union', country: 'RU', year: 1944, ribbon: [['#c8102e', 1]] }, { id: 'l', source: 'military', name: 'Order of Lenin', country: 'RU', year: 1944 }];
      for (const dress of [false, true]) {
        const svg = uniformSvg(s, { dress, mode: 'military' });
        noJunk(svg, `hero ${dress}`);
        assert.equal(count(svg, /data-hero="/g), 1);
        const heroY = Number(/data-hero="0"><title>[^<]*<\/title><rect x="[\d.]+" y="([\d.]+)"/.exec(svg)[1]);
        const firstRibbon = /data-ribbon="0"><title>[^<]*<\/title><rect x="[\d.]+" y="([\d.]+)"/.exec(svg);
        if (firstRibbon) {
          const drop = Number(/<g transform="translate\(0 ([\d.]+)\)"><g data-ribbon/.exec(svg)?.[1] ?? 0);
          assert.ok(heroY + 5 <= Number(firstRibbon[1]) + drop + 0.01, 'the star sits above the rack, clear of it');
        }
      }
    } finally { setCurrentCountry('US'); }
  },
  'overseas service bars: a twelve-month Vietnam tour wears two on the right sleeve; a WWII soldier the 1944 bars on the left'() {
    assert.deepEqual(overseasBars({ branch: 'army', zoneMonths: 12 }, 1970), { n: 2, style: 'bar', sleeve: 'right', colour: '#d4a017' });
    assert.equal(overseasBars({ branch: 'army', zoneMonths: 30 }, 1945).sleeve, 'left');
    assert.equal(overseasBars({ branch: 'army', zoneMonths: 30 }, 1945).n, 5);
    assert.equal(overseasBars({ branch: 'army', zoneMonths: 12 }, 1919).style, 'chevron', 'the gold chevrons of 1918');
    assert.equal(overseasBars({ branch: 'navy', zoneMonths: 24 }, 1970).n, 0, 'the Navy never wore them');
    assert.equal(overseasBars({ branch: 'army', nation: 'GB', zoneMonths: 24 }, 1970).n, 0);
    assert.equal(overseasBars({ branch: 'army', zoneMonths: 5 }, 1970).n, 0);
    const v = life('US', 1970, 22);
    v.military.service = svc({ branch: 'army', track: 'enlisted', grade: 3, yearsOfService: 2, zoneMonths: 12, deployments: 1 });
    const svg = uniformSvg(v, { mode: 'military' });
    noJunk(svg, 'Vietnam');
    assert.match(svg, /data-overseas-bars="2" data-osb-style="bar" data-osb-sleeve="right"/);
    const xs = [...svg.matchAll(/data-overseas-bars[^>]*>((?:<rect[^>]*>)+)/g)][0][1].match(/ x="([\d.]+)"/g).map((m) => Number(m.slice(4, -1)));
    assert.ok(xs.every((x) => x > 28 && x < 39.6), 'on the right sleeve (the viewer\'s left), on the cloth');
    assert.match(serviceMarks(v).map((m) => m.label).join(' '), /Overseas bars \(2\): 12 months/);
    const w = life('US', 1945, 24);
    w.military.service = svc({ branch: 'army', track: 'enlisted', grade: 3, yearsOfService: 4, zoneMonths: 24, deployments: 2 });
    assert.match(uniformSvg(w, { mode: 'military' }), /data-overseas-bars="4" data-osb-style="bar" data-osb-sleeve="left"/);
    const old = life('US', 1919, 24);
    old.military.service = svc({ branch: 'army', track: 'enlisted', grade: 2, yearsOfService: 2, zoneMonths: 12 });
    assert.match(uniformSvg(old, { mode: 'military' }), /data-osb-style="chevron"/);
  },
  'a Vietnam deployment records its twelve months in the war zone, and the figure wears two bars'() {
    const engine = new Engine({ store: new Store(memory()), rng: new Random(4), modules: MODULES });
    const state = engine.newLife({ countryId: 'US', startYear: 1948 });
    state.character.age = 20; state.character.birthYear = 1948; state.prompts = []; sync(state);
    state.military.service = svc({ branch: 'army', track: 'enlisted', grade: 2, yearsOfService: 1 });
    const ctx = engine.context();
    declareWarWith(ctx, 'US', { id: 'vietnamWar', name: 'the Vietnam War', adversary: 'North Vietnam', operation: 'the war in Vietnam', intensity: 3, scripted: true });
    const s = state.military.service;
    for (let i = 0; i < 10 && !s.zoneMonths; i++) { try { runDeployment(ctx, s); } catch { /* a combat prompt */ } state.prompts = []; if (!state.military.service) break; }
    assert.equal(s.zoneMonths, 12, 'a one-year tour');
    assert.equal(overseasBars(s, 1968).n, 2);
    if (state.military.service) assert.match(uniformSvg(state, { mode: 'military' }), /data-overseas-bars="2"/);
    // A deployment recorded the old way (no months) still counts six months a tour.
    assert.equal(overseasBars({ branch: 'army', deployments: 2 }, 1980).n, 2);
  },
  'service stripes: three years a stripe in the Army, four at sea, on the left sleeve; not on combat dress'() {
    assert.equal(serviceStripes({ branch: 'army', track: 'enlisted', yearsOfService: 9 }, 1980).n, 3);
    assert.equal(serviceStripes({ branch: 'navy', track: 'enlisted', yearsOfService: 9 }, 1980).n, 2);
    assert.equal(serviceStripes({ branch: 'marines', track: 'enlisted', yearsOfService: 12 }, 1980).n, 3);
    assert.equal(serviceStripes({ branch: 'navy', track: 'enlisted', yearsOfService: 13 }, 1980).colour, '#d4a017', 'gold after twelve years');
    assert.equal(serviceStripes({ branch: 'navy', track: 'enlisted', yearsOfService: 8 }, 1980).colour, '#c8102e');
    assert.equal(serviceStripes({ branch: 'army', track: 'officer', yearsOfService: 9 }, 1980).n, 0);
    const s = life('US', 1978, 30);
    s.military.service = svc({ branch: 'army', track: 'enlisted', grade: 5, yearsOfService: 9 });
    const svg = uniformSvg(s, { mode: 'military' });
    const g = /<g data-service-stripes="3">(.*?)<\/g>/.exec(svg);
    assert.ok(g, 'three stripes');
    const xs = g[1].match(/M([\d.]+) /g).map((m) => Number(m.slice(1)));
    assert.ok(xs.every((x) => x > 80 && x < 92), 'on the left sleeve (the viewer\'s right)');
    const c = life('US', 2010, 30);
    c.military.service = svc({ branch: 'army', track: 'enlisted', grade: 5, yearsOfService: 9, zoneMonths: 24 });
    assert.doesNotMatch(uniformSvg(c, { mode: 'military' }), /data-service-stripes|data-overseas-bars/, 'not on combat dress');
    assert.match(uniformSvg(c, { mode: 'military', dress: true }), /data-service-stripes="3"[\s\S]*data-overseas-bars="4"/, 'on the dress uniform');
  },
  'a sweep of forces, eras and honours draws without NaN and keeps the neck badge clear of the medals'() {
    const honours = [MOH, BRONZE, { id: 'k', source: 'order', country: 'GB', name: 'Knight Commander of the Order of the Bath (KCB)', order: 'Order of the Bath', ribbon: [['#c8102e', 1]] }, { id: 'h', source: 'military', name: 'Hero of the Soviet Union', ribbon: [['#c8102e', 1]] }];
    for (const [cc, y] of [['US', 1944], ['US', 1990], ['GB', 1916], ['GB', 2005], ['DE', 1942], ['RU', 1980], ['FR', 1960], ['JP', 2010]]) {
      for (const branch of ['army', 'navy', 'airforce']) {
        const s = life(cc, y);
        s.military.service = svc({ branch, ...(cc !== 'US' ? { nation: cc } : {}), grade: 6, zoneMonths: 18 });
        s.honors = honours;
        for (const dress of [false, true]) {
          const svg = uniformSvg(s, { dress, mode: 'military' });
          noJunk(svg, `${cc} ${y} ${branch} ${dress}`);
          const medalTops = [...svg.matchAll(/data-medal="\d+"><title>[^<]*<\/title><g data-pattern="[^"]*" transform="translate\([\d.]+ ([\d.]+)\)/g)].map((m) => Number(m[1]));
          if (svg.includes('data-neck="0"')) assert.ok(medalTops.every((t) => t >= 52), `${cc} ${y} ${branch}: medals below the throat`);
        }
      }
    }
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.stack ?? e).split('\n').slice(0, 8).join('\n    ')}`); }
}
setCurrentCountry('US');
if (failed) { console.log(`\n✘ ${failed} neck-honours test(s) failed`); process.exit(1); }
