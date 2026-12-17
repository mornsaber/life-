/**
 * The registry of fame sources, kept apart from Fame.js so modules Fame.js reaches
 * (FameAfter through the military and family chain) can register without an import cycle.
 * Each source is fn(state, add(id, label, value, infamy)).
 */
export const FAME_SOURCES = [];
export const registerFameSource = (fn) => FAME_SOURCES.push(fn);
