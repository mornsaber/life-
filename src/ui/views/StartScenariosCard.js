/**
 * The start screen's way into history (life/StartScenarios.js): a folded list of famous places and
 * years to be born in (one tap, then Press Start), and the custom start's extras: the city within
 * the chosen country, the family's means, and history on its real dates.
 *
 * No import of ../Components.js (it imports this file): its own small escape.
 */
import { START_SCENARIOS, BACKGROUNDS, startCities, startScenarioOptions, withCity } from '../../modules/life/StartScenarios.js';
import { scenarioOf } from '../../modules/life/Scenarios.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** The folded scenario list: none chosen by default. */
export function scenarioPicker() {
  const opt = (s) => `<label class="birth-opt scen-opt"><input type="radio" name="startScenario" value="${s.id}"><span class="birth-head"><b>${s.icon} ${esc(s.name)}</b><small>${esc(s.hook)}</small><small>➡️ ${esc(s.expect)}</small>${s.approx ? `<small>≈ ${esc(s.approx)}</small>` : ''}</span></label>`;
  return `<details class="disclosure start-scenarios"><summary>🎬 Born into history: ${START_SCENARIOS.length} famous places and years <span class="count">optional</span></summary><div class="disclosure-body">
    <style>.scen-opt:has(input:checked){border-color:var(--accent,#6cf)}.scen-opt small{display:block}</style>
    <p class="fine">A scenario sets the country, the city and the year, with history on its real dates; your name and gender above still count. It overrides the place and year below (a Challenge with a fixed start overrides it).</p>
    <div class="birth-list">
      <label class="birth-opt scen-opt"><input type="radio" name="startScenario" value="" checked><span class="birth-head"><b>✏️ None</b><small>Choose the place and year below.</small></span></label>
      ${START_SCENARIOS.map(opt).join('')}
    </div>
  </div></details>`;
}

/** The city options for a start-screen country value. */
export const cityOptions = (countryValue) => `<option value="">🎲 Any city</option>${startCities(countryValue).map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}`;

/** The custom start's extras, under the country and year. */
export function startCityRow() {
  return `<div class="form-row"><label class="country-pick">City<select name="startCity" id="start-city">${cityOptions('')}</select></label>
    <label class="country-pick">Family<select name="background"><option value="">🎲 As it falls</option>${Object.entries(BACKGROUNDS).map(([id, l]) => `<option value="${id}">${esc(l)}</option>`).join('')}</select></label></div>
    <label class="check"><input type="checkbox" name="historical"> 📜 History on its real dates (the economy follows history's booms and busts rather than running itself)</label>`;
}

/** Refill the City list when the country changes (only then: the list is left alone otherwise). */
export function refreshCities(form) {
  const country = form?.querySelector('[name="countryId"]');
  const city = form?.querySelector('#start-city');
  if (!country || !city || city.dataset.for === country.value) return;
  const keep = city.value;
  city.dataset.for = country.value;
  city.innerHTML = cityOptions(country.value);
  if ([...city.options].some((o) => o.value === keep)) city.value = keep;
}

/**
 * The start form's extras as new-life options, laid over birthOptions: a start scenario's whole
 * start, or the custom start's city (an ordinary birth only), family and history mode. A
 * Challenge with a fixed start comes after and wins.
 */
export function startExtras(data, base = {}) {
  const background = data.get('background') || null;
  const id = data.get('startScenario');
  if (id && !scenarioOf(data.get('challenge'))) return startScenarioOptions(id, { background, ancestry: data.get('ancestry') || null });
  const ordinary = (data.get('birth') || 'ordinary') === 'ordinary';
  return {
    ...(ordinary && data.get('startCity') ? { countryId: withCity(base.countryId, data.get('startCity')) } : {}),
    ...(background ? { background } : {}),
    ...(data.get('historical') === 'on' ? { economy: 'historical' } : {}),
  };
}
