/**
 * The shape of an everyday-texture line and a news line (texture/*.js; Lived.js fires them).
 *
 *   T(topic, id, [from, to], text, opts)   topic: work | market | home | street | faith | school | news | season
 *     opts: age [min, max] (default 4–99), who 'male' | 'female', muslim, notMuslim,
 *           cls 'low' | 'upper' | 'notLow' (state.people.wealth), rev (Iran after 1979),
 *           shah (Iran before 1979), rep (the Turkish Republic), text may be (state, year) => string
 *   N(id, year, text, opts)   a headline of that year (or the next), for anyone 8 or older.
 */
export const T = (topic, id, y, text, opts = {}) => ({ topic, id, y, text, ...opts });
export const N = (id, year, text, opts = {}) => ({ topic: 'news', id, y: [year, year + 1], year, text, news: true, age: [8, 99], ...opts });
