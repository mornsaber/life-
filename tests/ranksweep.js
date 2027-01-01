/**
 * Every city agency's own titles against the insignia drawn for them (world/CityAgencies.js,
 * ui/Insignia.js): an American Sergeant wears chevrons, a Lieutenant one bar, a Captain two; a
 * British Sergeant three chevrons, an Inspector two pips, a Chief Inspector three, a
 * Superintendent the crown. Catches titles laid over the wrong rung (NYC Correction's Captain).
 */
import assert from 'node:assert/strict';
import '../src/modules/registry.js';
import { CITY_AGENCIES } from '../src/modules/world/CityAgencies.js';
import { LOCAL_AGENCIES } from '../src/modules/world/LocalAgencies.js';
import { getProfession } from '../src/modules/career/JobTrees.js';
import { jobInsignia } from '../src/ui/Insignia.js';

const sig = (svg) => {
  if (!svg) return 'none';
  const c = (re) => (svg.match(re) ?? []).length;
  if (c(/🦅/g)) return 'eagle';
  if (c(/M15 2.4 Q/g)) return 'leaf';
  if (c(/y="7.5" width="7" height="19"/g)) return `bars${c(/y="7.5" width="7" height="19"/g)}`;
  // (A chevron's own stroke, not its edge or shine: ui/MetalFinish.js.)
  if (c(/d="M4 \d+ L17[^"]*" fill="none" stroke="#[0-9a-f]+" stroke-width="3"/g)) return `chev${c(/d="M4 \d+ L17[^"]*" fill="none" stroke="#[0-9a-f]+" stroke-width="3"/g)}`;
  if (c(/♛/g)) return `crown+${c(/✦/g)}`;
  if (c(/✦/g)) return `pips${c(/✦/g)}`;
  if (c(/M-11 -1.5 L5/g)) return `bugles${c(/M-11 -1.5 L5/g)}`;
  return 'other';
};
const US = [[/sergeant/i, /^chev[3-9]/], [/lieutenant(?! colonel)/i, /^(bars1|bugles1)$/], [/captain/i, /^(bars2|bugles2)$/]];
const UK = [[/^(police )?sergeant/i, /^chev3/], [/^chief inspector/i, /^pips3$/], [/^inspector/i, /^pips2$/], [/^chief superintendent/i, /^crown\+1$/], [/^superintendent/i, /^crown\+0$/]];
// The Garda has no crown: its superintendents wear the harp-and-star emblem the same way.
const UK_IE = UK.map(([re, ok]) => [re, /crown/.test(String(ok)) ? /^(crown|other|pips)/ : ok]);
const REGION_CC = { london: 'GB', paris: 'FR', marseille: 'FR', tokyo: 'JP', toronto: 'CA', sydney: 'AU', berlin: 'DE', mumbai: 'IN' };

function sweep(where, cc, prof, titles, agencyId = null) {
  const p = getProfession(prof);
  // (Australia's and New Zealand's state police are left out: we aren't sure of their inspectors' insignia.)
  const rules = cc === 'US' ? US : ['GB', 'IE'].includes(cc) && /police/i.test(prof) ? (cc === 'IE' ? UK_IE : UK) : null;
  if (!p || !rules) return [];
  const bad = [];
  for (const l of p.levels) {
    const title = titles?.[l.id] ?? l.title;
    const rule = rules.find(([re]) => re.test(title));
    if (!rule) continue;
    const s = sig(jobInsignia({ professionId: prof, levelId: l.id, title, ...(titles ? { titleMap: titles } : {}), employer: { agencyId, ...(titles ? { titleMap: titles } : {}) } }, p, cc));
    if (!rule[1].test(s)) bad.push(`${where} ${l.id} "${title}" wears ${s}`);
  }
  return bad;
}

const tests = {
  'city agencies: each title wears its own rank'() {
    const bad = Object.entries(CITY_AGENCIES).flatMap(([region, list]) => list.filter((a) => a.titles).flatMap((a) => sweep(`${region}/${a.id}`, REGION_CC[region] ?? 'US', a.prof, a.titles, a.id)));
    assert.deepEqual(bad, []);
  },
  'national ladders (America, Britain and the old dominions)'() {
    const bad = [];
    for (const prof of ['police', 'fire', 'sheriff', 'statePolice', 'jail', 'corrections', 'transitPolice']) {
      bad.push(...sweep(`US/${prof}`, 'US', prof, null));
      for (const cc of ['GB', 'IE']) if (LOCAL_AGENCIES[cc]?.[prof]?.titles) bad.push(...sweep(`${cc}/${prof}`, cc, prof, LOCAL_AGENCIES[cc][prof].titles));
    }
    assert.deepEqual(bad, []);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${String(e.message ?? e).split('\n').slice(0, 12).join('\n    ')}`); }
}
if (failed) { console.log(`\n✘ ${failed} rank-sweep test(s) failed`); process.exit(1); }
