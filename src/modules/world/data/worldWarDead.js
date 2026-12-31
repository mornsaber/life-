/**
 * The world wars' military dead, country by country (killed, died of wounds and of disease in
 * service; civilians not counted). The figures most commonly cited in the standard tables (the
 * Commonwealth War Graves Commission for the Empire and Commonwealth, the US Department of Defense,
 * Krivosheev for the Soviet Union, Overmans for Germany); estimates vary, often widely, and the
 * game rounds them.
 *
 * Approximations:
 *  - Austria-Hungary's 1.1-1.2 million dead of the Great War are split between the Austrian half
 *    (AT, about 600,000) and Hungary (HU, about 530,000); the split is an estimate.
 *  - Germany's Second World War dead (Overmans, about 5.3 million) include some 260,000 Austrians,
 *    counted here under AT; DE carries the rest.
 *  - Finland's figure is the Continuation War's (1941-44), the war the game has it fight here; the
 *    Winter War (1939-40) is its own entry in the record.
 *  - Small or nearly bloodless belligerents (the Latin American states that declared war, Türkiye,
 *    Egypt, Iraq, Iran in 1943-45) are given token figures: their dead were in the tens or none.
 *  - A country under a ruler with no figure of its own (a colony, a Soviet republic) is given a
 *    share of its ruler's dead by population: see worldWarToll.
 */
export const WORLD_WAR_DEAD = {
  ww1: {
    GB: 886_000, FR: 1_398_000, DE: 2_037_000, RU: 1_800_000, AT: 600_000, HU: 530_000, IT: 651_000,
    US: 116_700, TR: 771_800, BG: 87_500, RO: 250_000, RS: 300_000, BE: 58_600, PT: 7_200, GR: 26_000,
    ME: 3_000, JP: 415, CN: 2_000, TH: 19, BR: 100, CU: 0, PA: 0, GT: 0, NI: 0, CR: 0, HT: 0, HN: 0,
    CA: 64_900, AU: 62_000, NZ: 18_000, ZA: 9_700, IN: 74_000,
  },
  ww2: {
    GB: 383_700, US: 405_400, FR: 210_000, DE: 5_050_000, AT: 260_000, IT: 320_000, RU: 8_700_000,
    JP: 2_100_000, CN: 3_200_000, PL: 240_000, CA: 45_400, AU: 39_700, NZ: 11_900, ZA: 11_900,
    IN: 87_000, NL: 17_000, BE: 12_100, NO: 3_000, DK: 2_100, LU: 2_000, GR: 35_000, RS: 446_000,
    HU: 300_000, RO: 300_000, FI: 64_000, BG: 22_000, TH: 5_600, BR: 1_000, MX: 100, PH: 57_000,
    KR: 22_000, TW: 30_000, IQ: 0, IR: 0, CO: 0, BO: 0, TR: 0, EG: 0, AR: 0,
  },
};

/**
 * How much of its ruler's toll a territory without a figure of its own carries, per head: the
 * Russian Empire and the Soviet Union and the Habsburg lands conscripted their peoples like the
 * core; an overseas empire raised far fewer (India lost 0.02% of its people in each war, Britain
 * about 1.9% and 0.8%: a fortieth as many per head). Approximation.
 */
const SHARE = { RU: 0.45, AT: 0.45, TR: 0.2 };
export const COLONY_SHARE = 0.03;

/** A country's military dead in a world war: its own figure, or its share of its ruler's. */
export function worldWarToll(id, cc, ruler, popOf) {
  const table = WORLD_WAR_DEAD[id] ?? {};
  if (table[cc] != null) return table[cc];
  const of = ruler && table[ruler];
  if (!of) return 0;
  const p = popOf(cc);
  const pr = popOf(ruler);
  if (!p || !pr) return 0;
  return Math.round(Math.min(of, of * (p / pr) * (SHARE[ruler] ?? COLONY_SHARE)) / 10) * 10;
}

/**
 * What a world war was called, where and when: the Great War until the second one came (in the
 * United States "the World War" until 1941, then World War I); the Second World War (World War II
 * in American usage; the Great Patriotic War in the Soviet Union, which fought it from June 1941).
 */
export function worldWarName(id, cc, year) {
  if (id === 'ww1') {
    if (cc === 'US') return year >= 1941 ? 'World War I' : 'the World War';
    return year >= 1939 ? 'the First World War' : 'the Great War';
  }
  if (cc === 'US') return 'World War II';
  if (cc === 'RU') return 'the Great Patriotic War';
  return 'the Second World War';
}
/** Every name a world war has had, for renaming the record as usage changes. */
export const WORLD_WAR_NAMES = ['the Great War', 'the World War', 'the First World War', 'World War I', 'the Second World War', 'World War II', 'the Great Patriotic War'];
