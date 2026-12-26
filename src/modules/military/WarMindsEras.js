/**
 * What a mind hurt by war was called, how it was treated and who helped, by year and country.
 * Pure data and lookups (no game state is changed here), shared by military/WarMinds.js and the
 * Conditions tab card (ui/views/WarMindCard.js).
 *
 *   names      "nostalgia" (army surgeons from the Napoleonic wars to the American Civil War);
 *              "soldier's heart" after Jacob Da Costa's 1871 study of "irritable heart" in Union
 *              soldiers, and in the British army "disordered action of the heart"; "shell shock"
 *              from 1915 (Charles Myers in The Lancet, February 1915); in Germany and Austria
 *              "Kriegsneurose", war neurosis; in the Second World War "combat fatigue" or "combat
 *              exhaustion" for the Americans, "battle exhaustion" for the British and
 *              Commonwealth armies; "post-Vietnam syndrome" in the 1970s; PTSD from DSM-III (1980).
 *   support    the bodies of each day: the US National Homes for Disabled Volunteer Soldiers
 *              (1866), the Veterans' Bureau (1921), the Veterans Administration (1930), Vet
 *              Centers (1979), the Veterans Crisis Line (2007); in Britain the Ex-Services
 *              Welfare Society (1919, later Combat Stress) and Op COURAGE (2021); Australia's
 *              Repatriation Commission (1920), Department of Veterans' Affairs (1976), the
 *              Vietnam Veterans Counselling Service (1982, Open Arms from 2018); Veterans Affairs
 *              Canada (1944) and OSISS (2001).
 *   bombed     the cities that were bombed in the world wars, for civilians' fear and grief.
 */

/** The British Empire and Commonwealth armies, who shared the British army's words and rules. */
export const COMMONWEALTH = ['GB', 'IE', 'CA', 'AU', 'NZ', 'IN', 'ZA'];
const GERMAN = ['DE', 'AT', 'HU'];
/** Where PTSD was in use from DSM-III (1980); elsewhere from ICD-10 (in use from about 1992). */
const DSM_FIRST = ['US', ...COMMONWEALTH];

/**
 * The name a doctor of the year would write for a veteran's war-haunted mind.
 * Approximation: one name per country and period; in truth several were in use at once
 * (shell shock lived on in the papers long after the army banned it in 1917).
 */
export function warMindName(y, nation = 'US', { vietnam = false } = {}) {
  if (y < 1871) return 'Nostalgia';
  if (y < 1915) return nation === 'US' ? 'Soldier\'s heart' : COMMONWEALTH.includes(nation) ? 'Disordered action of the heart' : 'Nervous exhaustion';
  if (y < 1939) return GERMAN.includes(nation) ? 'War neurosis (Kriegsneurose)' : 'Shell shock';
  if (y < 1970) return nation === 'US' ? 'Combat fatigue' : COMMONWEALTH.includes(nation) ? 'Battle exhaustion' : GERMAN.includes(nation) ? 'War neurosis (Kriegsneurose)' : 'Combat fatigue';
  if (y < 1980) return vietnam && ['US', 'AU', 'NZ'].includes(nation) ? 'Post-Vietnam syndrome' : nation === 'US' ? 'Combat fatigue' : 'War neurosis';
  return DSM_FIRST.includes(nation) || y >= 1992 ? 'PTSD' : 'War neurosis';
}

/** The period of treatment: what doctors did with a soldier whose nerve had gone. */
export function treatEra(y) {
  if (y < 1914) return 'surgeon';
  if (y < 1919) return 'greatWar';
  if (y < 1939) return 'interwar';
  if (y < 1954) return 'forward';
  if (y < 1980) return 'coldWar';
  return 'modern';
}

/** Where to turn after you're out, this year, in the country you served: [name, what it is] or null. */
export function supportOf(nation, y) {
  switch (nation) {
    case 'US':
      if (y >= 2007) return ['the VA and the Veterans Crisis Line', 'trauma-focused therapy at the VA, Vet Centers, and a crisis line staffed by people who know'];
      if (y >= 1979) return ['a Vet Center', 'the VA\'s storefront counselling centres, opened for Vietnam veterans, staffed by many who served'];
      if (y >= 1930) return ['a Veterans Administration hospital', 'a ward, a doctor, and a long wait'];
      if (y >= 1921) return ['the Veterans\' Bureau', 'the new federal bureau for the men of the Great War'];
      if (y >= 1866) return ['a National Home for Disabled Volunteer Soldiers', 'a bed, a uniform and a barracks routine for the war\'s broken men'];
      return null;
    case 'GB': case 'IE':
      if (nation === 'IE' && y >= 1922) return y >= 1925 ? ['the British Legion', 'the Legion still looks after Irishmen who served the Crown'] : null;
      if (y >= 2021) return ['Op COURAGE', 'the NHS veterans\' mental health service, and Combat Stress behind it'];
      // Approximation: the Ex-Services Welfare Society became the Ex-Services Mental Welfare Society and then traded as Combat Stress; the year of each change is rounded here.
      if (y >= 1990) return ['Combat Stress', 'the veterans\' mental health charity founded in 1919, with treatment centres of its own'];
      if (y >= 1919) return ['the Ex-Services Welfare Society', 'a charity founded in 1919 for men broken in mind by the war, when the state did little'];
      return null;
    case 'AU':
      if (y >= 2018) return ['Open Arms', 'free counselling for veterans and their families, from the Department of Veterans\' Affairs'];
      if (y >= 1982) return ['the Vietnam Veterans Counselling Service', 'counselling won by the Vietnam veterans\' own campaign'];
      if (y >= 1976) return ['the Department of Veterans\' Affairs', 'pensions, repatriation hospitals and, slowly, counselling'];
      if (y >= 1920) return ['the Repatriation Commission', 'pensions and the repatriation hospitals'];
      return null;
    case 'CA':
      if (y >= 2001) return ['OSISS', 'Operational Stress Injury Social Support: peers, through Veterans Affairs Canada'];
      if (y >= 1944) return ['Veterans Affairs Canada', 'pensions, veterans\' hospitals and treatment'];
      // Approximation: the Department of Soldiers' Civil Re-establishment ran from 1918 to 1928; its successors are folded into it here.
      if (y >= 1918) return ['the Department of Soldiers\' Civil Re-establishment', 'retraining, pensions and the veterans\' hospitals'];
      return null;
    case 'NZ':
      if (y >= 1916) return ['the RSA', 'the Returned Services\' Association: a club, a welfare officer, men who were there'];
      return null;
    case 'FR':
      // Approximation: the national office for the war-disabled (1916) and its successors (ONAC, ONACVG) under one name.
      if (y >= 1916) return ['the Office national des combattants', 'the national office for the war-disabled and veterans'];
      return null;
    default:
      return y >= 1920 ? ['a veterans\' association', 'a hall, a welfare fund, and men who were there'] : null;
  }
}

/**
 * Cities bombed from the air in the world wars, by country and the war's years (historical calendar).
 * Approximation: the worst years of each country's bombing, not every raid; the Western Front's
 * shelling of French and Belgian towns stands in for the Great War on land.
 */
export const BOMBED = {
  ww1: { GB: [1915, 1918, 'Zeppelins and Gotha bombers over London and the east coast'], FR: [1914, 1918, 'the shelling of the towns behind the front, and the Paris gun'], BE: [1914, 1918, 'the shelling of the towns of Flanders'] },
  ww2: {
    GB: [1940, 1945, 'the Blitz, and later the V-1s and V-2s'], DE: [1942, 1945, 'the bombing of Hamburg, Dresden and the cities of the Ruhr'], JP: [1944, 1945, 'the fire raids on Tokyo and the cities, and in August the atomic bombs'],
    PL: [1939, 1944, 'the bombing of Warsaw, and the city\'s destruction in 1944'], NL: [1940, 1945, 'the bombing of Rotterdam, and the hunger winter'], RU: [1941, 1944, 'the siege of Leningrad and the ruin of Stalingrad'],
    UA: [1941, 1944, 'the battles for Kyiv and Kharkiv'], BY: [1941, 1944, 'the burning of Minsk and the villages'], CN: [1937, 1945, 'the bombing of Shanghai and Chongqing'], IT: [1942, 1945, 'the bombing of Milan, Turin, Naples and Rome'],
    FR: [1943, 1944, 'the Allied bombing before and after D-Day'], BE: [1944, 1945, 'the V-weapons on Antwerp'], MT: [1940, 1942, 'the siege of Malta'], GR: [1941, 1944, 'the invasion and the famine'], YU: [1941, 1945, 'the bombing of Belgrade'], RS: [1941, 1945, 'the bombing of Belgrade'],
  },
};
export const bombedHere = (warId, cc, y) => { const b = BOMBED[warId]?.[cc]; return b && y >= b[0] && y <= b[1] ? b[2] : null; };

/** Coalition nations whose troops fought in the Gulf in 1990–91 (for Gulf War illness). */
export const GULF_COALITION = ['US', 'GB', 'FR', 'CA', 'AU', 'SA', 'EG', 'KW', 'SY', 'IT', 'NL', 'MA', 'PK', 'BD', 'SN', 'AE', 'QA', 'BH', 'OM', 'AR', 'CZ', 'NE', 'KR', 'ES', 'NZ', 'DK', 'NO', 'PL', 'GR', 'BE', 'HN'];
