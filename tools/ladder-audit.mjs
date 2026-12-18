// Audit: the rank ladders of uniformed careers as a player in each country sees them, at every agency
// size. Flags:
//   dup        two rungs on one ladder with the same title (a template rung renamed onto another's name)
//   head       the head of the service isn't the last rung (code that reads "the top" gets a posting)
//   american   an American command title in a country with its own (a Bureau Chief in a British force)
//   bare       a supervisory or command rank that wears no insignia in a service that wears rank
//
//   node tools/ladder-audit.mjs [CC:YEAR ...] [--strict]
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { professionsFor } from '../src/modules/career/JobTrees.js';
import { ladderFor, isAssignmentLevel } from '../src/modules/career/Ladder.js';
import { setEraYear, setEraState, periodTitle } from '../src/modules/world/Eras.js';
import { setCurrentCountry } from '../src/core/Locale.js';
import { jobInsignia } from '../src/ui/Insignia.js';

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const places = args.filter((a) => /^[A-Z]{2}:\d{4}$/.test(a));
const PLACES = places.length ? places : ['US:2005', 'US:1960', 'GB:2005', 'GB:1960', 'IE:2005', 'CA:2005', 'AU:2005', 'NZ:2005', 'DE:2005', 'FR:2005', 'JP:2005', 'IN:2005', 'MX:2005', 'BR:2005', 'AR:2005', 'CL:2005', 'CO:2005', 'PE:2005', 'VE:2005', 'CU:1990'];
const SIZES = ['micro', 'medium', 'large', 'enterprise', 'mega'];
/** The ranked services, by template: police, fire, sheriffs, corrections, border and wardens. */
const RANKED = /^(police|sheriff|statePolice|transitPolice|airportPolice|universityPolice|fire|stateFire|airportFire|ems|corrections|jail|borderPatrol|gameWarden|communityOfficer)$/;
/** Services whose ranks wear insignia from the first supervisor up. */
const WEARS_RANK = /^(police|statePolice|transitPolice|airportPolice|universityPolice|sheriff|fire|stateFire|airportFire)$/;
/** American command titles that shouldn't reach a country with its own. */
const AMERICAN = /^(Bureau Chief|Chief of Patrol|Chief of Department|Assistant Chief|Deputy Assistant Chief|Deputy Inspector)$/;
const OWN_TITLES = ['GB', 'IE', 'AU', 'NZ', 'IN', 'DE', 'FR', 'JP', 'MX', 'BR', 'AR', 'CL', 'CO', 'PE', 'VE', 'CU'];
/** Spanish- and Portuguese-speaking countries, whose uniformed ranks are in their own language. */
const IBERO = ['MX', 'BR', 'AR', 'CL', 'CO', 'PE', 'VE', 'CU', 'ES', 'PT'];
/** English rank words that betray a template rung left untranslated. */
const ENGLISH = /\b(Firefighter|Sub-Officer|Station Officer|Divisional Officer|Chief Fire Officer|Leading Firefighter|Fire Safety Inspector|Fire Investigator|Assistant Director|Director-General)\b/;

const mem = () => { const m = new Map(); return new Store({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }); };
const flags = [];
let looked = 0;
for (const place of PLACES) {
  const [cc, ys] = place.split(':'); const y = Number(ys);
  const engine = new Engine({ store: mem(), rng: new Random(3), modules: MODULES });
  const state = engine.newLife({ countryId: cc, startYear: y - 40 });
  state.character.age = 40; setEraYear(y); setEraState(state); setCurrentCountry(cc);
  for (const p of professionsFor(state)) {
    const key = p.template ?? p.id;
    if (!RANKED.test(key)) continue;
    for (const size of SIZES) {
      let ladder;
      try { ladder = ladderFor(p, size).filter((l) => !isAssignmentLevel(p, l)); } catch { continue; }
      if (!ladder.length) continue;
      looked += 1;
      const titles = ladder.map((l) => periodTitle(l.title, 'male', p.id));
      const seen = new Map();
      titles.forEach((t, i) => { if (seen.has(t)) flags.push(`${place} ${p.id}@${size} dup: "${t}" (${seen.get(t)} and ${ladder[i].id})`); else seen.set(t, ladder[i].id); });
      const head = [...ladder].sort((a, b) => b.grade - a.grade)[0];
      if (p.sector !== 'private' && ladder.at(-1) !== head && head.grade > ladder.at(-1).grade) flags.push(`${place} ${p.id}@${size} head: ${head.id} (${head.title}) isn't the last rung (${ladder.at(-1).id})`);
      if (OWN_TITLES.includes(cc)) titles.forEach((t, i) => { if (AMERICAN.test(t)) flags.push(`${place} ${p.id}@${size} american: ${ladder[i].id} "${t}"`); });
      if (IBERO.includes(cc) && /^(police|fire)$/.test(key)) titles.forEach((t, i) => { if (ENGLISH.test(t)) flags.push(`${place} ${p.id}@${size} english: ${ladder[i].id} "${t}"`); });
      if (WEARS_RANK.test(key) && y >= 1950) {
        for (const l of ladder) {
          if (l.track !== 'mgmt') continue;
          let ins = '';
          try { ins = jobInsignia({ levelId: l.id, title: l.title, employer: { size } }, p, cc) ?? ''; } catch { ins = ''; }
          if (!ins) flags.push(`${place} ${p.id}@${size} bare: ${l.id} "${periodTitle(l.title, 'male', p.id)}" wears no rank`);
        }
      }
    }
  }
}
setCurrentCountry('US');
const uniq = [...new Set(flags)];
for (const f of uniq.slice(0, 200)) console.log(f);
console.log(`\n${looked} ladders looked at; ${uniq.length} issues.`);
if (strict && uniq.length) process.exit(1);
