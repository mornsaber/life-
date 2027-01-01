/**
 * Application entry point: builds the engine with every domain module,
 * restores the saved life (migrating old saves), applies settings, and
 * routes all DOM input to the engine through delegated handlers.
 *
 * Keyboard (see the ⌨️ panel):
 *   Space / Enter  → Age up            1–9   → Choose a decision option
 *   ← → Home End   → Move along tabs   [ ]   → Previous / next tab
 *   /              → Search the story  S     → Saves     ?  → Shortcuts
 *   Esc            → Close a panel     Tab   → Stays inside open dialogs
 */
import { setLanguage } from './ui/i18n.js';
import { Engine } from './core/Engine.js';
import { Store } from './core/State.js';
import { Random } from './core/Random.js';
import { routineChoice, DECISION_LEVELS } from './core/Routine.js';
import { MODULES } from './modules/registry.js';
import { Renderer, TABS, SECTIONS, sectionOf } from './ui/Renderer.js';
import { loadSettings, saveSettings, applyTheme, applyLook } from './ui/Settings.js';
import { markStep, lifeStoryText } from './ui/FirstLife.js';
import { birthOptions, eraYearOptions, eraSub, crownPicker, startYearPicked, startListYear } from './ui/Components.js';
import { enhanceFlagSelects, syncFlagSelects } from './ui/FlagPicker.js';
import { scenarioOptions } from './modules/life/Scenarios.js';
import { startExtras, refreshCities } from './ui/views/StartScenariosCard.js';
import { warmWorld, variantOf } from './modules/industry/IndustryEngine.js';
import { surpriseOptions, storyMark, outcomeLine } from './ui/PromptCards.js';
import { installNavHistory } from './ui/NavHistory.js';
import { setPortraitMode } from './ui/Civilian.js';

const store = new Store();
const engine = new Engine({ store, rng: new Random(), modules: MODULES });
// Coalesce saves while playing; write at once when the page is hidden or closed.
engine.deferSaves = true;
addEventListener('pagehide', () => engine.flushSave());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') engine.flushSave(); });
const renderer = new Renderer({
  root: document.getElementById('app'),
  toastRoot: document.getElementById('toasts'),
  engine,
});

let settings = loadSettings();
function applySettings() {
  applyTheme(settings.theme);
  applyLook(settings.look);
  setLanguage(settings.lang ?? 'en');
  engine.autoResolver = settings.autoResolve ? routineChoice : null;
  // Undo snapshots (a whole save each) only while the debug undo is on.
  engine.keepUndo = Boolean(settings.debugUndo);
  if (!engine.keepUndo) engine.undoStack = [];
  engine.promptBudget = (DECISION_LEVELS[settings.decisions] ?? DECISION_LEVELS.focused).budget;
  setPortraitMode(settings.portraits);
  renderer.settings = settings;
}
applySettings();
globalThis.matchMedia?.('(prefers-color-scheme: light)').addEventListener?.('change', () => applyTheme(settings.theme));

engine.bus.on('change', (state) => renderer.render(state));
let toasts = 0;
engine.bus.on('toast', ({ text, kind }) => { toasts += 1; renderer.toast(text, kind); });

/**
 * Answer a decision. When it said nothing of its own (no toast, no result card), the line it added
 * to the story shows as a small toast that fades: the outcome at a glance, never in the way. The
 * Light decisions setting (fewest pop-ups) keeps the screen quiet.
 */
function decide(promptId, optionId) {
  const state = engine.state;
  const prompt = state?.prompts.find((p) => p.id === promptId);
  const mark = storyMark(state);
  const said = toasts;
  renderer.ui.promptMore = null;
  const ok = engine.resolvePrompt(promptId, optionId);
  if (!ok || !prompt || prompt.type === 'results.card' || toasts !== said || settings.decisions === 'light') return ok;
  if (engine.state?.prompts[0]?.type === 'results.card') return ok;
  const line = outcomeLine(engine.state, mark);
  if (line) renderer.toast(line.text, line.kind);
  return ok;
}
engine.bus.on('ageUp', () => window.scrollTo({ top: 0 }));

function startNewLife(form, pick = null) {
  const data = new FormData(form);
  // One tap from the challenge panel: today's (or this week's) challenge life.
  if (pick) data.set('challenge', pick);
  const gender = data.get('gender');
  renderer.panel = null;
  engine.newLife({
    firstName: data.get('firstName'),
    lastName: data.get('lastName'),
    gender: gender === 'random' ? undefined : gender,
    skinTone: data.get('skinTone') || undefined,
    ancestry: data.get('ancestry') || undefined,
    ...birthOptions(data),
    // A start scenario (Paris 1840...), or the custom start's city, family and history mode.
    ...startExtras(data, birthOptions(data)),
    challenge: data.get('challenge') || null,
    sandbox: data.get('sandbox') === 'on',
    bornFree: data.get('bornFree') === 'on',
    // A scenario fixes the start: country, year (and sometimes who you are).
    ...scenarioOptions(data.get('challenge')),
    difficulty: data.get('difficulty') || 'normal',
    nobleHeir: data.get('nobleHeir') || 'random',
  });
}

/** Buttons marked data-collect build their arg from the <select>/<input data-part> fields beside them. */
function collectArg(el) {
  const root = el.closest('[data-collect-root]');
  if (!root) return el.dataset.arg;
  return [...root.querySelectorAll('[data-part]')].map((field) => field.value).join(':');
}

function downloadLife() {
  const text = engine.exportLife();
  if (!text) return;
  const c = engine.state.character;
  const name = `${c.firstName}-${c.lastName}-age${c.age}`.replace(/[^a-z0-9-]+/gi, '_');
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `${name}.lifesim.json` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  renderer.toast('Life exported.', 'good');
}

async function importLife(file) {
  try {
    const state = engine.importLife(await file.text());
    renderer.panel = null;
    renderer.render(state);
    renderer.toast(`Imported ${state.character.firstName} ${state.character.lastName} into slot ${engine.store.activeSlot.replace('slot', '')}.`, 'good');
  } catch (err) {
    renderer.toast(err.message, 'bad');
  }
}

/** Arrow keys on the section bar move between sections (remembering each section's screen). */
function setSectionByOffset(offset, absolute = null) {
  const shown = SECTIONS.filter((s) => !s.when || (renderer.engine?.state && s.when(renderer.engine.state)));
  const ids = shown.map((s) => s.id);
  const current = ids.indexOf(sectionOf(renderer.tab).id);
  const next = shown[absolute != null ? Math.min(absolute, shown.length - 1) : (current + offset + ids.length) % ids.length];
  renderer.setTab(renderer.lastTab?.[next.id] ?? next.tabs[0].id);
  document.getElementById(`section-${next.id}`)?.focus();
}

function setTabByOffset(offset) {
  const ids = TABS.map((t) => t.id);
  const next = ids[(ids.indexOf(renderer.tab) + offset + ids.length) % ids.length];
  renderer.setTab(next);
  document.getElementById(`tab-${next}`)?.focus();
}

/** Share the life that just ended: the system share sheet, else the clipboard, else a text file. */
async function shareLife() {
  const state = engine.state;
  if (!state) return;
  const text = lifeStoryText(state, renderer.obituary(state));
  const title = `The life of ${state.character.firstName} ${state.character.lastName}`;
  try {
    if (navigator.share) { await navigator.share({ title, text }); return; }
  } catch (err) {
    if (err?.name === 'AbortError') return;
  }
  try {
    await navigator.clipboard.writeText(text);
    renderer.toast('Life story copied: paste it anywhere.', 'good');
  } catch {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `${title.replace(/[^a-z0-9]+/gi, '_')}.txt` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

function handleAction(el) {
  const action = el.dataset.action;
  const arg = el.hasAttribute('data-collect') ? collectArg(el) : el.dataset.arg;
  // The first-life tour ticks off as you find your way round.
  const toured = markStep(settings, action, arg);
  if (toured) { settings = toured; saveSettings(settings); renderer.settings = settings; }
  switch (action) {
    case 'ui.share':
      return shareLife();
    case 'ui.tab':
      return renderer.setTab(arg);
    case 'ui.menu':
      return renderer.openMenu(arg);
    case 'ui.home':
      return renderer.goHome();
    case 'ui.panel':
      return renderer.openPanel(arg);
    case 'ui.hideTips':
      settings = { ...settings, tips: false };
      saveSettings(settings);
      applySettings();
      return renderer.render(engine.state);
    case 'ui.closePanel':
      renderer.panel = null;
      return renderer.render(engine.state);
    case 'ui.set': {
      // Generic view filter: arg 'key=value' stored on the renderer's UI state.
      const [key, value] = String(arg).split('=');
      renderer.ui[key] = value;
      return renderer.render(engine.state);
    }
    case 'ui.sub':
      return renderer.openSub(arg);
    case 'ui.jump':
      return renderer.jumpTo(arg);
    case 'ui.go': {
      const [tab, kv = ''] = String(arg).split('|');
      const [key, value] = kv.split('=');
      if (key === 'sub') { renderer.setTab(tab); return renderer.openSub(value); }
      if (key) renderer.ui[key] = value;
      return renderer.setTab(tab);
    }
    case 'ui.jobField':
      renderer.ui.jobField = arg;
      renderer.ui.jobLimit = undefined;
      return renderer.render(engine.state);
    case 'ui.logMore':
      renderer.ui.logLimit += 40;
      return renderer.render(engine.state);
    case 'engine.ageUp':
      // Like turning a page: the new year opens on your story.
      renderer.ui.menu = null;
      if (renderer.tab !== 'life') renderer.tab = 'life';
      window.scrollTo?.(0, 0);
      return engine.ageUp();
    case 'engine.continueAs':
      renderer.panel = null;
      if (engine.continueAsChild?.(arg)) {
        renderer.setTab('people');
        renderer.toast('A new generation begins.', 'good');
      }
      return undefined;
    case 'engine.undo':
      if (engine.undoYear()) renderer.toast('Rewound one year.', 'info');
      return undefined;
    case 'engine.resolve':
      if (el.dataset.illegal && !window.confirm('This choice breaks the law. You could be charged, convicted and lose your job or licenses. Go ahead?')) return undefined;
      return decide(el.dataset.prompt, el.dataset.option);
    case 'ui.promptMore':
      renderer.ui.promptMore = renderer.ui.promptMore === arg ? null : arg;
      return renderer.render(engine.state);
    case 'ui.surprise': {
      // A random safe choice: never a disabled, dangerous or unlawful one.
      const p = engine.state?.prompts.find((x) => x.id === el.dataset.prompt);
      const pool = p ? surpriseOptions(p) : [];
      return pool.length ? decide(p.id, pool[Math.floor(Math.random() * pool.length)].id) : undefined;
    }
    case 'engine.newLife':
      return startNewLife(el.closest('form'), ['daily', 'weekly'].includes(arg) ? arg : null);
    case 'engine.abandon':
      renderer.panel = null;
      if (arg === 'skipConfirm' || window.confirm('Abandon this life and start over? This cannot be undone.')) engine.abandonLife();
      return undefined;
    case 'save.switch':
      renderer.panel = null;
      return engine.switchSlot(arg);
    case 'save.new':
      renderer.panel = null;
      return engine.newSlot();
    case 'save.delete':
      if (window.confirm('Delete this saved life? This cannot be undone.')) {
        engine.deleteSlot(arg);
        renderer.render(engine.state);
      }
      return undefined;
    case 'save.export':
      return downloadLife();
    case 'save.import':
      return document.getElementById('import-file')?.click();
    default:
      return engine.dispatch(action, arg);
  }
}

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  event.preventDefault();
  try {
    handleAction(el);
  } catch (err) {
    console.error(err);
    renderer.toast(`Something went wrong: ${err.message}`, 'bad');
  }
});

document.addEventListener('submit', (event) => {
  if (event.target.id !== 'new-life-form') return;
  event.preventDefault();
  startNewLife(event.target);
});

/** Redraw the start screen's kingdom and house lists (and the country marks) for the chosen year. */
function refreshCrowns(form) {
  const era = form.querySelector('[name="startEra"]')?.value;
  const yr = form.querySelector('#start-year')?.value;
  const c = crownPicker(startYearPicked(era, yr), startListYear(era, yr));
  const swap = (selector, html) => { const s = form.querySelector(selector); if (!s) return; const v = s.value; s.innerHTML = html; if ([...s.options].some((o) => o.value === v)) s.value = v; };
  swap('#royal-country', c.royal);
  swap('#house-country', c.house);
  swap('[name="countryId"]', c.country);
  const note = form.querySelector('#crown-note');
  if (note) note.textContent = c.note;
  syncFlagSelects(form);
  refreshCities(form);
  return undefined;
}

// Settings toggles, the import file picker and the log filter.
document.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'import-file' && el.files?.[0]) return importLife(el.files[0]);
  // A view filter or picker: <select data-ui-set="key"> stores its value on the renderer's UI state.
  if (el.dataset?.uiSet) {
    renderer.ui[el.dataset.uiSet] = el.value;
    renderer.render(engine.state);
    return undefined;
  }
  if (el.name === 'startEra' && el.form?.id === 'new-life-form') {
    const year = el.form.querySelector('#start-year');
    if (year) { year.innerHTML = eraYearOptions(el.value); year.disabled = el.value === 'random' || el.value === 'today'; }
    const sub = el.form.querySelector('#era-sub');
    if (sub) sub.textContent = eraSub(el.value);
    refreshCrowns(el.form);
    return undefined;
  }
  // The thrones that stood in the chosen year (start screen).
  if (el.name === 'startYear' && el.form?.id === 'new-life-form') return refreshCrowns(el.form);
  if (el.name === 'countryId' && el.form?.id === 'new-life-form') return refreshCities(el.form);
  if (el.dataset.setting) {
    settings = { ...settings, [el.dataset.setting]: el.type === 'checkbox' ? el.checked : el.value };
    saveSettings(settings);
    applySettings();
    renderer.render(engine.state);
    return undefined;
  }
  if (el.id === 'job-field') {
    renderer.ui.jobField = el.value || 'open';
    renderer.render(engine.state);
    return undefined;
  }
  if (el.id === 'log-kind') {
    renderer.ui.logFilter.kind = el.value;
    renderer.applyLogFilter();
  }
  return undefined;
});
document.addEventListener('input', (event) => {
  if (event.target.id === 'job-search') {
    renderer.ui.jobQuery = event.target.value;
    renderer.applyJobFilter();
    return;
  }
  if (event.target.id !== 'log-search') return;
  renderer.ui.logFilter.query = event.target.value;
  renderer.applyLogFilter();
});

/** Keep Tab / Shift+Tab inside an open dialog. */
function trapFocus(event, dialog) {
  const focusable = [...dialog.querySelectorAll('button:not([disabled]), input:not([hidden]), select, [href]')];
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    last.focus();
    event.preventDefault();
  } else if (!event.shiftKey && document.activeElement === last) {
    first.focus();
    event.preventDefault();
  } else if (!dialog.contains(document.activeElement)) {
    first.focus();
    event.preventDefault();
  }
}

document.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const dialog = document.querySelector('.overlay[role="dialog"]');
  if (event.key === 'Tab' && dialog) return trapFocus(event, dialog);
  if (event.key === 'Escape' && renderer.panel) {
    renderer.panel = null;
    renderer.render(engine.state);
    return undefined;
  }
  const tag = event.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return undefined;
  // A section opened from a menu list: Escape goes back up one level.
  if (event.key === 'Escape' && renderer.ui.sub && !dialog) { const at = String(renderer.ui.sub); return renderer.openSub(at.includes('/') ? at.slice(0, at.lastIndexOf('/')) : ''); }

  // Tab bar: roving focus with arrows / Home / End.
  if (event.target.dataset?.section && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
    event.preventDefault();
    if (event.key === 'Home') return setSectionByOffset(0, 0);
    if (event.key === 'End') return setSectionByOffset(0, SECTIONS.length - 1);
    return setSectionByOffset(event.key === 'ArrowLeft' ? -1 : 1);
  }
  if (event.target.getAttribute?.('role') === 'tab' && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
    event.preventDefault();
    const tabs = sectionOf(renderer.tab).tabs;
    const i = tabs.findIndex((t) => t.id === renderer.tab);
    const j = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (i + (event.key === 'ArrowLeft' ? -1 : 1) + tabs.length) % tabs.length;
    renderer.setTab(tabs[j].id);
    document.getElementById(`tab-${tabs[j].id}`)?.focus();
    return undefined;
  }

  const state = engine.state;
  if (event.key === '?') return renderer.openPanel('help');
  if (event.key === 's' || event.key === 'S') return renderer.openPanel('saves');
  if (event.key === 'm' || event.key === 'M') return renderer.openPanel('menu');
  if (!state?.character.alive || renderer.panel) return undefined;

  const prompt = state.prompts[0];
  if (prompt && /^[1-9]$/.test(event.key)) {
    const option = prompt.options[Number(event.key) - 1];
    if (option && !option.disabled && (!option.illegal || window.confirm('This choice breaks the law. You could be charged, convicted and lose your job or licenses. Go ahead?'))) decide(prompt.id, option.id);
    event.preventDefault();
    return undefined;
  }
  if (prompt) return undefined;
  if (event.key === '[' || event.key === ']') return setTabByOffset(event.key === '[' ? -1 : 1);
  if (event.key === '/') {
    event.preventDefault();
    if (renderer.tab !== 'life') renderer.setTab('life');
    document.getElementById('log-search')?.focus();
    return undefined;
  }
  if ((event.key === ' ' || event.key === 'Enter') && tag !== 'BUTTON' && tag !== 'A') {
    event.preventDefault();
    engine.ageUp();
  }
  return undefined;
});

/**
 * The world economy behind every life is replayed from 1800 the first time it's needed; do that in
 * idle slices after the page (or a new life) loads, so the first Age up isn't the one that waits.
 */
let warmingFor = null;
function warmUp() {
  const st = engine.state;
  if (!st?.character) return;
  const v = variantOf(st);
  if (warmingFor === v) return;
  warmingFor = v;
  const idle = globalThis.requestIdleCallback ?? ((f) => setTimeout(() => f({ timeRemaining: () => 8 }), 16));
  const step = (deadline) => { if (warmingFor === v && !warmWorld(v, undefined, Math.max(4, Math.min(12, deadline?.timeRemaining?.() ?? 8)))) idle(step); };
  idle(step);
}
engine.bus.on('change', warmUp);

if (!engine.boot()) renderer.render(null);
else warmUp();
renderer.afterRender = installNavHistory(renderer)?.sync;
if (engine.state && store.migratedFrom != null) renderer.toast(`Your save was upgraded from version ${store.migratedFrom}.`, 'good');

// Country pickers with real flags on the start screen (native <option>s can only show emoji).
new MutationObserver(() => { const form = document.getElementById('new-life-form'); if (form) { enhanceFlagSelects(form); refreshCities(form); } }).observe(document.body, { childList: true, subtree: true });
{ const form = document.getElementById('new-life-form'); if (form) { enhanceFlagSelects(form); refreshCities(form); } }
