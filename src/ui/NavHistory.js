/**
 * The phone's back gesture (Android back, iOS swipe, the browser's back button) steps back through
 * the app's own screens instead of leaving it.
 *
 * Where you are is a small snapshot of the renderer: the screen (tab), an open dock menu, a section
 * open on its own screen (ui.sub), a person opened, a panel or sheet, an expanded prompt card, and
 * whether a decision is waiting. Each render compares the snapshot with the history entry it is on:
 *   - a new place pushes an entry;
 *   - a place already lower down the stack (the in-app back or ✕ buttons, age up) steps history
 *     back to it, so entries don't pile up;
 *   - a popstate (the back gesture) restores the entry's snapshot and renders once.
 * A waiting decision can't be dismissed: back with one open re-pushes it, so you stay in the app.
 * No render is ever triggered by a render, and <details> are left alone (folds keep their keys).
 */

export const HOME = Object.freeze({ tab: 'life', menu: null, sub: null, person: null, panel: null, more: null, prompt: false });
const keyOf = (s) => (s ? `${s.tab}|${s.menu ?? ''}|${s.sub ?? ''}|${s.person ?? ''}|${s.panel ?? ''}|${s.more ?? ''}|${s.prompt ? 1 : 0}` : '');

/** Where the renderer is now. */
export function navSnapshot(r) {
  const ui = r.ui ?? {};
  const prompt = Boolean(r.engine?.state?.character?.alive && r.engine.state.prompts?.length);
  return { tab: r.tab ?? 'life', menu: ui.menu ?? null, sub: ui.sub || null, person: ui.person || null, panel: r.panel ?? null, more: prompt ? ui.promptMore ?? null : null, prompt };
}

/** Put the renderer back where a snapshot says (the decision flag is the engine's, not ours). */
function apply(r, s) {
  r.tab = s.tab;
  r.panel = s.panel;
  r.ui.menu = s.menu;
  r.ui.sub = s.sub;
  r.ui.person = s.person ?? undefined;
  r.ui.promptMore = s.more;
}

/**
 * Wire the renderer to the window's history. Returns the controller ({ sync, depth }), or null
 * where there is no history API (tests, headless builds).
 */
export function installNavHistory(renderer, win = globalThis.window) {
  const h = win?.history;
  if (!renderer || !h?.pushState || !win.addEventListener) return null;
  const stack = [HOME];
  let idx = 0;
  let applying = false;
  let waiting = null;
  const stopWaiting = () => { clearTimeout(waiting); waiting = null; };
  h.replaceState({ lifeNav: HOME, idx: 0 }, '');

  const sync = () => {
    if (applying || waiting) return;
    const now = navSnapshot(renderer);
    const k = keyOf(now);
    if (k === keyOf(stack[idx])) return;
    // Back to somewhere lower down (the in-app back button, ✕, age up): step history back to it.
    const below = stack.slice(0, idx).map(keyOf).lastIndexOf(k);
    if (below >= 0) {
      const steps = below - idx;
      idx = below;
      stack.length = idx + 1;
      // The popstate this causes is ours: ignore it (and give up waiting if it never comes).
      waiting = setTimeout(stopWaiting, 600);
      h.go(steps);
      return;
    }
    idx += 1;
    stack.length = idx;
    stack.push(now);
    h.pushState({ lifeNav: now, idx }, '');
  };

  win.addEventListener('popstate', (e) => {
    const st = e.state;
    if (waiting) {
      stopWaiting();
      if (st?.idx === idx) return;
    }
    const target = st?.lifeNav ?? HOME;
    idx = Number.isInteger(st?.idx) ? st.idx : 0;
    stack.length = idx;
    stack[idx] = target;
    applying = true;
    try {
      apply(renderer, target);
      renderer.render(renderer.engine?.state);
    } finally {
      applying = false;
    }
    // A decision still waiting (or a screen we couldn't leave): put it back on top.
    sync();
  });

  // A life restored onto a screen other than home: back from it goes home, not out of the app.
  sync();
  return { sync, depth: () => idx };
}
