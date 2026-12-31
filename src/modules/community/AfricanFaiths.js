/**
 * What an African child was raised in, by year and region, before today's census shares apply.
 *
 *   Before about 1900 most of the continent south of the Sahara kept its own religions: the
 *   ancestors, the shrines, the diviners, the High God. Islam was old in the Sahel, the Hausa
 *   north and the Swahili coast; the Ethiopian and Eritrean highlands were Orthodox Christian.
 *   Christianity spread with the missions, slowly until about 1900 and fast after; Pentecostal
 *   churches came last (community/FaithOfTheDay.js dates each tradition).
 *
 * Each profile gives [traditional, Muslim, Christian] percentages at 1850, 1900, 1930 and 1960;
 * between anchors the shares are interpolated, and from 1960 to 1990 they blend into the
 * country's modern mix (community/Religions.js RELIGION_MIX). From 1990 the modern mix alone.
 *
 * Approximation: these are rounded shares from colonial censuses and mission histories (the
 * 1911 South African census, the 1921 and 1931 Nigerian censuses, mission statistics), applied to
 * a whole region; every city stands for its region. Muslims are counted as Sunni (the Sufi
 * brotherhoods included). Only native-born Black African lives are re-drawn; settlers keep theirs.
 */
import { SSA } from '../world/africa/AfricaPeoples.js';

const T = (...rows) => rows;
/** Profiles: [T, M, C] at 1850, 1900, 1930, 1960. */
const PROFILES = {
  islamic: T([1, 99, 0], [1, 99, 0], [0, 99, 1], [0, 99, 1]),
  sahel: T([38, 60, 2], [25, 73, 2], [15, 82, 3], [8, 89, 3]),
  hausa: T([10, 90, 0], [6, 94, 0], [4, 95, 1], [2, 96, 2]),
  swahili: T([25, 75, 0], [20, 78, 2], [15, 80, 5], [10, 80, 10]),
  yoruba: T([78, 17, 5], [55, 30, 15], [30, 40, 30], [10, 45, 45]),
  middleBelt: T([85, 10, 5], [75, 15, 10], [50, 25, 25], [25, 35, 40]),
  igbo: T([99, 0, 1], [95, 0, 5], [70, 1, 29], [25, 2, 73]),
  keInterior: T([100, 0, 0], [97, 0, 3], [72, 2, 26], [35, 4, 61]),
  zaNative: T([88, 0, 12], [72, 0, 28], [48, 1, 51], [33, 1, 66]),
  basotho: T([85, 0, 15], [60, 0, 40], [35, 0, 65], [15, 0, 85]),
  buganda: T([97, 2, 1], [60, 5, 35], [35, 5, 60], [15, 6, 79]),
  ghSouth: T([95, 0, 5], [85, 1, 14], [62, 3, 35], [38, 7, 55]),
  ghNorth: T([60, 40, 0], [55, 44, 1], [50, 48, 2], [40, 55, 5]),
  etHighland: T([3, 8, 89], [3, 10, 87], [3, 12, 85], [2, 13, 85]),
  etSouth: T([60, 30, 10], [45, 38, 17], [30, 42, 28], [15, 45, 40]),
  eritrea: T([5, 45, 50], [4, 46, 50], [3, 47, 50], [2, 48, 50]),
  madagascar: T([97, 2, 1], [60, 2, 38], [45, 3, 52], [38, 5, 57]),
  creole: T([2, 0, 98], [2, 0, 98], [1, 0, 99], [1, 0, 99]),
  liberia: T([80, 10, 10], [75, 12, 13], [65, 15, 20], [45, 15, 40]),
  sierraLeone: T([70, 20, 10], [55, 32, 13], [40, 45, 15], [25, 55, 20]),
  burkina: T([85, 15, 0], [78, 20, 2], [65, 27, 8], [50, 30, 20]),
  chad: T([60, 40, 0], [50, 48, 2], [40, 52, 8], [30, 52, 18]),
  cameroon: T([85, 12, 3], [75, 15, 10], [55, 20, 25], [30, 22, 48]),
  guineaCoast: T([95, 4, 1], [88, 7, 5], [70, 15, 15], [50, 20, 30]),
  missions: T([97, 1, 2], [85, 2, 13], [60, 3, 37], [35, 4, 61]),
};
const BY_COUNTRY = {
  SO: 'islamic', DJ: 'islamic', SD: 'islamic', KM: 'islamic', MR: 'islamic',
  SN: 'sahel', ML: 'sahel', NE: 'sahel', GM: 'sahel', GN: 'sahel', GW: 'sahel',
  NG: 'yoruba', KE: 'keInterior', ZA: 'zaNative', LS: 'basotho', UG: 'buganda', GH: 'ghSouth', ET: 'etHighland', ER: 'eritrea',
  MG: 'madagascar', CV: 'creole', ST: 'creole', LR: 'liberia', SL: 'sierraLeone', BF: 'burkina', TD: 'chad', CM: 'cameroon',
  CI: 'guineaCoast', TG: 'guineaCoast', BJ: 'guineaCoast',
};
const BY_CITY = {
  kano: 'hausa', wudil: 'hausa', abuja: 'middleBelt', kwali: 'middleBelt', enugu: 'igbo', nsukka: 'igbo', portharcourt: 'igbo', bori: 'igbo',
  mombasa: 'swahili', zanzibar: 'swahili', daressalaam: 'swahili', tamale: 'ghNorth', adama: 'etSouth',
};
/** Modern shares for countries whose pack has none (rounded census and Pew figures; Approximation). */
export const MODERN_SSA = {
  TZ: { catholic: 30, lutheran: 13, evangelical: 10, pentecostal: 10, anglican: 3, sunni: 32, africanTraditional: 2 },
  UG: { catholic: 39, anglican: 32, pentecostal: 11, evangelical: 2, sunni: 14, africanTraditional: 1, none: 1 },
  ZW: { evangelical: 30, pentecostal: 30, mainline: 16, catholic: 7, anglican: 3, sunni: 1, africanTraditional: 3, none: 10 },
  BF: { sunni: 62, catholic: 20, evangelical: 6, africanTraditional: 10, none: 2 },
  ER: { orthodoxChristian: 50, sunni: 48, catholic: 2 },
  MG: { catholic: 30, mainline: 35, evangelical: 5, africanTraditional: 20, sunni: 7, none: 3 },
  LS: { catholic: 45, mainline: 25, evangelical: 10, pentecostal: 10, anglican: 5, africanTraditional: 3, none: 2 },
  CV: { catholic: 77, evangelical: 8, pentecostal: 5, none: 10 },
};
/** Old mission churches by ruler, where a modern mix gives no lead. */
const MISSION_SPLIT = { GB: { anglican: 40, mainline: 35, catholic: 25 }, DE: { lutheran: 50, catholic: 50 }, FR: { catholic: 85, mainline: 15 }, BE: { catholic: 90, mainline: 10 }, PT: { catholic: 95, mainline: 5 }, ES: { catholic: 100 }, IT: { catholic: 90, orthodoxChristian: 10 } };
const OLD_CHURCHES = ['catholic', 'anglican', 'mainline', 'lutheran', 'orthodoxChristian'];
const CHRISTIAN = ['catholic', 'anglican', 'mainline', 'lutheran', 'orthodoxChristian', 'evangelical', 'pentecostal', 'apostolic', 'baptist'];

const ANCHORS = [1850, 1900, 1930, 1960];
function sharesAt(profile, y) {
  const rows = PROFILES[profile];
  if (y <= ANCHORS[0]) return rows[0];
  for (let i = 1; i < ANCHORS.length; i++) {
    if (y <= ANCHORS[i]) { const t = (y - ANCHORS[i - 1]) / (ANCHORS[i] - ANCHORS[i - 1]); return rows[i].map((v, k) => rows[i - 1][k] + (v - rows[i - 1][k]) * t); }
  }
  return rows[3];
}

/** How the Christians of the mission era were split among the old churches here. */
function missionSplit(cc, modern, ruler) {
  if (cc === 'ET' || cc === 'ER') return { orthodoxChristian: 95, catholic: 5 };
  const old = Object.fromEntries(Object.entries(modern ?? {}).filter(([id]) => OLD_CHURCHES.includes(id)));
  // Approximation: today's evangelical and Pentecostal Christians stand, before 1960, for the Protestant missions.
  const newer = Object.entries(modern ?? {}).filter(([id]) => CHRISTIAN.includes(id) && !OLD_CHURCHES.includes(id)).reduce((a, [, w]) => a + w, 0);
  if (newer) old.mainline = (old.mainline ?? 0) + newer;
  return Object.keys(old).length ? old : MISSION_SPLIT[ruler] ?? MISSION_SPLIT.GB;
}

/**
 * The weights to raise a native-born child in here and now: { traditionId | 'none': weight }, or
 * null where the modern mix already applies (1990 on, or outside Sub-Saharan Africa).
 */
export function africanMix(cc, y, cityId, modern, ruler = null) {
  if (!SSA.includes(cc) || y >= 1990) return null;
  const profile = BY_CITY[cityId] ?? BY_COUNTRY[cc] ?? 'missions';
  const [t, m, c] = sharesAt(profile, Math.min(y, 1960));
  const split = missionSplit(cc, modern, ruler);
  const total = Object.values(split).reduce((a, b) => a + b, 0);
  const old = { africanTraditional: t, sunni: m };
  for (const [id, w] of Object.entries(split)) old[id] = (old[id] ?? 0) + (c * w) / total;
  if (y <= 1960 || !modern) return old;
  // 1960–1990: blend into the modern mix.
  const f = (y - 1960) / 30;
  const mt = Object.values(modern).reduce((a, b) => a + b, 0);
  const out = {};
  for (const [id, w] of Object.entries(old)) out[id] = w * (1 - f);
  for (const [id, w] of Object.entries(modern)) out[id] = (out[id] ?? 0) + (100 * w / mt) * f;
  return out;
}
