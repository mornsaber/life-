/**
 * Growing old, by era and country: the strands people/OldAgeOfTheDay.js (workhouse, almshouse,
 * first pensions, the telegram at 100), people/LaterLife.js (falls, the keys, the quiet) and
 * health/EndOfLife.js (care, hospice, the directive) leave thin. Each is told once a life.
 *
 *   After the workhouse  Britain's Guardians abolished in 1930 (the same buildings became Public
 *                        Assistance Institutions until the National Assistance Act of 1948);
 *                        couples over sixty could ask to share a room from 1847; the penny-a-week
 *                        burial policy against a pauper's funeral.
 *   A new stage of life  "retirement" barely existed before 1920; then Saga holidays (Britain, from
 *                        1951), the AARP (1958), Sun City, Arizona (1960), the free bus pass
 *                        (England, 2006).
 *   Who looks after you  co-residence with the eldest son (Japan, Korea, before 1980), the
 *                        children round the corner (southern Europe), living alone (the north,
 *                        America, from 1970); laws that make children support their parents:
 *                        Singapore's Maintenance of Parents Act (1996), India's Maintenance and
 *                        Welfare of Parents and Senior Citizens Act (2007), China's elderly-rights
 *                        law requiring visits (2013).
 *   Dementia by era      "senile" and the asylum's back wards; the geriatric ward; the Alzheimer's
 *                        Society (1979) and Association (1980); donepezil (1996 in America, 1997 in
 *                        Britain); memory clinics under England's National Dementia Strategy (2009).
 *   Care homes           the scandals that made the news: Sans Everything (Britain, 1967), the Moss
 *                        hearings (America, 1974), OBRA '87 in force (1990), COVID-19 (2020),
 *                        Australia's Royal Commission (2021), Les Fossoyeurs and Orpea (France, 2022).
 *   Elder abuse          by a child or a carer, at home or in a home; who you could tell, by era.
 *   Loneliness           Britain's minister for loneliness (2018), Japan's (2021), kodokushi.
 *   The oldest old       Japan's silver sake cup at 100 (from 1963), Ireland's Centenarian Bounty
 *                        (from 1940), 105, and the supercentenarians' paperwork at 110.
 *   The end              the hospice by era (Our Lady's, Dublin 1879; St Joseph's, Hackney 1905;
 *                        St Christopher's, 1967; America's first in 1974 and the Medicare benefit
 *                        from 1983), and assisted dying where and when the law allows it.
 *
 * state.ageing = { seen: { [id]: year }, maintenance: { from, amount } | null }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { activeConditions, hasCondition, CONDITIONS } from '../health/Conditions.js';

const cc = (state) => state.character.countryId ?? 'US';
const sideRng = (state) => new Random((((state.world?.seed ?? 1) * 7919) ^ (state.character.age * 389 + 0x6a3)) >>> 0);
const ag = (state) => (state.ageing ??= { seen: {}, maintenance: null });
const once = (state, id) => { const a = ag(state); if (a.seen[id]) return false; a.seen[id] = yearNow(state); return true; };
const kin = (state) => (state.people?.list ?? []).filter((p) => p.alive);
const spouse = (state) => kin(state).find((p) => ['spouse', 'partner'].includes(p.relation));
const children = (state) => kin(state).filter((p) => p.relation === 'child');
const poor = (state) => (state.finances?.cash ?? 0) < 2000 && state.people?.wealth !== 'upper';
const widowed = (state) => Boolean(state.oldAge?.widowed) && !spouse(state);
const inHome = (state) => state.health?.care?.kind === 'facility';
const parentInHome = (state) => Object.values(state.elderCare?.cases ?? {}).some((c) => c.arrangement === 'nursing');
const NORDIC = ['SE', 'NO', 'DK', 'FI', 'IS'];
const SOUTH = ['IT', 'ES', 'PT', 'GR'];

/** Assisted dying here and now: { how, cause } or null. */
export function assistedDyingHere(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (c === 'NL' && y >= 2002) return { how: 'euthanasia under the Termination of Life on Request Act', cause: 'Euthanasia, at your own request' };
  // Approximation: Dutch doctors who followed the courts' criteria were not prosecuted from the Schoonheim ruling (1984).
  if (c === 'NL' && y >= 1985) return { how: 'euthanasia (still a crime, but tolerated for doctors who follow the courts\' rules)', cause: 'Euthanasia, at your own request' };
  if (c === 'BE' && y >= 2002) return { how: 'euthanasia under the law of 2002', cause: 'Euthanasia, at your own request' };
  if (c === 'LU' && y >= 2009) return { how: 'euthanasia under the law of 2009', cause: 'Euthanasia, at your own request' };
  // Assisted suicide for unselfish motives was never a crime under the Swiss penal code (1942); EXIT, the first right-to-die society, from 1982.
  if (c === 'CH' && y >= 1982) return { how: 'an accompanied suicide with EXIT', cause: 'Assisted suicide' };
  if (c === 'CA' && y >= 2016) return { how: 'medical assistance in dying (MAID)', cause: 'Medical assistance in dying' };
  if (c === 'CO' && y >= 2015) return { how: 'euthanasia under the Ministry of Health\'s 2015 rules', cause: 'Euthanasia, at your own request' };
  if (c === 'ES' && y >= 2021) return { how: 'la prestación de ayuda para morir (the 2021 law)', cause: 'Assisted death' };
  if (c === 'NZ' && y >= 2021) return { how: 'assisted dying under the End of Life Choice Act', cause: 'Assisted death' };
  if (c === 'AT' && y >= 2022) return { how: 'an assisted suicide under the Sterbeverfügung law', cause: 'Assisted suicide' };
  // Approximation: Germany's constitutional court struck down the ban in February 2020; no law yet regulates it, right-to-die societies do.
  if (c === 'DE' && y >= 2020) return { how: 'an assisted suicide through a right-to-die society (legal since the 2020 court ruling)', cause: 'Assisted suicide' };
  // The Northern Territory's Rights of the Terminally Ill Act (July 1996 to March 1997); then Victoria from June 2019 (every state by the end of 2023).
  if (c === 'AU' && (y === 1996 || y >= 2019)) return { how: y === 1996 ? 'the Northern Territory\'s Rights of the Terminally Ill Act' : 'voluntary assisted dying under your state\'s law', cause: 'Voluntary assisted dying' };
  // Approximation: states are not modelled. Oregon from 1997, Washington 2009; offered once California's law (2016) put it within reach of a large share of Americans.
  if (c === 'US' && y >= 2016) return { how: 'medical aid in dying under your state\'s law (Oregon\'s Death with Dignity Act of 1997 was the first)', cause: 'Medical aid in dying' };
  return null;
}
/** Dignitas in Zürich has helped foreigners die since 1998: the journey people made from countries without a law. */
export const DIGNITAS_FROM = 1998;
const DIGNITAS_COST = 15000;

function terminalCondition(state) {
  return activeConditions(state).find((c) => CONDITIONS[c.id]?.mortality >= 0.04 && c.severity >= 85 && CONDITIONS[c.id]?.kind === 'chronic');
}

/** The hospice, as it was in this year and country. */
function hospiceLine(c, y) {
  if (c === 'GB' && y >= 1967) return 'A bed in a hospice of the kind Cicely Saunders began at St Christopher\'s in Sydenham in 1967: the pain kept ahead of, visitors at any hour, and nobody pretending.';
  if (c === 'GB' && y >= 1905) return 'The nuns at a hospice for the dying, like St Joseph\'s in Hackney, took you in: morphia, clean sheets and the chaplain.';
  if (c === 'IE' && y >= 1879) return 'The Sisters of Charity took you into Our Lady\'s Hospice at Harold\'s Cross: a quiet ward, the rosary at night.';
  if (c === 'US' && y >= 1983) return 'Medicare\'s hospice benefit (from 1983) pays for nurses who come to the house, the hospital bed in the front room, and the morphine.';
  if (c === 'US' && y >= 1974) return 'One of the first American hospices (the first opened in Connecticut in 1974) sent a nurse to the house. Most hospitals still fight to the last.';
  if (['CA', 'AU', 'NZ'].includes(c) && y >= 1975) return 'A palliative care team (the new speciality) kept you comfortable at home, and then in the hospice ward.';
  if (y >= 1985) return 'A palliative care team kept you comfortable: the pain managed, the family round you.';
  return 'There was no hospice: you were nursed at home, the doctor called with his morphia, and the family took turns sitting with you.';
}

/** Dementia, as it was met in this year and country. */
function dementiaLine(c, y, inCare) {
  if (y < 1950) return ['GB', 'US', 'IE', 'AU', 'NZ', 'CA'].includes(c) && inCare
    ? '"Senile decay," the certificate said, and you were sent to the back wards of the county asylum, with hundreds of others whose families could not manage.'
    : '"Senile," the doctor said, and there was nothing to be done: the family kept you at home and locked the door at night.';
  if (y < 1980) return inCare ? 'A geriatric ward: thirty beds, a day room with the television on, and drugs to keep you quiet.' : 'Hardening of the arteries, the doctor called it. Your family coped, mostly alone.';
  const society = c === 'GB' ? 'the Alzheimer\'s Society (founded 1979)' : c === 'US' ? 'the Alzheimer\'s Association (founded 1980)' : 'the Alzheimer\'s society';
  const drug = (c === 'US' && y >= 1997) || (c !== 'US' && y >= 1998) ? ' A tablet (donepezil) slowed it a little, for a while.' : '';
  const clinic = c === 'GB' && y >= 2009 ? ' The memory clinic gave the diagnosis a name and a nurse.' : '';
  return `They called it Alzheimer's now. ${society[0].toUpperCase()}${society.slice(1)} sent leaflets, and there was a carers' group on Wednesdays.${drug}${clinic}`;
}

/** Care-home scandals that reached the papers: [country, year, text]. */
const SCANDALS = [
  ['GB', 1967, 'Sans Everything, a book of nurses\' testimony about old people stripped and neglected on hospital back wards, is in the papers. Questions are asked in the House.'],
  ['US', 1974, 'A Senate subcommittee on long-term care reports on nursing homes: fires, bedsores, sedated residents and kickbacks. Every home is suddenly on its best behaviour.'],
  ['US', 1990, 'The nursing-home reforms of 1987 are in force: a bill of residents\' rights, limits on restraints and sedatives, and inspectors who can fine.'],
  ['AU', 2021, 'The Royal Commission into Aged Care Quality and Safety reports: neglect so widespread it calls it a national shame.'],
  ['FR', 2022, 'Les Fossoyeurs, a journalist\'s book about the Orpea care-home chain, is everywhere: rationed nappies, rationed food, residents left for hours.'],
];
const COVID = ['US', 'GB', 'CA', 'ES', 'SE', 'IT', 'FR', 'BE', 'IE'];

/** Laws that make grown children support (or visit) their parents. */
export function filialLawHere(state) {
  const c = cc(state);
  const y = yearNow(state);
  if (c === 'SG' && y >= 1996) return { name: 'the Tribunal for the Maintenance of Parents', law: 'the Maintenance of Parents Act' };
  if (c === 'IN' && y >= 2007) return { name: 'the Maintenance Tribunal', law: 'the Maintenance and Welfare of Parents and Senior Citizens Act' };
  if (c === 'CN' && y >= 2013) return { name: 'the people\'s court', law: 'the elderly-rights law, which obliges children to visit "often"' };
  return null;
}

/** Who you could tell about abuse, by era. */
function abuseHelp(c, y) {
  if (c === 'US' && y >= 1975) return 'adult protective services';
  if (c === 'GB' && y >= 1993) return 'the elder-abuse helpline';
  if (y >= 1990) return 'a social worker';
  return 'the doctor';
}

function ageingYear(ctx, rng) {
  const { state } = ctx;
  const age = state.character.age;
  const y = yearNow(state);
  const c = cc(state);
  const a = ag(state);

  // A grown child ordered to support you.
  if (a.maintenance) {
    const payer = kin(state).find((p) => p.id === a.maintenance.from);
    if (payer) ctx.earn(a.maintenance.amount, 'Maintenance from your child (tribunal order)', { ssCovered: false });
    else a.maintenance = null;
  }

  // After the workhouse (OldAgeOfTheDay sends you there).
  const workhouse = state.oldAge?.seen?.workhouse;
  if (workhouse && ['GB', 'IE'].includes(c)) {
    if (spouse(state) && y >= 1847 && once(state, 'couple')) ctx.log(`The master found you and your ${spouse(state).gender === 'female' ? 'wife' : 'husband'} a room together: since 1847, couples over sixty can ask not to be split between the men's and the women's wards.`, '🛏️', 'info');
    else if (c === 'GB' && y >= 1930 && y < 1948 && once(state, 'pai')) ctx.log('The Guardians are gone: the workhouse is a Public Assistance Institution of the county council now. Same walls, same porridge, a new sign on the gate.', '🏚️', 'info');
  }
  if (poor(state) && age >= 65 && y < 1948 && ['GB', 'IE', 'US', 'AU', 'NZ', 'CA'].includes(c) && !state.laterLife?.funeral && rng.chance(0.15) && once(state, 'burial')) {
    ctx.spend(ctx.today(60), 'Penny-a-week burial policy');
    ctx.log('You keep up the penny a week to the insurance man: whatever else happens, there will be no pauper\'s funeral.', '⚱️', 'info');
  }

  // A new stage of life.
  if (y < 1920 && age === 70 && state.career?.job && once(state, 'noRetiring')) ctx.log('Nobody your age talks of retiring: you work as long as your hands will let you, and then your children keep you.', '🔨', 'info');
  if (state.retirement?.retired) {
    if (c === 'US' && y >= 1960 && state.retirementLife?.community && once(state, 'sunCity')) ctx.log('Like Sun City in the Arizona desert (opened 1960): golf, the pool, square dancing, and no children under the age limit. The brochures call these the golden years.', '⛳', 'good');
    else if (c === 'GB' && y >= 1955 && rng.chance(0.25) && once(state, 'saga')) ctx.log('A coach holiday for pensioners to the south coast out of season, the kind Saga has run since the 1950s: bingo on the pier and a sea view.', '🚌', 'good');
  }
  if (c === 'US' && y >= 1958 && age === (y >= 1984 ? 50 : 55) && once(state, 'aarp')) ctx.log('An AARP membership card came in the post. You are, it seems, officially getting on.', '💳', 'info'); // Approximation: membership age taken as 55 before 1984, 50 after.
  if (c === 'GB' && y >= 2006 && age >= 60 && once(state, 'busPass')) ctx.log('Your free bus pass came: off-peak travel on any bus, the envy of the young.', '🚍', 'good');
  if (c === 'JP' && y >= 1966 && age >= 65 && once(state, 'keiro')) ctx.log('Respect for the Aged Day: the neighbourhood association brought a gift, and the children telephoned.', '🎎', 'good');

  // Who looks after you: the norm here.
  if (age === 72 && once(state, 'norm')) {
    if (['JP', 'KR', 'TW'].includes(c) && y < 1980 && children(state).some((k) => k.gender === 'male')) ctx.log('You live with your eldest son\'s family, as old people always have: his wife cooks for you and will nurse you at the end.', '🏯', 'info');
    else if (['JP', 'KR', 'TW'].includes(c) && y >= 1990) ctx.log('Your children live in the city, in flats too small for three generations. You live alone and they visit at New Year.', '🏙️', 'info');
    else if (SOUTH.includes(c) && children(state).length) ctx.log('Your children live round the corner. Sunday lunch is at yours, and someone looks in every day.', '🍝', 'good');
    else if ((NORDIC.includes(c) || ['US', 'GB', 'NL', 'DE', 'CA', 'AU', 'NZ'].includes(c)) && y >= 1970) ctx.log('You live on your own, as most old people here now do: close to your children, but not under their roof.', '🏠', 'info');
  }

  // Loneliness.
  if (widowed(state) && age >= 70) {
    if (c === 'GB' && y >= 2018 && once(state, 'minister')) ctx.log('The government has appointed a minister for loneliness. You read about it alone, at the kitchen table.', '🫖', 'info');
    if (c === 'JP' && y >= 2000 && once(state, 'kodokushi')) ctx.log(`The paper had another kodokushi: an old man found in his flat weeks after he died. ${y >= 2021 ? 'There is a minister for loneliness now. ' : ''}You gave your neighbour a key.`, '🗝️', 'warn');
  }

  // Dementia, by era.
  if (hasCondition(state, 'dementia') && once(state, 'dementia')) ctx.log(dementiaLine(c, y, Boolean(state.health?.care && state.health.care.kind !== 'family')), '🌫️', 'info');

  // The care homes in the news, when you or a parent live in one.
  if (inHome(state) || parentInHome(state)) {
    const s = SCANDALS.find(([sc, sy]) => sc === c && sy === y);
    if (s && once(state, `scandal${y}`)) ctx.log(s[2], '📰', 'warn');
    if (y === 2020 && COVID.includes(c) && once(state, 'covid')) {
      ctx.log('COVID-19 tore through the care homes: the doors were locked, visits were through the window, and the deaths were counted in tens of thousands.', '🦠', 'bad');
      ctx.stat('happiness', -5);
    }
  }

  // Elder abuse.
  if (age >= 75 && !state.prompts.some((p) => p.type === 'ageing.abuse') && rng.chance(0.05) && !a.seen.abuse) {
    const carer = state.health?.care?.kind === 'family' ? kin(state).find((p) => p.id === state.health.care.carerId) : null;
    const bad = carer && (carer.relationship ?? 50) < 30 ? carer : children(state).find((k) => (k.relationship ?? 50) < 20);
    if (bad || inHome(state)) {
      once(state, 'abuse');
      const help = abuseHelp(c, y);
      ctx.prompt({
        type: 'ageing.abuse', icon: '🩹', title: bad ? 'Afraid in Your Own Home' : 'Bruises',
        text: bad ? `${bad.firstName} shouts at you, takes your pension money and leaves you hungry when you complain.` : 'A night carer handles you roughly: bruises on your arms, and he says nobody will believe you.',
        data: { who: bad?.id ?? null },
        options: [
          { id: 'tell', label: `🗣️ Tell ${help}` },
          ...(bad ? [] : [{ id: 'move', label: '🏥 Ask the family to move you', hint: 'Another home, another start' }]),
          { id: 'silent', label: '🤐 Say nothing', hint: 'It might stop' },
        ],
      });
      return;
    }
  }

  // A child who won't help, where the law says they must.
  const law = filialLawHere(state);
  if (law && age >= 65 && poor(state) && !a.maintenance && !a.seen.filial) {
    const neglect = children(state).find((k) => (k.relationship ?? 50) < 30 && (k.income ?? 0) > 0);
    if (neglect && rng.chance(0.3)) {
      once(state, 'filial');
      ctx.prompt({
        type: 'ageing.filial', icon: '⚖️', title: 'A Child Who Doesn\'t Help',
        text: `${neglect.firstName} earns a good living and sends you nothing. Under ${law.law} you can take them to ${law.name}.`,
        data: { who: neglect.id },
        options: [
          { id: 'bear', label: '🙏 Bear it', hint: 'Family is family' },
          { id: 'claim', label: `⚖️ Go to ${law.name}`, hint: 'An allowance; a broken bond' },
        ],
      });
      return;
    }
  }

  // The oldest old.
  if (c === 'JP' && age === 100 && y >= 1963 && once(state, 'sakazuki')) ctx.log('On your hundredth birthday a letter came from the Prime Minister, with a silver sake cup.', '🍶', 'honor');
  if (c === 'IE' && age === 100 && y >= 1940 && once(state, 'bounty')) { ctx.earn(ctx.today(2700), 'Centenarian Bounty from the President'); ctx.log('At a hundred, the President sent a letter and the Centenarian Bounty.', '🇮🇪', 'honor'); }
  if (age === 105 && once(state, 'oldest')) ctx.log('A hundred and five. Reporters come on your birthday and ask the secret; you tell them something different every year.', '🎂', 'honor');
  if (age === 110 && once(state, 'super')) ctx.log('A supercentenarian: gerontologists came to check your birth certificate and census entries against your word.', '📜', 'honor');

  // The end: the hospice as it was, and the choice the law allows.
  const t = terminalCondition(state);
  if (t?.hospice && once(state, 'hospiceEra')) ctx.log(hospiceLine(c, y), '🕊️', 'info');
  if (t && !a.seen.ending && !state.prompts.some((p) => p.type === 'health.hospice')) {
    const here = assistedDyingHere(state);
    const abroad = !here && y >= DIGNITAS_FROM && c !== 'CH';
    if (here || abroad) {
      once(state, 'ending');
      const cost = ctx.today(DIGNITAS_COST);
      ctx.prompt({
        type: 'ageing.ending', icon: '🕯️', title: 'How It Ends',
        text: here ? `The law here allows ${here.how}. Two doctors would have to agree, and you could change your mind until the last moment.` : `There is no law here, but a clinic in Zürich has helped foreigners die since 1998. Your family could be questioned by the police when they come home.`,
        data: { conditionId: t.id },
        options: [
          { id: 'no', label: '🕊️ Let it come in its own time' },
          here ? { id: 'here', label: '🕯️ Ask for it', hint: 'Your family with you, at a time you choose' } : { id: 'abroad', label: `✈️ Go to Switzerland ($${cost.toLocaleString()})`, hint: 'While you can still travel', disabled: state.finances.cash < cost },
        ],
      });
    }
  }
}

export const AgeingErasResolvers = {
  abuse(ctx, data, optionId) {
    const { state } = ctx;
    const p = kin(state).find((x) => x.id === data.who);
    if (optionId === 'tell') {
      if (p) { p.relationship = Math.max(0, (p.relationship ?? 30) - 20); if (state.health?.care?.carerId === p.id) state.health.care = null; }
      ctx.stat('stress', -6);
      return ctx.log(p ? `You told. ${p.firstName} moved out and stopped coming; the money stays in your purse now.` : 'You told, and the carer was gone the next week. They believed you.', '🗣️', 'good');
    }
    if (optionId === 'move') { ctx.stat('happiness', -2); return ctx.log('Your family moved you to another home across town. You sleep with the light on for a while.', '🏥', 'info'); }
    ctx.stat('happiness', -6);
    ctx.stat('health', -3);
    return ctx.log('You said nothing. It didn\'t stop.', '🤐', 'bad');
  },
  filial(ctx, data, optionId) {
    const { state } = ctx;
    const p = kin(state).find((x) => x.id === data.who);
    if (!p) return;
    if (optionId === 'bear') return ctx.log(`You said nothing to ${p.firstName}. The neighbours bring you soup.`, '🙏', 'info');
    p.relationship = Math.max(0, (p.relationship ?? 30) - 15);
    ag(state).maintenance = { from: p.id, amount: ctx.today(2400) };
    ctx.log(`The tribunal ordered ${p.firstName} to pay you a monthly allowance. ${p.gender === 'female' ? 'She' : 'He'} pays, and doesn't call.`, '⚖️', 'info');
  },
  ending(ctx, data, optionId) {
    const { state } = ctx;
    if (optionId === 'no') return ctx.log('You decided to let it come in its own time.', '🕊️', 'info');
    if (optionId === 'abroad') {
      if (!ctx.spend(ctx.today(DIGNITAS_COST), 'The journey to Switzerland')) return ctx.toast('Not enough money', 'warn');
      ctx.log('You flew to Zürich with your family. In a quiet flat on the edge of the city you drank the dose and fell asleep holding their hands.', '🕯️', 'milestone');
      return ctx.die('Assisted suicide (Switzerland)');
    }
    const here = assistedDyingHere(state);
    ctx.log('On the day you chose, with your family round the bed, the doctor came. You said goodbye properly.', '🕯️', 'milestone');
    ctx.die(here?.cause ?? 'Assisted death');
  },
};

export const AgeingErasModule = {
  id: 'ageing',
  order: 9.65,
  resolvers: AgeingErasResolvers,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.era || !state.character.alive || state.character.age < 50) return;
    ageingYear(ctx, sideRng(state));
  },
};
