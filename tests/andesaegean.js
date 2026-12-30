/**
 * Colombia, Chile, Peru, Greece and Portugal as full country packs: one source each, local
 * institutions today, and the governments, money, draft and names of their day (Gran Colombia,
 * the Thousand Days' War, Pinochet, Velasco and Fujimori, Metaxas and the civil war, the Estado
 * Novo; the escudo and the inti; the Gendarmerie, the Guardia Civil, the PIDE).
 *
 *   node tests/andesaegean.js
 */
import assert from 'node:assert/strict';
import { Engine } from '../src/core/Engine.js';
import { Store } from '../src/core/State.js';
import { Random } from '../src/core/Random.js';
import { MODULES } from '../src/modules/registry.js';
import { PACKS } from '../src/modules/world/packs/index.js';
import { eraLayer, setEraYear, setEraState, periodText } from '../src/modules/world/Eras.js';
import { CURRENCY_HISTORY, PERIOD_FX } from '../src/modules/world/data/currencies.js';
import { LOCAL_AGENCIES } from '../src/modules/world/LocalAgencies.js';
import { AGENCIES } from '../src/modules/world/NationalAgencies.js';
import { LEGISLATURES } from '../src/modules/politics/NationalOffices.js';
import { COUNTRIES } from '../src/modules/world/Countries.js';
import { FORCES } from '../src/modules/world/NationalForces.js';
import { ERA_CONSCRIPTION } from '../src/modules/world/Conscription.js';
import { PARTIES } from '../src/modules/politics/PartySystem.js';
import { COUNTRY_EPISODES } from '../src/modules/world/CountryEpisodes.js';
import { setCurrentCountry } from '../src/core/Locale.js';

const IDS = ['CO', 'CL', 'PE', 'GR', 'PT'];
const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const life = (countryId, startYear) => {
  const engine = new Engine({ store: new Store(memory()), rng: new Random(7), modules: MODULES });
  return engine.newLife({ countryId, startYear });
};
/** The government a country had in a year, in a world where history ran its usual course. */
const regimeIn = (state, cc, y, events = {}) => {
  state.era.events = { ...state.era.events, ...events };
  state.era.year = y;
  setEraYear(y);
  const r = eraLayer({ ...state, character: { ...state.character, age: y - state.character.birthYear, countryId: cc, regionId: null } })[cc];
  setEraYear(null);
  return r?.name ?? '';
};
/** periodText in a year, as a life in a country (and city) would see it. */
const said = (state, cc, y, text, regionId = null) => {
  setCurrentCountry(cc);
  try {
    setEraState({ ...state, character: { ...state.character, countryId: cc, regionId } });
    setEraYear(y);
    return periodText(text);
  } finally {
    setEraYear(null);
    setEraState(null);
    setCurrentCountry('US');
  }
};

const tests = {
  'one full pack each, with local institutions'() {
    for (const id of IDS) {
      const packs = PACKS.filter((p) => p.id === id);
      assert.equal(packs.length, 1, `${id} has one source`);
      assert.ok(!packs[0].nation, `${id} is a full pack`);
      assert.equal(packs[0].basedOn, ['GR', 'PT'].includes(id) ? 'FR' : 'MX');
      assert.ok(FORCES[id]?.branches?.army, `${id} has an army`);
    }
    assert.equal(LOCAL_AGENCIES.CL.police.name, 'Carabineros de Chile');
    assert.match(AGENCIES.CL.fbi.name, /PDI/);
    assert.match(AGENCIES.PT.gendarmerie.name, /Guarda Nacional Republicana/);
    assert.match(LOCAL_AGENCIES.PT.statePolice.name, /GNR/);
    assert.match(LOCAL_AGENCIES.GR.police.name, /Hellenic Police/);
    assert.match(LOCAL_AGENCIES.PE.fire.name, /Bomberos Voluntarios/);
    assert.match(LOCAL_AGENCIES.CO.prosecution.name, /Fiscalía General/);
    assert.equal(LEGISLATURES.PE.upper.seats, 60);
    assert.equal(LEGISLATURES.GR.lower.seats, 300);
    assert.equal(COUNTRIES.CO.currency.code, 'COP');
    assert.equal(FORCES.PE.conscription, null);
    assert.equal(FORCES.GR.branches.army.officer[0], 'Anthypolochagos');
  },
  'the money of the day: the escudo and the inti'() {
    assert.ok(CURRENCY_HISTORY.CL.some(([until, code, , , rate]) => until === 1975 && code === 'CLE' && rate === 1000));
    assert.ok(CURRENCY_HISTORY.PE.some(([until, code, , , rate]) => until === 1991 && code === 'PEI' && rate === 1e6));
    for (const id of ['CO', 'CL', 'PE']) assert.ok(PERIOD_FX[id]?.length > 30, `${id} has rates of the day`);
  },
  'governments of their day'() {
    const co = life('CO', 1890);
    assert.match(regimeIn(co, 'CO', 1900), /Thousand Days/);
    assert.match(regimeIn(co, 'CO', 1950), /La Violencia/);
    assert.match(regimeIn(co, 'CO', 1965), /National Front/);
    const cl = life('CL', 1960);
    assert.match(regimeIn(cl, 'CL', 1980), /Pinochet/);
    assert.match(regimeIn(cl, 'CL', 1971), /Popular Unity/);
    const pe = life('PE', 1960);
    assert.match(regimeIn(pe, 'PE', 1970), /Velasco/);
    assert.match(regimeIn(pe, 'PE', 1995), /Fujimori/);
    const gr = life('GR', 1930);
    assert.match(regimeIn(gr, 'GR', 1938), /Metaxas/);
    assert.match(regimeIn(gr, 'GR', 1947), /Civil War/);
    assert.match(regimeIn(gr, 'GR', 1970), /Colonels/);
    const pt = life('PT', 1920);
    assert.match(regimeIn(pt, 'PT', 1929), /Ditadura Nacional/);
    assert.match(regimeIn(pt, 'PT', 1950), /Estado Novo/);
  },
  'the draft of each era'() {
    const at = (cc, y) => ERA_CONSCRIPTION[cc]?.find((p) => y >= p.from && y < p.until)?.scheme;
    assert.equal(at('PT', 1965).months.male, 36);
    assert.ok(!at('PT', 2010));
    assert.equal(at('GR', 2015).months.male, 9);
    assert.ok(at('PE', 1985) && !at('PE', 2005));
    assert.ok(at('CL', 1980));
  },
  'names of the day'() {
    const s = life('GR', 1975);
    assert.match(said(s, 'GR', 1975, 'Hellenic Police (ELAS)', 'athensgr'), /City Police/);
    assert.match(said(s, 'GR', 1975, 'Hellenic Police (ELAS)', 'larissa'), /Gendarmerie/);
    assert.equal(said(s, 'GR', 1975, 'Astyfylakas', 'larissa'), 'Chorofylakas');
    assert.equal(said(s, 'GR', 1960, 'Hellenic Navy'), 'Royal Hellenic Navy');
    assert.match(said(s, 'GR', 1970, 'National Intelligence Service (EYP)'), /KYP/);
    assert.match(said(s, 'CL', 1975, 'Agencia Nacional de Inteligencia (ANI)'), /DINA/);
    assert.match(said(s, 'CL', 1920, 'Carabineros de Chile'), /Policía Fiscal/);
    assert.match(said(s, 'PE', 1980, 'Policía Nacional del Perú (PNP)'), /Guardia Civil/);
    assert.equal(said(s, 'PE', 2000, 'Cámara de Diputados'), 'Congreso de la República');
    assert.equal(said(s, 'AR', 2000, 'Cámara de Diputados de la Nación'), 'Cámara de Diputados de la Nación');
    assert.match(said(s, 'PT', 1960, 'SIS (Serviço de Informações de Segurança)'), /PIDE/);
    assert.match(said(s, 'CO', 1980, 'Dirección Nacional de Inteligencia (DNI)'), /DAS/);
  },
  'parties and moments'() {
    for (const id of IDS) assert.ok(PARTIES[id]?.length >= 5, `${id} has its parties`);
    for (const ep of ['co.milDias', 'cl.valdivia', 'pe.autogolpe', 'gr.ochi', 'pt.troika']) assert.ok(COUNTRY_EPISODES.some((e) => e.id === ep), ep);
  },
};

let failed = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { fn(); console.log(`✔ ${name}`); } catch (e) { failed += 1; console.error(`✘ ${name}\n  ${e.stack}`); }
}
if (failed) process.exit(1);
