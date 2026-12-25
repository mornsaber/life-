/**
 * Menu-list screens (the BitLife pattern): a busy tab shows a list of rows (icon, bold title, a
 * one-line live subtitle, a chevron) under small group headers. Tapping a row opens that section as
 * its own screen with a title bar and a back button; back returns to the list.
 *
 * Where you are lives in the renderer's UI state as `ui.sub`, a path "tab:row" or "tab:row/child"
 * (the `ui.sub` action sets it; the renderer clears it when you change tab). A row's section is the
 * card or fold its `html()` returns: on its own screen that fold renders open and headerless
 * (Components withOpenFold), so no <details> tag is ever rewritten.
 *
 * Without a live renderer (tests, headless builds: no folds known) every section is built in
 * place of the list, so the whole tab's content can still be checked in one string.
 */
import { esc, foldsLive, withOpenFold, withAllFolds } from '../Components.js';

/** The open path on this tab: ['row', 'child'] or []. */
export function subPath(ui, tab) {
  const s = String(ui?.sub ?? '');
  return s.startsWith(`${tab}:`) ? s.slice(tab.length + 1).split('/').filter(Boolean) : [];
}

/** The `ui.sub` argument that opens a path on a tab ('' closes it). */
export const subArg = (tab, ...path) => (path.filter(Boolean).length ? `${tab}:${path.filter(Boolean).join('/')}` : '');

const plain = (html) => String(html ?? '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const unescape = (t) => t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const clip = (t, n = 64) => (t.length > n ? `${t.slice(0, n - 1).replace(/[\s,;:·—-]+$/, '')}…` : t);

/** What a section calls itself, read from the card or fold it renders (its key, title, icon, summary). */
export function sectionInfo(html) {
  const key = /data-key="([^"]+)"/.exec(html)?.[1] ?? null;
  const card = /<summary class="card-head"><h3>(?:<span class="card-icon"[^>]*>(.*?)<\/span>)?(.*?)<\/h3>(?:<span class="card-sum">(.*?)<\/span>)?/s.exec(html);
  if (card) return { key, icon: card[1] ?? '', title: unescape(plain(card[2])), sum: unescape(plain(card[3] ?? '')) };
  const fold = /<summary>(.*?)(?: <span class="count">(.*?)<\/span>)?<\/summary>/s.exec(html);
  if (fold) {
    const text = unescape(plain(fold[1]));
    const m = /^(\p{Extended_Pictographic}[\u{FE0F}\u{200D}\p{Extended_Pictographic}]*)\s*(.*)$/u.exec(text);
    return { key, icon: m?.[1] ?? '', title: m?.[2] ?? text, sum: fold[2] ? unescape(plain(fold[2])) : '' };
  }
  return { key, icon: '', title: '', sum: '' };
}

/** A first line of the section's own text, as a fallback subtitle. */
function firstLine(html) {
  const body = /<div class="(?:card|disclosure)-body">(.*)$/s.exec(html)?.[1] ?? html;
  const p = /<(p|li|dd)[^>]*>(.*?)<\/\1>/s.exec(body);
  return clip(unescape(plain(p?.[2] ?? '')) || unescape(plain(body.replace(/<(h4|button|select)[^>]*>.*?<\/\1>/gs, ' '))) || clip(unescape([...body.matchAll(/<button[^>]*>(.*?)<\/button>/gs)].map((m) => plain(m[1].replace(/<span aria-hidden="true">.*?<\/span>/gs, ''))).filter(Boolean).join(' · '))));
}

/** One row: a button that opens its section. */
export function menuRow({ icon = '', title, sub = '', arg, tone = '' }) {
  return `<li><button class="menu-row${tone ? ` ${tone}` : ''}" data-action="ui.sub" data-arg="${esc(arg)}"><span class="menu-icon" aria-hidden="true">${icon || '•'}</span><span class="menu-text"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="menu-chev" aria-hidden="true">›</span></button></li>`;
}

/** The title bar of a section's own screen. */
export function subHead({ icon = '', title, back, backLabel = 'Back' }) {
  return `<div class="sub-head"><button class="btn ghost small" data-action="ui.sub" data-arg="${esc(back)}" aria-label="Back to ${esc(backLabel)}">‹ ${esc(backLabel)}</button><h3>${icon ? `<span aria-hidden="true">${icon}</span> ` : ''}${esc(title)}</h3></div>`;
}

/**
 * A tab drawn as a menu list.
 *   top      — html always shown above the list (the essentials)
 *   after    — html shown below the list (long, less-used cards that would push the rows down)
 *   groups   — [{ head, rows: [{ id, html: () => string, when?: () => bool, hide?: bool, icon?, title?, sub?: string | (html, info) => string, child?: (id) => { icon, title, html } | null }] }]
 *   (`hide`: the row opens by its path but isn't listed, because `top` already shows its section)
 * Rows whose html is empty don't appear; a row with `when` appears when it says so (its html is built only once opened). Returns the list, or the open section's screen.
 */
export function menuScreen(state, ui, { tab, top = '', after = '', groups, label = 'Back' }) {
  const [openId, childId] = subPath(ui, tab);
  const live = foldsLive();
  // Rows are read with every fold built (for their summary lines); a row with its own `when` test
  // (an expensive section, like the job board) is only built when it's opened.
  const built = withAllFolds(() => groups.map((g) => ({ head: g.head, rows: g.rows.map((r) => {
    if (r.when && !r.when()) return null;
    const html = r.when && live ? '' : r.html() ?? '';
    if (!r.when && !html.trim()) return null;
    const info = sectionInfo(html);
    const sub = typeof r.sub === 'function' ? r.sub(html, info) : r.sub;
    return { ...r, id: r.id ?? info.key, built: html, info, icon: r.icon ?? info.icon, title: r.title ?? (info.title || r.id), sub: sub ?? (info.sum || firstLine(html)) };
  }).filter(Boolean) })).filter((g) => g.rows.length));
  const row = openId ? built.flatMap((g) => g.rows).find((r) => r.id === openId) : null;
  if (row) {
    const child = childId && row.child ? row.child(childId) : null;
    if (child) {
      return `${subHead({ icon: child.icon, title: child.title, back: subArg(tab, row.id), backLabel: row.title })}<div class="sub-body">${child.html}</div>`;
    }
    const key = row.info.key ?? sectionInfo(row.html()).key;
    const html = key ? withOpenFold(key, row.html) : row.html();
    return `${subHead({ icon: row.icon, title: row.title, back: '', backLabel: label })}<div class="sub-body">${html}</div>`;
  }
  const multi = built.length > 1;
  const list = built.map((g) => ({ ...g, rows: g.rows.filter((r) => !r.hide) })).filter((g) => g.rows.length).map((g) => `${multi && g.head ? `<li class="menu-head">${esc(g.head)}</li>` : ''}${g.rows.map((r) => menuRow({ icon: r.icon, title: r.title, sub: r.sub, arg: subArg(tab, r.id) })).join('')}`).join('');
  if (!live) return `${top}${after}<div class="menu-all">${built.flatMap((g) => g.rows).map((r) => r.built).join('')}</div>`;
  return `${top}${list ? `<ul class="menu-list section-list">${list}</ul>` : ''}${after}`;
}
