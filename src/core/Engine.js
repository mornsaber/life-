/**
 * Master game engine: event bus, module registry, age-up loop, action
 * dispatch and the choice-prompt queue.
 *
 * A module is a plain object:
 *   {
 *     id: 'career',                  // namespace for actions/resolvers
 *     order: 30,                     // tick order (lower runs first)
 *     setup(engine) {},              // once, after registration (bus wiring)
 *     guard(state, actionId) {},     // return a reason string to block an action (e.g. in prison)
 *     init(state, rng) {},           // on new life / loaded save (create/migrate slice)
 *     onAgeUp(ctx) {},               // yearly simulation
 *     onYearEnd(ctx) {},             // after every module's onAgeUp
 *     actions:   { name(ctx, arg) },              // -> engine.dispatch('career.name', arg)
 *     resolvers: { name(ctx, data, optionId) },   // -> prompts of type 'career.name'
 *   }
 *
 * Prompts live in state (so they survive reloads) and reference their
 * resolver by string id. Ageing up is blocked while any prompt is pending.
 * Everything is synchronous: every call mutates state, saves and emits
 * 'change' in the same tick — there is no artificial latency anywhere.
 */
import { tickCache } from '../modules/career/JobTrees.js';
import { snapshot, review } from './YearReview.js';
import { quietChoice, safeChoice, stakes } from './Routine.js';
import { createInitialState, addLog, adjustStat, currentYear, compactLog, START_YEAR, canAfford, familyCovers, dependant, setNameCountry, skipSaves } from './State.js';
import { Random } from './Random.js';
import { fitsEra } from '../modules/world/Eras.js';
import { stampPrompt, isStale, pruneStalePrompts } from './PromptScope.js';

export class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(event, fn) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(fn);
    return () => this.listeners.get(event)?.delete(fn);
  }

  emit(event, payload) {
    for (const fn of this.listeners.get(event) ?? []) fn(payload);
  }
}

/** A registered crime for this option ('?name': only when the option is flagged as dangerous). */
const registeredCrime = (name, o) => (!name ? undefined : name.startsWith('?') ? (o.tone === 'danger' ? name.slice(1) : undefined) : name);

/** An illegal option (`illegal: true` or the crime's name) is shown as one, unmistakably. */
function markIllegal(o) {
  if (!o?.illegal) return o;
  const what = typeof o.illegal === 'string' ? o.illegal : 'a crime';
  const hint = o.hint && !/illegal|crime|fraud|felony/i.test(o.hint) ? ` · ${o.hint}` : '';
  return { ...o, illegal: true, tone: 'danger', hint: `⚖️ Illegal — ${what}${hint}` };
}

/** Prompt families that are everyday life rather than a system's machinery: an era check may skip them. */
/** How long the browser waits after a change before writing the life (a burst of taps saves once). */
const SAVE_COALESCE_MS = 1500;

const ERA_CHECKED = new Set(['rivals', 'rural', 'shocks', 'civic', 'neighbourhood', 'bonds', 'friends', 'friendGroups', 'lifeEvents', 'crime', 'hobbies', 'pets', 'routine',
  'relationships', 'people', 'parenting', 'aspirations', 'community', 'volunteering', 'travel', 'laterLife', 'retirementLife', 'familyFeuds', 'news', 'fame', 'celebrity',
  'region', 'time', 'office', 'shiftWork', 'desk', 'jobMarket', 'secondCareer', 'elderCare', 'childEducation', 'campus', 'familyAbroad', 'expatLife', 'immigrantFamily', 'showbiz']);

export class Engine {
  constructor({ store, rng = new Random(), modules = [] }) {
    this.store = store;
    this.rng = rng;
    this.bus = new EventBus();
    this.modules = [];
    this.actions = new Map();
    this.resolvers = new Map();
    /** Snapshots taken before each age-up (debug "undo last year"). In memory only. */
    this.undoStack = [];
    this.undoDepth = 5;
    /** false: take no snapshots (the browser sets this from the debug-undo setting). */
    this.keepUndo = true;
    /** Optional (prompt) => optionId | null, applied to prompts raised during an age-up. */
    this.autoResolver = null;
    /** Decisions per year before low-stakes ones are answered quietly (Infinity: ask every one). */
    this.promptBudget = Infinity;
    /** `${promptType}:${optionId}` → the crime that choice commits (modules register them; see legal/index.js). */
    this.illegalChoices = {};
    modules.forEach((m) => this.register(m));
    this.modules.sort((a, b) => (a.order ?? 50) - (b.order ?? 50));
    this.modules.forEach((m) => m.setup?.(this));
  }

  get state() {
    return this.store.state;
  }

  register(module) {
    if (!module?.id) throw new Error('Module needs an id');
    this.modules.push(module);
    for (const [name, fn] of Object.entries(module.actions ?? {})) this.actions.set(`${module.id}.${name}`, fn);
    for (const [name, fn] of Object.entries(module.resolvers ?? {})) this.resolvers.set(`${module.id}.${name}`, fn);
  }

  /* ---------------------------------------------------------------- */
  /* Lifecycle                                                         */
  /* ---------------------------------------------------------------- */

  /** Restore a saved life. Returns true when one was found. */
  boot() {
    const saved = this.store.load();
    if (!saved) return false;
    this.hydrate(saved, this.store.migratedFrom);
    this.bus.emit('change', saved);
    return true;
  }

  /** Bring a loaded (possibly migrated) state up to date with every module. */
  hydrate(state, migratedFrom = null) {
    this.undoStack = [];
    setNameCountry(state.character.countryId);
    this.modules.forEach((m) => m.init?.(state, this.rng));
    // Decisions whose type no longer exists can't be answered — drop them.
    state.prompts = state.prompts.filter((p) => this.resolvers.has(p.type) && p.options?.some((o) => !o.disabled));
    if (migratedFrom != null) {
      this.bus.emit('save:migrated', { ctx: this.context(), from: migratedFrom });
      addLog(state, `This life was upgraded from save version ${migratedFrom}.`, '🔧', 'muted');
      this.store.save();
    }
  }

  /* ---- save slots ---- */
  switchSlot(id) {
    if (this.saveTimer) this.flushSave();
    const state = this.store.useSlot(id);
    if (state) this.hydrate(state, this.store.migratedFrom);
    this.undoStack = [];
    this.bus.emit('change', state);
    return state;
  }

  newSlot() {
    if (this.saveTimer) this.flushSave();
    return this.switchSlot(this.store.newSlotId());
  }

  deleteSlot(id) {
    if (this.saveTimer) this.flushSave();
    this.store.deleteSlot(id);
    return this.switchSlot(this.store.activeSlot);
  }

  exportLife() {
    return this.state ? this.store.exportLife(this.state) : null;
  }

  /** Import a life file (into the current slot when empty, else a new one). Throws with a readable message on bad input. */
  importLife(text) {
    const { state, from } = this.store.parseImport(text);
    // Fill the current slot if it's empty; otherwise open a new one.
    if (this.state) this.store.useSlot(this.store.newSlotId());
    this.store.state = state;
    this.hydrate(state, from < state.version ? from : null);
    this.commit();
    return state;
  }

  /* ---- debug undo ---- */
  canUndo() {
    return this.undoStack.length > 0;
  }

  undoYear() {
    const snapshot = this.undoStack.pop();
    if (!snapshot) return false;
    const state = JSON.parse(snapshot);
    this.store.state = state;
    setNameCountry(state.character.countryId);
    this.modules.forEach((m) => m.init?.(state, this.rng));
    this.commit();
    return true;
  }

  newLife(options = {}) {
    if (this.saveTimer) this.flushSave();
    const state = createInitialState(this.rng, options);
    // 'historical': the economy follows history's dates instead of running itself (industry/IndustryEngine.js).
    if (options.economy) state.industry = { mode: options.economy };
    this.undoStack = [];
    this.store.state = state;
    this.modules.forEach((m) => m.init?.(state, this.rng));
    this.commit();
    return state;
  }

  abandonLife() {
    this.store.clear();
    this.bus.emit('change', null);
  }

  canAgeUp() {
    const s = this.state;
    return Boolean(s && s.character.alive && s.prompts.length === 0);
  }

  /**
   * Run one module's part of the year. In the browser a module that throws is skipped for the year
   * (and reported in the console) rather than stopping the life from ageing; under Node (tests,
   * tools) the error stands, so it gets fixed.
   */
  safely(m, phase, ctx) {
    if (typeof window === 'undefined') return m[phase](ctx);
    try { return m[phase](ctx); } catch (e) {
      console.error(`${m.id}.${phase} failed this year:`, e);
      (this.moduleErrors ??= []).push({ module: m.id, phase, message: String(e?.message ?? e) });
      return undefined;
    }
  }

  ageUp() {
    if (!this.canAgeUp()) return false;
    const state = this.state;
    // Test runs that never reload a life (LIFE_SKIP_SAVES) skip the undo snapshot too: it is a whole save.
    // So does a player who hasn't turned on the debug undo (keepUndo false): a long life's snapshot is big.
    if (!skipSaves() && this.keepUndo !== false) {
      this.undoStack.push(JSON.stringify(state));
      if (this.undoStack.length > this.undoDepth) this.undoStack.shift();
    }
    const ctx = this.context();
    const before = snapshot(state);

    state.character.age += 1;
    state.yearly = {};
    state.log.push({ age: state.character.age, year: currentYear(state), entries: [] });

    tickCache(true);
    try {
      // A module may hold others still for a life that can't live them (an enslaved life: Bondage.js).
      const runs = (m, phase) => !this.runFilters?.length || this.runFilters.every((f) => f(state, m, phase));
      for (const m of this.modules) {
        if (!state.character.alive) break;
        if (m.onAgeUp && runs(m, 'ageUp')) this.safely(m, 'onAgeUp', ctx);
      }
      for (const m of this.modules) {
        if (!state.character.alive) break;
        if (m.onYearEnd && runs(m, 'yearEnd')) this.safely(m, 'onYearEnd', ctx);
      }
    } finally { tickCache(false); }

    pruneStalePrompts(state);
    this.autoResolve();
    this.trimPrompts();
    if (currentYearEntries(state).length === 0) addLog(state, 'A quiet year passed.', '🍃', 'muted');
    state.lastYear = review(before, state);
    compactLog(state);
    this.commit();
    this.bus.emit('ageUp', state);
    return true;
  }

  /* ---------------------------------------------------------------- */
  /* Player input                                                      */
  /* ---------------------------------------------------------------- */

  dispatch(actionId, arg) {
    const state = this.state;
    if (!state?.character.alive) return false;
    const fn = this.actions.get(actionId);
    if (!fn) throw new Error(`Unknown action: ${actionId}`);
    if (state.prompts.length) {
      this.toast('Make your decision first.', 'warn');
      return false;
    }
    for (const m of this.modules) {
      const blocked = m.guard?.(state, actionId);
      if (blocked) {
        this.toast(blocked, 'warn');
        return false;
      }
    }
    fn(this.context(), arg);
    pruneStalePrompts(state);
    this.commit();
    return true;
  }

  resolvePrompt(promptId, optionId) {
    const state = this.state;
    const index = state.prompts.findIndex((p) => p.id === promptId);
    if (index === -1) return false;
    const prompt = state.prompts[index];
    const option = prompt.options.find((o) => o.id === optionId);
    if (!option || option.disabled) return false;
    const resolver = this.resolvers.get(prompt.type);
    if (!resolver) throw new Error(`No resolver for prompt type ${prompt.type}`);

    state.prompts.splice(index, 1);
    // The job, service or office this was about is gone: the decision no longer applies.
    if (isStale(state, prompt)) {
      this.toast('That decision no longer applies.', 'info');
      pruneStalePrompts(state);
      this.commit();
      return false;
    }
    resolver(this.context(), prompt.data ?? {}, optionId, prompt);
    pruneStalePrompts(state);
    this.commit();
    return true;
  }

  /** Answer routine decisions automatically when the player opted in (see core/Routine.js). */
  autoResolve() {
    if (!this.autoResolver) return;
    const state = this.state;
    for (let guard = 0; guard < 20 && state.prompts.length && state.character.alive; guard++) {
      pruneStalePrompts(state);
      const prompt = state.prompts.find((p) => this.autoResolver(p));
      if (!prompt) return;
      const optionId = this.autoResolver(prompt);
      const option = prompt.options.find((o) => o.id === optionId && !o.disabled);
      if (!option) return;
      state.prompts.splice(state.prompts.indexOf(prompt), 1);
      this.resolvers.get(prompt.type)(this.context(), prompt.data ?? {}, optionId, prompt);
      addLog(state, `Auto-decided "${prompt.title}": ${option.label.replace(/^\S+\s/, '')}`, '🤖', 'muted');
    }
  }

  /**
   * Over the player's decisions-per-year limit (promptBudget), answer low-stakes moments
   * quietly with their safe default, newest first, and note each in the life story. Still over:
   * keep the weightiest (core/Routine.js stakes); an everyday one with a safe answer is answered
   * quietly, and anything that matters waits for next year (state.promptsLater) rather than
   * being decided for you.
   */
  trimPrompts() {
    const state = this.state;
    // Last year's waiting decisions come first this year.
    if (state.promptsLater?.length) {
      // (Not if the same kind of decision came up again anyway: modules that ask once look for their own prompt.)
      const later = state.promptsLater.filter((p) => !isStale(state, p) && !state.prompts.some((q) => q.type === p.type));
      state.promptsLater = [];
      state.prompts.unshift(...later);
    }
    if (!(this.promptBudget < Infinity)) return;
    const answer = (prompt, optionId) => {
      const option = prompt.options.find((o) => o.id === optionId);
      state.prompts.splice(state.prompts.indexOf(prompt), 1);
      this.resolvers.get(prompt.type)(this.context(), prompt.data ?? {}, optionId, prompt);
      addLog(state, `A busy year: "${prompt.title}" — ${option.label.replace(/^\S+\s/, '').toLowerCase()}.`, '🫥', 'muted');
    };
    for (let guard = 0; guard < 20 && state.prompts.length > this.promptBudget && state.character.alive; guard++) {
      pruneStalePrompts(state);
      const prompt = [...state.prompts].reverse().find((p) => quietChoice(p));
      if (!prompt) break;
      answer(prompt, quietChoice(prompt));
    }
    for (let guard = 0; guard < 40 && state.prompts.length > this.promptBudget && state.character.alive; guard++) {
      pruneStalePrompts(state);
      if (state.prompts.length <= this.promptBudget) break;
      // The least weighty, newest first; a decision already put off once counts for more.
      const weight = (p) => stakes(p) + (p.deferred ? 0.5 * p.deferred : 0);
      const prompt = state.prompts.map((p, i) => ({ p, i })).sort((a, b) => weight(a.p) - weight(b.p) || b.i - a.i)[0].p;
      const id = safeChoice(prompt);
      if (id) answer(prompt, id);
      else {
        state.prompts.splice(state.prompts.indexOf(prompt), 1);
        prompt.deferred = (prompt.deferred ?? 0) + 1;
        (state.promptsLater ??= []).push(prompt);
      }
    }
  }

  /* ---------------------------------------------------------------- */
  /* Module context                                                    */
  /* ---------------------------------------------------------------- */

  /** The API surface handed to module hooks, actions and resolvers. */
  context() {
    const engine = this;
    const state = this.state;
    return {
      state,
      rng: this.rng,
      bus: this.bus,
      log: (text, icon, kind) => addLog(state, text, icon, kind),
      toast: (text, kind) => engine.toast(text, kind),
      stat: (key, delta) => adjustStat(state, key, delta),
      emit(event, payload = {}) {
        engine.bus.emit(event, { ...payload, ctx: this });
      },
      prompt(spec) {
        // In a past year, an everyday moment that needs something not yet invented doesn't happen
        // (world/Eras.js). Moments that drive a system (court, service, history) always do.
        if (state.era && ERA_CHECKED.has(String(spec.type).split('.')[0]) && !fitsEra(state, `${spec.title ?? ''} ${typeof spec.text === 'string' ? spec.text : ''} ${spec.options.map((o) => `${o.label} ${o.hint ?? ''}`).join(' ')}`)) return null;
        // A question a life can't be asked (a free life's choices, for someone enslaved: Bondage.js).
        if (engine.promptFilters?.length && !engine.promptFilters.every((f) => f(state, spec))) return null;
        state.flags.promptSeq = (state.flags.promptSeq ?? 0) + 1;
        const prompt = {
          id: `p${state.flags.promptSeq}`,
          icon: '❓',
          ...spec,
          // Undefined fields don't survive a save, so never store them.
          // Choices that break the law say so plainly (and ask for confirmation in the UI).
          options: spec.options.map((o) => Object.fromEntries(Object.entries(markIllegal(o.illegal ? o : { ...o, illegal: registeredCrime(engine.illegalChoices[`${spec.type}:${o.id}`], o) })).filter(([, v]) => v !== undefined))),
        };
        // A question with no answer you can give would freeze the life: in the browser, drop it (and say so in
        // the console); in tests, fail loudly so it gets fixed.
        if (!prompt.options.some((o) => !o.disabled)) {
          if (typeof window === 'undefined') throw new Error(`Prompt ${spec.type} has no selectable option`);
          console.error(`Prompt ${spec.type} has no selectable option; dropped`);
          state.flags.promptSeq -= 1;
          return null;
        }
        stampPrompt(state, prompt);
        state.prompts.push(prompt);
        return prompt;
      },
      /**
       * Taxable income. Cash arrives now; tax is settled at year end.
       * `wage` marks earned income (Social Security); `ssCovered: false`
       * marks jobs outside Social Security (e.g. many police/fire plans).
       * `ltcg` marks long-term capital gains / qualified dividends, taxed at
       * the preferential rate.
       */
      /**
       * Income for the year. `retained`: taxable to you but kept in your
       * business (pass-through profit left in an LLC or S-corp) — no cash.
       */
      earn(amount, source, { wage = false, ssCovered = true, ltcg = false, retained = false, informal = false, selfEmployed = false } = {}) {
        const value = Math.round(amount);
        if (value <= 0) return 0;
        if (!retained) {
          state.finances.cash += value;
          state.finances.lifetimeEarnings += value;
        }
        const entry = ltcg ? { source, amount: value, wage: false, ssCovered, ltcg: true } : { source, amount: value, wage, ssCovered };
        if (retained) entry.retained = true;
        // Self-employed income pays the self-employed contribution, not employee payroll contributions.
        if (selfEmployed) entry.selfEmployed = true;
        // Informal (cash, off-the-books) pay: no tax withheld, no contributions, no pension credit.
        if (informal) Object.assign(entry, { informal: true, ssCovered: false });
        state.finances.ledger.income.push(entry);
        return value;
      },
      /** Pre-tax deduction (retirement contributions) reducing taxable income. */
      deduct(amount, reason, { nonCash = false } = {}) {
        // nonCash: depreciation, carried losses — lowers taxable income without money leaving your pocket.
        state.finances.ledger.deductions.push({ reason, amount: Math.round(amount), ...(nonCash ? { nonCash: true } : {}) });
      },
      /**
       * Deduct cash. Returns false (and spends nothing) when unaffordable:
       *   allowDebt  bills and obligations — always paid, even deep into debt
       *   credit     purchases you choose — may go on cards up to your credit limit
       */
      spend(amount, reason, { allowDebt = false, credit = false } = {}) {
        const value = Math.round(amount);
        // A cost that isn't yours to pay (an enslaved person's doctor: Bondage.js).
        if (value > 0 && engine.spendFilters?.some((f) => f(state, value, reason))) return true;
        // A minor's bills: their own savings first, then the family pays the rest.
        if (dependant(state) && value > 0) {
          const own = Math.max(0, Math.min(state.finances.cash, value));
          const shortfall = value - own;
          if (shortfall > 0 && (allowDebt || familyCovers(state, shortfall))) {
            const parents = (state.people?.list ?? []).some((p) => p.alive !== false && (['mother', 'father', 'guardian'].includes(p.relation) || p.guardian)) || state.royal;
            if (parents) {
              state.finances.cash -= own;
              state.finances.ledger.expenses.push({ reason: `${reason} (paid by your family)`, amount: own, family: shortfall });
              return true;
            }
          }
        }
        if (credit && !allowDebt && !canAfford(state, value)) return false;
        if (!allowDebt && !credit && state.finances.cash < value) return false;
        state.finances.cash -= value;
        state.finances.ledger.expenses.push({ reason, amount: value });
        return true;
      },
      /** A sum written in today's dollars, priced as wages are for the era and the country (economy/EraEconomy.js). */
      today(n) {
        return Math.round(n * (engine.moneyScale ? engine.moneyScale(state) : 1));
      },
      die(cause) {
        if (!state.character.alive) return;
        state.character.alive = false;
        state.character.causeOfDeath = cause;
        state.prompts = [];
        addLog(state, `${state.character.firstName} died at age ${state.character.age}. Cause: ${cause}.`, '🪦', 'death');
        engine.bus.emit('death', state);
        // Estates settle with full module context (people/Legacy).
        engine.bus.emit('life:ended', { ctx: engine.context() });
      },
    };
  }

  toast(text, kind = 'info') {
    this.bus.emit('toast', { text, kind });
  }

  commit() {
    // Counts committed changes: a redraw with the same count is only the screen changing (ui/Renderer.js).
    this.revision = (this.revision ?? 0) + 1;
    // Modules tidy what they own before it is saved (e.g. org posts held by people who have left).
    if (this.state) this.bus.emit('beforeCommit', this.state);
    // In the browser, saves are coalesced: a burst of clicks (age up, age up, age up) writes the
    // life once, a moment later, instead of serializing it after every click. index.js flushes
    // on pagehide. Elsewhere (tests, tools) the save is immediate.
    if (this.deferSaves) {
      // A moment after the burst, in an idle moment, not on the heels of a tap: a save of a long life takes a while,
      // and a quick run of decisions and age-ups writes it once rather than after each.
      if (!this.saveTimer) {
        const timer = { wait: null, idle: null };
        timer.wait = setTimeout(() => {
          timer.wait = null;
          if (globalThis.requestIdleCallback) timer.idle = requestIdleCallback(() => this.flushSave(), { timeout: 2000 });
          else this.flushSave();
        }, SAVE_COALESCE_MS);
        this.saveTimer = timer;
      }
    } else this.flushSave();
    this.bus.emit('change', this.state);
  }

  /** Write the life now (and cancel a pending coalesced save). */
  flushSave() {
    if (this.saveTimer) {
      if (this.saveTimer.wait != null) clearTimeout(this.saveTimer.wait);
      if (this.saveTimer.idle != null) cancelIdleCallback(this.saveTimer.idle);
      this.saveTimer = null;
    }
    // A refused save (storage full) mustn't fail silently: warn once, until a save works again.
    const saved = this.store.save() !== false;
    if (!saved && !this.saveWarned) this.toast('Your browser\'s storage is full, so this life isn\'t being saved. Export it (Menu → Saved Lives → Export this life) or delete an old save.', 'bad');
    this.saveWarned = !saved;
  }
}

function currentYearEntries(state) {
  return state.log[state.log.length - 1].entries;
}

export { START_YEAR };
