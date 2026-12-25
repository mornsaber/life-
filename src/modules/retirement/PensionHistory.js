/**
 * The first state pensions, told in their year: Bismarck's old-age insurance (1889, at 70; 65 from
 * 1916), Denmark's old-age support (1891), New Zealand's Old-age Pensions Act (1898, closed to the
 * Chinese until 1936), Britain's "Lloyd George" pension (paid from 1 January 1909: five shillings a
 * week at 70, means-tested), Australia's (1909, closed to Aboriginal people and Asians), France's
 * workers' and peasants' pensions (1910), Sweden's universal pension (1913), Canada's (1927, at 70),
 * South Africa's (1928, for white and coloured people; Africans from 1944), Social Security (the Act of
 * 1935, taxes from 1937, the first monthly cheque in January 1940), and on to Korea's National
 * Pension (1988) and India's (1995).
 *
 * The year each began is politics/StatuteBook.js PENSION_FROM; in a world that runs its own politics it
 * comes when a government here passes it, and is told then.
 * Approximation: Brazil's 1923 date is the Eloy Chaves law (railway workers first); Austria's 1927 is
 * the manual workers' law (clerks from 1906); Mexico's 1943 is the IMSS; China's 1951 covers state
 * and urban workers only.
 *
 * state.pensionHistory = { told: year, firstAt: year }
 */
import { yearNow, statePensionExists } from '../world/Eras.js';

const cc = (state) => state.character?.countryId ?? 'US';

/** [the name it went by, the age it was paid from at the start, how it was told]. */
export const PENSION_STORY = {
  DE: ['the Invalidity and Old Age Insurance', 70, 'Bismarck\'s old-age insurance is law: workers pay in, and at seventy the Reich pays out. Few live to collect it.'],
  DK: ['old-age support', 60, 'Denmark grants old-age support to the deserving poor over sixty, without the shame of poor relief.'],
  NZ: ['the old-age pension', 65, 'The Old-age Pensions Act: seven shillings a week for the poor of good character over sixty-five (the Chinese are shut out).'],
  GB: ['the old-age pension', 70, 'The first old-age pensions are paid at the post office: five shillings a week for the poor over seventy. Some wept at the counter.'],
  IE: ['the old-age pension', 70, 'The first old-age pensions are paid at the post office: five shillings a week for the poor over seventy.'],
  AU: ['the age pension', 65, 'The Commonwealth age pension begins: ten shillings a week at sixty-five (Aboriginal people and Asians are excluded).'],
  FR: ['the retraites ouvrières et paysannes', 65, 'The workers\' and peasants\' pensions are law: contributions now, a pension at sixty-five. The unions call it a pension for the dead.'],
  SE: ['the national pension', 67, 'Sweden passes the world\'s first universal pension: everyone, rich or poor, at sixty-seven.'],
  IT: ['compulsory old-age insurance', 65, 'Old-age insurance is now compulsory for workers.'],
  NL: ['the old-age insurance', 65, 'Old-age insurance comes in for workers.'],
  CA: ['the old-age pension', 70, 'The Old Age Pensions Act: up to twenty dollars a month at seventy, means-tested, shared with the provinces.'],
  ZA: ['the old-age pension', 65, 'The Old Age Pensions Act pays white and coloured pensioners; Africans are left out until 1944.'],
  US: ['Social Security', 65, 'Social Security is law: the tax comes out of every pay packet, and a monthly cheque comes at sixty-five.'],
  JP: ['the workers\' pension insurance', 55, 'Workers\' pension insurance comes in for men in the factories.'],
  KR: ['the National Pension', 60, 'The National Pension begins: contributions from workplaces of ten or more.'],
  IN: ['the national old-age pension', 65, 'A national old-age pension for the poorest elderly, and a pension scheme for workers with a provident fund.'],
};

/** The age the state pension was first paid from, here and now (Germany 65 from 1916; Britain's contributory pension at 65 from 1928; Australian women at 60 from 1910). */
export function pensionAgeThen(state) {
  const c = cc(state);
  const y = yearNow(state);
  const story = PENSION_STORY[c];
  if (!story) return null;
  if (c === 'DE' && y >= 1916) return 65;
  if (c === 'GB' && y >= 1928) return 65;
  if (c === 'AU' && y >= 1910 && state.character.gender === 'female') return 60;
  return story[1];
}

export const PensionHistoryModule = {
  id: 'pensionHistory',
  order: 47.5,

  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive) return;
    const c = cc(state);
    const y = yearNow(state);
    const story = PENSION_STORY[c];
    const h = (state.pensionHistory ??= {});
    // The year it came in (history's year, or whenever this world's government passed it), told to grown-ups who saw life without it.
    const exists = statePensionExists(state);
    if (!exists) h.without = true;
    else if (story && h.without && !h.told && state.character.age >= 18) {
      h.told = y;
      ctx.log(story[2], '👵', 'info');
    }
    // Old enough, in the pension's early decades: the first one drawn.
    if (story && !h.firstAt && y < 1950 && !(c === 'US' && y < 1940) && statePensionExists(state) && state.character.age === pensionAgeThen(state)) {
      h.firstAt = y;
      const poorhouse = ['GB', 'IE'].includes(c) && y < 1930 && state.finances.cash < ctx.today(3000);
      ctx.log(`At ${state.character.age} you drew ${story[0]} for the first time.${poorhouse ? ' It kept you out of the workhouse.' : ''}`, '👵', 'good');
    }
  },
};
