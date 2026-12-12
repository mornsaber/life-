/**
 * The game works offline: the service worker's list (precache.js) holds every file the game can
 * load, nothing is fetched from another site, and every country's flag picture exists.
 *
 *   node tests/offline.js   (if it fails after adding files: node tools/build-offline.mjs)
 */
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { offlineFiles, offlineVersion } from '../tools/build-offline.mjs';
import { MODULES } from '../src/modules/registry.js';
import { COUNTRIES } from '../src/modules/world/Countries.js';

void MODULES;
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const tests = {
  'the offline list is current'() {
    const src = readFileSync(join(ROOT, 'precache.js'), 'utf8');
    const listed = JSON.parse(src.slice(src.indexOf('['), src.lastIndexOf(']') + 1));
    const files = offlineFiles();
    const missing = files.filter((f) => !listed.includes(f));
    const gone = listed.filter((f) => f !== './' && !files.includes(f));
    assert.deepEqual([missing, gone], [[], []], 'run node tools/build-offline.mjs');
    assert.ok(src.includes(offlineVersion(files)));
    assert.match(readFileSync(join(ROOT, 'sw.js'), 'utf8'), /importScripts\('precache\.js'\)/);
  },
  'nothing comes from another site'() {
    for (const f of ['index.html', 'styles/main.css', 'styles/fonts.css', 'manifest.webmanifest']) assert.doesNotMatch(readFileSync(join(ROOT, f), 'utf8'), /https?:\/\/(?!www\.w3\.org)/, f);
  },
  'every country has its flag picture'() {
    for (const id of Object.keys(COUNTRIES)) assert.ok(existsSync(join(ROOT, 'icons/flags', `${id.toLowerCase()}.svg`)), `${id} flag`);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`  ✔ ${name}`); } catch (e) { failed += 1; console.log(`  ✘ ${name}\n    ${e.stack.split('\n').slice(0, 4).join('\n    ')}`); }
}
if (failed) process.exit(1);
