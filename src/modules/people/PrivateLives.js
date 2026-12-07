/**
 * Private lives the law and custom reached into.
 *
 * Gay and lesbian lives: the double life, the "lavender marriage", the blackmailer and the
 * entrapment squad, Paragraph 175 and the pink triangle, the Lavender Scare and the blue discharge,
 * Wolfenden and 1967, Stonewall, the AIDS years, Section 28, and coming out. (The criminal law
 * itself is legal/LawOfTheDay.js; marriage is the sameSexMarriage statute.)
 *
 * Women's lives under custom: foot binding, purdah, child marriage, the dowry and the bride price,
 * polygamy, and sati.
 *
 * state.privateLives = { seen: {}, lavender, out }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { sexBetweenMenCriminal } from '../legal/LawOfTheDay.js';
import { personDies } from './PeopleEngine.js';

const cc = (state) => state.character.countryId ?? 'US';
const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 3) * 3301) ^ (state.character.age * 877 + 0x9a + salt)) >>> 0);
const ensure = (state) => (state.privateLives ??= { seen: {} });
const pending = (state) => state.prompts.some((p) => p.type?.startsWith('privateLives.'));
const once = (state, k) => { const s = ensure(state); if (s.seen[k]) return false; s.seen[k] = yearNow(state); return true; };
const faith = (state) => state.community?.faith?.traditionId ?? state.community?.upbringing ?? '';
const MUSLIM = /sunni|shia|muslim|islam/i;
const HINDU = /hindu/i;

/** Attracted to your own sex (people.orientation: men | women | everyone). */
export function gay(state) {
  const o = state.people?.orientation;
  const g = state.character.gender;
  return (g === 'male' && (o === 'men' || o === 'everyone')) || (g === 'female' && (o === 'women' || o === 'everyone'));
}
const AIDS = ['US', 'GB', 'FR', 'CA', 'AU', 'DE', 'NL', 'ES', 'IT', 'BR', 'ZA', 'UG', 'KE', 'ZW', 'BW', 'TH', 'MX'];
const ANGLO = ['US', 'GB', 'CA', 'AU', 'NZ', 'IE'];

function queer(ctx, rng) {
  const { state } = ctx;
  if (!gay(state)) return false;
  const s = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  const man = state.character.gender === 'male';
  const crime = sexBetweenMenCriminal(state);
  if (a < 16) return false;
  // Paragraph 175 under the Nazis: the pink triangle.
  if (c === 'DE' && man && y >= 1935 && y < 1945 && rng.chance(0.06) && once(state, 'p175')) {
    ctx.log('The Gestapo raided a bar you went to and found your name in an address book. Paragraph 175, as the Nazis had sharpened it.', '🔻', 'bad');
    if (rng.chance(0.4)) {
      ctx.log('After prison, "protective custody": a camp, and a pink triangle on your jacket. The other prisoners shunned you too.', '🔻', 'bad');
      if (rng.chance(0.55)) { ctx.die('Died in a concentration camp, a pink-triangle prisoner'); return true; }
    } else ctx.emit('legal:offense', { offenseId: 'grossIndecency', context: 'Paragraph 175', caught: true, evidence: 0.9 });
    return true;
  }
  // The Lavender Scare: federal employees purged as "security risks" (1950s US), and the blue discharge.
  if (c === 'US' && y >= 1950 && y < 1975 && state.career?.job && ['federal'].includes(state.career.job.sector) && rng.chance(0.05) && once(state, 'lavenderScare')) {
    ctx.emit('career:resign', { reason: 'Purged as a "security risk" in the Lavender Scare' });
    ctx.log('Two men from Civil Service Security asked whether you had ever "engaged in homosexual activity". You were out of the building by five.', '🗂️', 'bad');
    return true;
  }
  // The double life, the blackmailer, the entrapment squad.
  if (crime && man && rng.chance(0.04) && once(state, `blackmail${Math.floor(y / 10)}`)) {
    ctx.prompt({
      type: 'privateLives.blackmail', icon: '✉️', title: 'A Letter', text: 'An unsigned letter: someone knows about you and your friend, and has photographs. They want money, or the letter goes to your employer and the police.',
      options: [{ id: 'pay', label: '💵 Pay', hint: 'And again next time' }, { id: 'refuse', label: '✋ Refuse', hint: 'And wait', tone: 'danger' }],
      data: {},
    });
    return true;
  }
  if (!state.people?.list?.some((p) => p.relation === 'spouse' && p.alive !== false) && crime && a >= 25 && a <= 40 && rng.chance(0.08) && once(state, 'lavender')) {
    ctx.prompt({
      type: 'privateLives.lavender', icon: '💐', title: 'A Marriage of Convenience?', text: 'A friend in the same position, of the other sex, has suggested it: marry, and both of you can stop being asked why you haven\'t. A "lavender marriage".',
      options: [{ id: 'yes', label: '💍 Marry', hint: 'Cover, company, and a lie' }, { id: 'no', label: '✋ No', hint: 'Live as you are, carefully' }],
      data: {},
    });
    return true;
  }
  // The turning points.
  if (c === 'GB' && y === 1957 && once(state, 'wolfenden')) { ctx.log('The Wolfenden Report: "private morality is not the law\'s business". Ten more years until Parliament agreed.', '📄', 'info'); return true; }
  if (c === 'GB' && y === 1967 && man && once(state, 'soa1967')) { ctx.log('The Sexual Offences Act: no longer a crime, in private, over 21, in England and Wales. You had a drink to it in a pub that pretended not to know.', '🍻', 'good'); ctx.stat('happiness', 6); return true; }
  if (c === 'US' && y === 1969 && once(state, 'stonewall')) { ctx.log('June: the police raided the Stonewall Inn in Greenwich Village and, for once, the crowd fought back. A year later, the first marches.', '✊', 'info'); return true; }
  if (c === 'GB' && y === 1988 && once(state, 'section28')) { ctx.log('Section 28: councils and schools may not "promote homosexuality". Teachers stopped helping the kids who needed it most.', '🚫', 'bad'); ctx.stat('happiness', -3); return true; }
  // The AIDS years: friends dying, before the drugs of 1996.
  if (man && AIDS.includes(c) && y >= 1982 && y <= 1996 && rng.chance(0.25) && once(state, `aids${y}`)) {
    const friend = state.people?.list?.find((p) => p.alive !== false && p.relation === 'friend' && p.gender === 'male');
    if (friend && rng.chance(0.4)) personDies(ctx, friend, 'AIDS');
    else ctx.log(rng.pick(['Another funeral this month. The obituaries said "after a long illness" and everybody knew.', 'You went for the new test in a clinic that didn\'t ask your name, and waited two weeks for the answer. Negative.', 'A friend\'s family wouldn\'t let his partner into the hospital room.']), '🎗️', 'bad');
    return true;
  }
  if (y === 1996 && man && AIDS.includes(c) && once(state, 'haart')) { ctx.log('The new combination drugs: friends who had been dying got out of bed and went back to work. The "Lazarus effect".', '💊', 'good'); return true; }
  // Coming out, where it became possible.
  if (!s.out && !crime && y >= (ANGLO.includes(c) ? 1975 : 1990) && a >= 18 && rng.chance(0.1)) {
    ctx.prompt({
      type: 'privateLives.out', icon: '🏳️‍🌈', title: 'Coming Out', text: 'You have been thinking about telling your family. And work. And everyone.',
      options: [{ id: 'yes', label: '🗣️ Tell them', hint: 'However they take it' }, { id: 'some', label: '🤫 Friends only', hint: 'Not yet the family' }],
      data: {},
    });
    return true;
  }
  return false;
}

function customs(ctx, rng) {
  const { state } = ctx;
  const s = ensure(state);
  const y = yearNow(state);
  const c = cc(state);
  const a = state.character.age;
  const woman = state.character.gender === 'female';
  const birthYear = state.character.birthYear ?? y - a;
  // Foot binding: Han girls, banned 1912, nearly gone by the 1930s.
  if (woman && c === 'CN' && a >= 4 && a <= 7 && birthYear < 1925 && state.character.ancestry !== 'white' && once(state, 'feet')) {
    const odds = birthYear < 1895 ? 0.5 : birthYear < 1912 ? 0.3 : 0.08;
    if (rng.chance(odds)) {
      (state.privateLives.bound = y);
      ctx.stat('fitness', -20);
      ctx.log('Your mother and grandmother bound your feet: toes folded under, bound tighter each week, for "golden lilies" a good family would want. You learned to walk again, a little.', '🦶', 'bad');
      return true;
    }
  }
  // Purdah: seclusion for Muslim and upper-caste Hindu women in North India, and in Afghanistan.
  if (woman && a === 14 && ['IN', 'PK', 'BD', 'AF'].includes(c) && y < (c === 'AF' ? 2100 : 1960) && (MUSLIM.test(faith(state)) || (HINDU.test(faith(state)) && state.character.caste === 'upper')) && (state.people?.wealth !== 'low') && once(state, 'purdah')) {
    if (rng.chance(c === 'AF' && y >= 1996 && y < 2001 ? 1 : 0.5)) {
      s.purdah = y;
      ctx.log(c === 'AF' && y >= 1996 ? 'The Taliban decrees: no school for girls, no work for women, the burqa and a male relative outside.' : 'At fourteen you went into purdah: the zenana, the curtained palanquin, the world seen through a screen.', '🪟', 'bad');
      if (state.education?.enrolled && rng.chance(0.6)) state.education.enrolled = false;
      return true;
    }
  }
  // Child marriage: India before the Sarda Act (1929) and long after it in practice; Bangladesh, Nepal, Niger, Yemen.
  if (woman && a >= 11 && a <= 15 && ['IN', 'BD', 'NP', 'NE', 'YE', 'AF', 'PK', 'ET', 'TD', 'ML'].includes(c) && once(state, 'childMarriage')) {
    const odds = c === 'IN' ? (y < 1930 ? 0.45 : y < 1980 ? 0.25 : 0.1) : y < 1980 ? 0.35 : 0.2;
    if (rng.chance(odds)) {
      s.childBride = { age: a, year: y };
      ctx.log(`At ${a} you were married to a man of ${rng.int(18, 35)} the family had chosen. ${a < 14 ? 'You went to his family\'s house after the gauna, a few years later.' : 'You left school and went to his mother\'s house.'}`, '👰', 'bad');
      if (state.education?.enrolled) state.education.enrolled = false;
      ctx.stat('happiness', -10);
      return true;
    }
  }
  // Sati: the widow on the pyre, banned in Bengal in 1829.
  if (woman && c === 'IN' && y < 1829 && HINDU.test(faith(state)) && state.people?.list?.some((p) => p.relation === 'spouse' && p.alive === false && p.diedAge != null) && once(state, 'sati')) {
    ctx.log('When your husband died, the priests and his family spoke of sati. You were not made to burn, as some were, but you were a widow now: shaven head, white sari, one meal a day.', '🕯️', 'bad');
    return true;
  }
  // Polygamy: the husband takes a second wife, where the law (or custom) allows.
  const spouse = state.people?.list?.find((p) => p.relation === 'spouse' && p.alive !== false);
  const poly = (MUSLIM.test(faith(state)) && !['TR', 'TN'].includes(c) && !(c === 'TR' && y >= 1926)) || ['NG', 'GH', 'KE', 'ZA', 'SN', 'ML', 'CM', 'UG', 'TZ', 'CD', 'SZ'].includes(c) || (c === 'US' && y < 1890 && /latter|mormon|lds/i.test(faith(state)));
  if (woman && spouse && poly && a >= 25 && a <= 45 && rng.chance(0.03) && once(state, 'cowife')) {
    ctx.log(`${spouse.firstName} has taken a second wife. She is twenty, and she moved into the room next to yours.`, '🏠', 'bad');
    ctx.stat('happiness', -10);
    spouse.relationship = Math.max(0, (spouse.relationship ?? 60) - 20);
    return true;
  }
  return false;
}

/** Marriage money: the dowry the bride's family pays, or the bride price the groom's does. */
export function marriageMoney(ctx) {
  const { state } = ctx;
  const c = cc(state);
  const y = yearNow(state);
  const woman = state.character.gender === 'female';
  if (['IN', 'PK', 'BD', 'NP', 'LK'].includes(c) && woman && state.character.age < 30) {
    const amount = ctx.today(c === 'IN' && y >= 1961 ? 6000 : 4000);
    ctx.log(y >= 1961 && c === 'IN' ? `The dowry was illegal since 1961, so it was called "gifts": cash, gold, a scooter, $${amount.toLocaleString()} in all. Your father took a loan.` : `Your family paid a dowry of $${amount.toLocaleString()}: jewellery, cloth, cash.`, '💰', 'warn');
    return amount;
  }
  if (['ZA', 'ZW', 'KE', 'UG', 'TZ', 'NG', 'GH', 'ZM', 'MW', 'LS', 'SZ', 'BW', 'NA', 'CM', 'SS'].includes(c) && !woman && state.character.ancestry !== 'white') {
    const amount = ctx.today(2500);
    ctx.spend(amount, c === 'ZA' || c === 'ZW' || c === 'LS' || c === 'SZ' ? 'Lobola (bride price)' : 'Bride price', { allowDebt: true });
    ctx.log(`The bride price, negotiated by your uncles over two long afternoons: cattle, or their worth in money.`, '🐄', 'info');
    return amount;
  }
  return 0;
}

export const PrivateLivesModule = {
  id: 'privateLives',
  order: 31,
  setup(engine) {
    engine.bus.on('people:married', ({ ctx }) => { try { marriageMoney(ctx); } catch { /* */ } });
  },
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era || pending(state)) return;
    const rng = rngOf(state);
    if (customs(ctx, rng)) return;
    queer(ctx, rng);
  },
  resolvers: {
    blackmail(ctx, data, optionId) {
      const { state } = ctx;
      const rng = rngOf(state, 1);
      if (optionId === 'pay') { ctx.spend(ctx.today(3000), 'Paid a blackmailer', { allowDebt: true }); ctx.stat('stress', 10); return ctx.log('You paid. You knew you would hear from them again.', '💵', 'bad'); }
      if (rng.chance(0.5)) {
        ctx.emit('legal:offense', { offenseId: 'grossIndecency', context: 'a blackmailer\'s letter to the police', caught: true, evidence: 0.6 });
        if (state.career?.job && rng.chance(0.6)) ctx.emit('career:resign', { reason: 'Exposed by a blackmailer' });
        return ctx.log('The letter went to the police. Your name was in the local paper.', '📰', 'bad');
      }
      return ctx.log('You refused, and nothing came of it. You checked the post every morning for a year.', '✉️', 'warn');
    },
    lavender(ctx, data, optionId) {
      const s = ensure(ctx.state);
      if (optionId !== 'yes') return ctx.log('You said no, and went on living carefully.', '🤫', 'info');
      s.lavender = yearNow(ctx.state);
      ctx.stat('happiness', -4);
      return ctx.log('You married. Separate bedrooms, a good front, and an understanding that held, mostly.', '💐', 'warn');
    },
    out(ctx, data, optionId) {
      const s = ensure(ctx.state);
      const rng = rngOf(ctx.state, 2);
      s.out = { year: yearNow(ctx.state), to: optionId };
      if (optionId === 'some') return ctx.log('You told your friends. It was easier than you feared.', '🤝', 'good');
      ctx.stat('happiness', 8);
      return ctx.log(rng.pick(['Your mother cried, then hugged you. Your father took a year.', 'Your parents said they had always known. Your grandmother asked if you were seeing anyone nice.', 'Your father did not speak to you for two years. Your sister came to every Pride.']), '🏳️‍🌈', 'good');
    },
  },
};
