/** Breaks an import cycle: Regions.js fills this in, laws (politics/StatuteBook.js) read it. */
export const stateIdHook = { of: () => null };
