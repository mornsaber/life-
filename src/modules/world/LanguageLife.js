/**
 * Language in everyday life: the minority tongue spoken at home and the states that tried to stamp
 * it out, the second language taught at school, and the accent people judge you by.
 *
 *   Home tongues    Welsh, Scottish Gaelic, Irish, Breton, Basque, Catalan, Kurdish, Sámi and Māori,
 *                   spoken at home by a share of the families in their heartlands that falls with
 *                   the century (Approximation: one curve per language, scaled by town).
 *   Suppression     the Welsh Not hung round a child's neck (Victorian Wales); Gaelic beaten out of
 *                   Highland children after the 1872 Education Act; the bata scóir tally stick in
 *                   Ireland's national schools; Breton punished with "le symbole" in French schools;
 *                   Basque and Catalan banned from public life under Franco (1939–75); Kurdish
 *                   banned in Turkey by Law 2932 (1983–91) and kept out of schools and broadcasting
 *                   long after; Norwegianisation of the Sámi; Māori strapped out of children at the
 *                   Native Schools.
 *   Revival         Irish compulsory in the Free State's schools (1922); the Welsh Language Acts
 *                   (1967, 1993) and S4C (1982); Diwan schools (1977); the autonomy statutes of 1979
 *                   (Basque and Catalan co-official); Te Kōhanga Reo (1982) and the Māori Language
 *                   Act (1987); the Sámi Parliaments (1989, 1993); Kurdish television (TRT 6, 2009).
 *   School language Russian in the Soviet republics (1938) and the bloc (1949–89); English after;
 *                   French in British grammar schools; English in Japan after 1947; German banned
 *                   from American schools in the First World War panic (Nebraska's 1919 Siman Act,
 *                   struck down in Meyer v. Nebraska, 1923).
 *   Accent          an immigrant's accent at the interview; a regional accent in the age of BBC
 *                   Received Pronunciation, and the elocution lessons that "corrected" it.
 *
 * state.languageLife = { tongue, speaks, learner, school, schoolLang, accent, seen: {} }
 * Its own random stream. The home tongue is kept apart from state.migration.languages, so it
 * never counts as a foreign language for the proficiency credential (world/Languages.js).
 */
import { Random } from '../../core/Random.js';
import { yearNow } from './Eras.js';
import { COUNTRIES, FOREIGN_CITIES } from './Countries.js';
import { nativeLanguages, birthCountryOf, LANGUAGE_FLUENT } from './Immigration.js';

const sideRng = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 2654435761) ^ ((state.character?.age ?? 0) * 8191 + 7717 + salt)) >>> 0);
const cc = (state) => state.character?.countryId ?? 'US';
const lerp = (y, pts) => { if (y <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const [y0, a] = pts[i - 1]; const [y1, b] = pts[i]; return a + ((b - a) * (y - y0)) / (y1 - y0); } return pts.at(-1)[1]; };

/** Each tongue: the share of families in the heartland speaking it at home, by year (1 = the heartland's peak). */
export const TONGUES = {
  Welsh: { icon: '🐉', curve: [[1850, 1], [1900, 0.85], [1950, 0.6], [1990, 0.45], [2025, 0.45]], towns: { aberystwyth: 0.95, llandudno: 0.7, brecon: 0.4, cardiff: 0.15 } },
  'Scottish Gaelic': { icon: '🏴', curve: [[1850, 1], [1900, 0.8], [1950, 0.6], [2000, 0.4], [2025, 0.4]], towns: { stornoway: 0.95, fortwilliam: 0.5, oban: 0.45, inverness: 0.25 } },
  Irish: { icon: '☘️', curve: [[1845, 1], [1900, 0.6], [1950, 0.5], [2025, 0.4]], towns: { dingle: 0.9, clifden: 0.9, letterkenny: 0.4, galway: 0.3, tralee: 0.2 } },
  Breton: { icon: '⚫', curve: [[1914, 1], [1950, 0.6], [1980, 0.2], [2025, 0.06]], towns: { morlaix: 0.9, brest: 0.4 } },
  Basque: { icon: '🟢', curve: [[1900, 1], [1975, 0.75], [2025, 0.8]], towns: { gernika: 0.8, bilbao: 0.2 } },
  Catalan: { icon: '🟨', curve: [[1900, 1], [1975, 0.8], [2025, 0.85]], towns: { olot: 0.95, laseu: 0.95, barcelona: 0.7 } },
  Kurdish: { icon: '☀️', curve: [[1900, 1], [2025, 1]], towns: { diyarbakir: 0.75, erbil: 0.95, kermanshah: 0.6 } },
  Sámi: { icon: '🦌', curve: [[1850, 1], [1950, 0.6], [2025, 0.5]], towns: { storuman: 0.15, lycksele: 0.12, bardufoss: 0.1, tromso: 0.06 } },
  Māori: { icon: '🌿', curve: [[1850, 1], [1920, 0.95], [1960, 0.5], [1980, 0.2], [2025, 0.25]], ancestry: { NZ: 'indigenous' } },
};

/** The state stamping a tongue out, here and now (null: no one is): { school, public, text }. */
export function suppression(tongue, c, y) {
  switch (tongue) {
    case 'Welsh': return y < 1900 ? { school: 'At school, speak Welsh and the teacher hangs the Welsh Not round your neck: a wooden board on a string. Whoever wears it at the end of the day is beaten.' } : null;
    case 'Scottish Gaelic': return y >= 1872 && y < 1950 ? { school: 'At school the lessons are all in English. Speak Gaelic in the playground and the teacher\'s strap or the stick comes out.' } : null;
    case 'Irish': return c === 'IE' && y < 1922 ? { school: 'At the national school a tally stick hangs round your neck: a notch each time you speak Irish, and a beating for every notch at the end of the day.' } : null;
    case 'Breton': return y >= 1880 && y < 1960 ? { school: 'At school, speak Breton and the teacher hands you "le symbole", a clog or a slate to wear until you catch another child speaking it.' } : null;
    case 'Basque': case 'Catalan': return y >= 1939 && y < 1976 ? { school: `School is in Castilian only. ${tongue} is for home, and for whispering.`, public: `Under Franco ${tongue} is banned from public life: signs in shops say "Speak the language of the Empire", and a policeman tells you to "speak Christian".` } : null;
    case 'Kurdish': if (c === 'TR') return y >= 1983 && y < 1991 ? { school: 'School is in Turkish only; Kurdish is the language you are slapped for.', public: 'Kurdish is banned by law: songs, books, even cassettes. People are arrested for singing at weddings.' } : y >= 1924 && y < 2003 ? { school: 'School is in Turkish only, and the teacher calls Kurdish a "dialect". You are punished for using it.' } : null;
      if (c === 'IR') return y >= 1925 && y < 1979 ? { school: 'School is in Persian only: the Shah\'s state wants one language.' } : null;
      return null;
    case 'Sámi': return y >= 1880 && y < 1960 ? { school: 'You are sent to the boarding school, where Sámi is forbidden and the teachers mean to make you Norwegian (or Swedish).' } : null;
    case 'Māori': return y >= 1900 && y < 1970 ? { school: 'At the Native School the rule is English only. Speak Māori and you get the strap.' } : null;
    default: return null;
  }
}

/** Milestones of revival: [tongue, country|null, year, text]. */
const REVIVAL = [
  ['Irish', 'IE', 1922, 'The new Free State makes Irish compulsory in every school and the first official language.'],
  ['Irish', 'IE', 1972, 'Raidió na Gaeltachta goes on air.'],
  ['Irish', 'IE', 1996, 'Teilifís na Gaeilge, the Irish-language channel (TG4), goes on air.'],
  ['Welsh', null, 1967, 'The Welsh Language Act: Welsh may be used in the courts.'],
  ['Welsh', null, 1982, 'S4C, the Welsh-language channel, goes on air, after Gwynfor Evans threatened to fast to death for it.'],
  ['Welsh', null, 1993, 'The Welsh Language Act 1993: Welsh and English on an equal footing in public life.'],
  ['Scottish Gaelic', null, 1985, 'The first Gaelic-medium primary classes open.'],
  ['Breton', null, 1977, 'The first Diwan school opens: lessons in Breton, run by parents.'],
  ['Basque', null, 1979, 'The Statute of Gernika: Basque is co-official with Castilian, and the ikastolas come out of hiding.'],
  ['Catalan', null, 1979, 'The Statute of Autonomy: Catalan is co-official again. TV3 follows in 1983.'],
  ['Kurdish', 'TR', 2009, 'TRT 6, a state television channel in Kurdish, goes on air.'],
  ['Kurdish', 'IQ', 1992, 'The Kurdistan Region elects its own parliament: Kurdish is the language of school and government.'],
  ['Māori', 'NZ', 1982, 'Te Kōhanga Reo: "language nests" where grandparents teach the under-fives in Māori.'],
  ['Māori', 'NZ', 1987, 'The Māori Language Act: te reo Māori is an official language of New Zealand.'],
  ['Sámi', 'NO', 1989, 'The Sámi Parliament of Norway opens in Karasjok.'],
  ['Sámi', 'SE', 1993, 'The Sámi Parliament of Sweden opens.'],
];

/** The language your school teaches as a second language, here and now (null: none worth naming). */
export function schoolLanguage(state) {
  const y = yearNow(state);
  const c = cc(state);
  const native = nativeLanguages(c);
  const SOVIET = ['UA', 'BY', 'MD', 'GE', 'AM', 'AZ', 'KZ', 'KG', 'TJ', 'TM', 'UZ', 'EE', 'LV', 'LT'];
  if (SOVIET.includes(c) && y >= 1938 && y < 1991) return { lang: 'Russian', note: 'Russian is compulsory in every Soviet school (since 1938).' };
  if (['PL', 'CZ', 'SK', 'HU', 'BG'].includes(c) && y >= 1949 && y < 1990) return { lang: 'Russian', note: 'Russian is compulsory: the language of the fraternal Soviet Union.' };
  if (c === 'CN' && y >= 1950 && y < 1960) return { lang: 'Russian', note: 'Russian is the foreign language of the day, taught by teachers a lesson ahead of you.' };
  if (c === 'CN' && y >= 1960 && y < 1978) return null;
  if (c === 'IE' && y >= 1922) return { lang: 'Irish', note: 'Irish is compulsory at school, and the Leaving Cert depends on it.' };
  if (c === 'US' && y >= 1917 && y < 1923) return { lang: 'Latin', note: 'German has been dropped from the school: since America entered the war it is the enemy\'s language, and some states have banned teaching it.' };
  if (c === 'GB' && y >= 1990 && stateOf(state) === 'GB-WLS') return { lang: 'Welsh', note: 'Welsh is compulsory at school in Wales (to 14 from 1990, to 16 from 1999).' };
  if (['GB', 'AU', 'NZ'].includes(c) && y >= 1900) return { lang: 'French', note: y < 1965 ? 'French and Latin are taught at the grammar school.' : 'French at school: a vocabulary test every Friday.' };
  if (c === 'US' && y >= 1923) return { lang: 'Spanish', note: 'Two years of a foreign language for the college transcript: Spanish, mostly.' };
  if (c === 'CA' && y >= 1969) return { lang: native.includes('French') && native[0] === 'French' ? 'English' : 'French', note: 'The second official language, taught from primary school (Official Languages Act, 1969).' };
  if (c === 'JP' && y >= 1947) return { lang: 'English', note: 'English from middle school: grammar and translation, rarely spoken.' };
  if (!native.includes('English') && y >= 1950) return { lang: 'English', note: 'English is the foreign language at school.' };
  return null;
}
const stateOf = (state) => FOREIGN_CITIES[state.character?.regionId]?.state ?? null;

const mine = (state) => (state.languageLife ??= { tongue: null, speaks: false, seen: {} });
export const languageLifeOf = (state) => state.languageLife ?? null;

/** The tongue your birthplace would give you, and the share who spoke it at home that year. */
export function homeTongueOdds(state) {
  const town = state.character?.regionId;
  const y = yearNow(state);
  for (const [lang, t] of Object.entries(TONGUES)) {
    const base = t.towns?.[town] ?? (t.ancestry?.[cc(state)] && state.character?.ancestry === t.ancestry[cc(state)] ? 1 : 0);
    if (base) return { lang, odds: Math.min(1, base * lerp(y, t.curve)) };
  }
  return null;
}

function childhood(ctx, rng) {
  const { state } = ctx;
  const ll = mine(state);
  const age = state.character.age;
  const y = yearNow(state);
  if (!ll.rolled) {
    ll.rolled = true;
    const h = age <= 6 ? homeTongueOdds(state) : null;
    if (h && rng.chance(h.odds)) { ll.tongue = h.lang; ll.speaks = true; ctx.log(`Your family speaks ${h.lang} at home: it is your first language.`, TONGUES[h.lang].icon, 'info'); }
  }
  const sup = ll.speaks && ll.tongue ? suppression(ll.tongue, cc(state), y) : null;
  if (sup?.school && age >= 6 && age <= 12 && !ll.seen.school) {
    ll.seen.school = y;
    ctx.prompt({ type: 'languageLife.school', icon: TONGUES[ll.tongue].icon, title: `${ll.tongue} at School`, text: sup.school, data: { tongue: ll.tongue }, options: [
      { id: 'keep', label: `🏠 Keep speaking ${ll.tongue} at home`, hint: 'And keep your head down at school' },
      { id: 'drop', label: '🤐 Give it up', hint: 'It only brings trouble' },
    ] });
    return;
  }
  if (age === 12 && !ll.school) {
    const s = schoolLanguage(state);
    if (!s || s.lang === ll.tongue) return;
    ll.school = y;
    ll.schoolLang = s.lang;
    const native = nativeLanguages(birthCountryOf(state));
    if (state.migration && !native.includes(s.lang)) state.migration.languages[s.lang] = Math.max(state.migration.languages[s.lang] ?? 0, Math.round(15 + (state.stats.smarts ?? 50) / 5));
    ctx.log(`${s.note}`, '📖', 'info');
  }
}

function adulthood(ctx, rng) {
  const { state } = ctx;
  const ll = mine(state);
  const y = yearNow(state);
  const c = cc(state);
  if (ll.speaks && ll.tongue) {
    const sup = suppression(ll.tongue, c, y);
    const key = `public.${ll.tongue}.${sup?.public ? Math.floor(y / 10) : 0}`;
    if (sup?.public && state.character.age >= 16 && !ll.seen[key] && rng.chance(0.35)) {
      ll.seen[key] = y;
      ctx.prompt({ type: 'languageLife.public', icon: TONGUES[ll.tongue].icon, title: `Speaking ${ll.tongue}`, text: sup.public, data: { tongue: ll.tongue }, options: [
        { id: 'quiet', label: '🤫 Switch languages in public', hint: 'Keep it for home' },
        { id: 'defy', label: `🗣️ Keep speaking ${ll.tongue}`, hint: 'A fine, or worse', tone: 'danger' },
      ] });
      return;
    }
    for (const [tongue, where, year, text] of REVIVAL) {
      if (tongue !== ll.tongue || (where && where !== c) || y !== year || ll.seen[`rev.${year}`]) continue;
      ll.seen[`rev.${year}`] = true;
      ctx.stat('happiness', 2);
      ctx.log(`${text}`, TONGUES[tongue].icon, 'good');
    }
  }
  accent(ctx, rng);
}

/** Judged by your accent: the immigrant at the interview, the regional voice in the age of RP. */
function accent(ctx, rng) {
  const { state } = ctx;
  const ll = mine(state);
  const age = state.character.age;
  if (age < 18 || age > 65 || ll.accent === 'softened' || !rng.chance(0.06)) return;
  const y = yearNow(state);
  const c = cc(state);
  const born = birthCountryOf(state);
  const here = COUNTRIES[c]?.languages ?? ['English'];
  const native = nativeLanguages(born);
  const migrant = born !== c && !here.some((l) => native.includes(l));
  if (migrant && (state.migration?.languages?.[here[0]] ?? 0) >= LANGUAGE_FLUENT * 0.5) {
    if (ll.seen[`accent.${Math.floor(age / 10)}`]) return;
    ll.seen[`accent.${Math.floor(age / 10)}`] = y;
    const war = c === 'US' && born === 'DE' && (y === 1917 || y === 1918) ? ' With America at war with Germany, your accent gets you called a Hun in the street; some neighbours have anglicised their names.' : '';
    ctx.prompt({ type: 'languageLife.accent', icon: '🗣️', title: 'Your Accent', text: `At an interview, the manager made you repeat yourself twice, then asked where you are "really" from.${war} Your ${here[0]} is good; your accent is from home.`, data: {}, options: [
      { id: 'classes', label: y >= 1990 ? '🎙️ Accent-reduction classes' : '🎙️ Elocution lessons', hint: 'Money and a year of drills' },
      { id: 'own', label: '💪 It\'s my voice', hint: 'Their problem, not yours' },
    ] });
    return;
  }
  // The regional voice in Britain before the 1970s, when RP was the voice of the BBC, the bar and the officers' mess.
  if (c === 'GB' && born === 'GB' && y >= 1922 && y < 1975 && !ll.seen.rp && (state.career?.job?.grade ?? 0) >= 4) {
    ll.seen.rp = y;
    ctx.prompt({ type: 'languageLife.accent', icon: '🎙️', title: 'The Right Accent', text: 'A senior man takes you aside: you are good, but your accent will hold you back. "The BBC way of speaking" is what gets on in this world. He knows an elocution teacher.', data: {}, options: [
      { id: 'classes', label: '🎙️ Elocution lessons', hint: 'Round vowels, dropped aitches restored' },
      { id: 'own', label: '💪 Keep your own voice' },
    ] });
  }
}

export const LanguageLifeModule = {
  id: 'languageLife',
  order: 42.6,
  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character?.alive) return;
    const rng = sideRng(state, 1);
    if (state.character.age <= 15) childhood(ctx, rng);
    else adulthood(ctx, rng);
  },
  resolvers: {
    school(ctx, data, optionId) {
      const ll = mine(ctx.state);
      if (optionId === 'drop') { ll.speaks = false; ll.lost = true; ctx.stat('happiness', -2); return ctx.log(`You stopped speaking ${data.tongue}. Years later you understand your grandmother, but can't answer her.`, '🤐', 'info'); }
      ctx.stat('stress', 2);
      ctx.log(`You kept ${data.tongue} for home and chapel, and English (or the state's language) for school. Two worlds, two tongues.`, TONGUES[data.tongue]?.icon ?? '🗣️', 'info');
    },
    public(ctx, data, optionId) {
      const { state } = ctx;
      if (optionId === 'quiet') return ctx.log(`You speak ${data.tongue} only at home now, with the shutters closed.`, '🤫', 'info');
      const rng = sideRng(state, 4);
      if (rng.chance(0.3)) {
        ctx.spend(ctx.today(150), 'Fine for speaking a banned language', { allowDebt: true });
        ctx.stat('stress', 6);
        return ctx.log(`A policeman heard you speaking ${data.tongue}. A fine, a lecture, and your name taken.`, '👮', 'bad');
      }
      ctx.stat('happiness', 2);
      ctx.log(`You kept speaking ${data.tongue}, in the market and the bar. Others joined in.`, TONGUES[data.tongue]?.icon ?? '🗣️', 'good');
    },
    accent(ctx, data, optionId) {
      const ll = mine(ctx.state);
      if (optionId === 'own') { ctx.stat('happiness', 1); return ctx.log('You kept your own voice. Some doors stuck; the right people didn\'t care.', '💪', 'info'); }
      if (!ctx.spend(ctx.today(800), 'Elocution / accent lessons')) return ctx.toast('Not enough cash for lessons', 'warn');
      ll.accent = 'softened';
      if (typeof ctx.state.career?.job?.performance === 'number') ctx.state.career.job.performance = Math.min(100, ctx.state.career.job.performance + 3);
      ctx.log('A year of lessons. Your vowels are rounder; your mother says you sound like a stranger.', '🎙️', 'info');
    },
  },
};
