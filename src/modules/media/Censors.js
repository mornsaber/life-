/**
 * Who could stop a book, a canvas or a news story, where and when. Real laws, bodies and
 * episodes, by country and year; anywhere else, a state-run press (world/Regimes.js) means a
 * censor of some kind.
 *
 *   books   obscenity law (Britain 1857–1959 until the Lady Chatterley trial of 1960; America's
 *           Comstock Act 1873 until the 1960s rulings; Ireland's Censorship Board 1929–67;
 *           France before the press law of 1881), and the dictatorships' censors (the Tsar's,
 *           Glavlit 1922–90, the Nazi Reich Chamber of Literature 1933–45, Franco 1939–77,
 *           Salazar 1933–74, the Eastern bloc 1948–89, China from 1949, apartheid's
 *           Publications Control Board 1963–94, the Islamic Republic from 1979).
 *   art     the Nazi purge of "degenerate art" (1937) and the painting bans; socialist realism,
 *           required in the USSR from 1934 and in the Eastern bloc 1949–56; Mao's China.
 *   press   the dictatorships' press laws, and wartime censorship in the democracies.
 *
 * Each entry: [from, until (exclusive), countries, { name, risk, ... }]. risk is the yearly chance
 * a frank work or story is caught. `deadly` marks the years when it could mean the camps.
 */
import { yearNow } from '../world/Eras.js';
import { regimeHere } from '../world/Regimes.js';

const BLOC = ['PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'AL'];
/** Nazi rule: Germany from 1933, Austria from the Anschluss (1938), Bohemia-Moravia from 1939. */
const nazi = (o) => [[1933, 1945, ['DE'], { ...o, deadly: [1933, 1945] }], [1938, 1945, ['AT'], { ...o, deadly: [1938, 1945] }], [1939, 1945, ['CZ'], { ...o, deadly: [1939, 1945] }]];
const USSR = ['RU', 'UA', 'BY', 'LT', 'LV', 'EE', 'GE', 'AM', 'AZ', 'KZ', 'UZ', 'KG', 'TJ', 'TM', 'MD'];

export const BOOK_CENSORS = [
  [1804, 1905, ['RU', 'UA', 'PL', 'LT', 'LV', 'EE', 'FI'], { name: 'the Tsar\'s censorship committee', risk: 0.3, fate: 'Your book was banned by the censors and the edition pulped. The gendarmes took an interest in you.' }],
  [1922, 1991, USSR, { name: 'Glavlit, the Soviet censor', risk: 0.5, union: 'the Union of Soviet Writers', unionFrom: 1934, deadly: [1936, 1953], fate: 'Glavlit refused it. You were expelled from the Writers\' Union: no publisher, no ration book for writers, no dacha.' }],
  [1948, 1990, BLOC, { name: 'the state censor\'s office', risk: 0.45, union: 'the writers\' union', unionFrom: 1949, deadly: [1949, 1954], fate: 'The censor\'s office stopped it at the printer. Your name came off the publishing plan.' }],
  ...nazi({ name: 'the Reich Chamber of Literature', risk: 0.6, fate: 'The Reich Chamber of Literature expelled you. Without membership no one may publish you; the Gestapo has your file.' }),
  // Approximation: Mussolini took power in 1922; the press was fully muzzled from 1925–26.
  [1922, 1943, ['IT'], { name: 'the Fascist press office', risk: 0.3, fate: 'The prefect seized the edition. Writers who pushed harder were sent into internal exile (confino) in the south.' }],
  [1939, 1977, ['ES'], { name: 'Franco\'s censorship (the Ministry\'s reader)', risk: 0.4, fate: 'The censor\'s report came back: "denegado". The book could only appear in Mexico or Buenos Aires.' }],
  [1933, 1974, ['PT'], { name: 'the Estado Novo\'s censorship (the "blue pencil")', risk: 0.35, fate: 'The blue pencil struck it out. PIDE, the political police, opened a file on you.' }],
  [1949, 9999, ['CN'], { name: 'the Party\'s propaganda department', risk: 0.5, deadly: [1957, 1977], fate: 'The book was pulled. You were made to write a self-criticism, and the publisher will not touch you.' }],
  [1963, 1994, ['ZA'], { name: 'the Publications Control Board (from 1974, the Directorate of Publications)', risk: 0.35, fate: 'The book was declared "undesirable" and banned in South Africa. Your publisher in London still sells it.' }],
  [1979, 9999, ['IR'], { name: 'the Ministry of Culture and Islamic Guidance', risk: 0.45, fate: 'The Ministry withheld the permit. The book circulates in photocopies, or not at all.' }],
  [1925, 1946, ['JP'], { name: 'the Home Ministry\'s censors (under the Peace Preservation Law)', risk: 0.35, fate: 'The Home Ministry banned the issue. The Special Higher Police (Tokkō) came to talk to you.' }],
  // The democracies' obscenity laws: a trial, not a camp.
  // Approximation: prosecutions went on after the 1959 Act and the 1960 trial, but rarely won.
  [1857, 1960, ['GB'], { name: 'the Obscene Publications Act', risk: 0.15, obscenity: true, fate: 'The police seized the stock and the magistrates ordered it destroyed as obscene. Your publisher apologised in court.' }],
  [1873, 1966, ['US'], { name: 'the Comstock laws', risk: 0.12, obscenity: true, fate: 'The Post Office refused to carry it under the Comstock laws and Boston banned it. Copies sold under the counter.' }],
  [1929, 1967, ['IE'], { name: 'the Censorship of Publications Board', risk: 0.3, obscenity: true, fate: 'The Censorship Board banned it as "indecent or obscene". Half the good writers in Ireland were on the same list.' }],
  [1819, 1881, ['FR'], { name: 'the press laws (outrage to public morals)', risk: 0.12, obscenity: true, fate: 'The prosecutor charged you with outrage to public morals. You were fined, and the passages struck out.' }],
  [1940, 1944, ['FR'], { name: 'the Occupation\'s Liste Otto', risk: 0.5, fate: 'The book went on the Liste Otto and off the shelves. You published nothing under your own name until the Liberation.' }],
];

export const ART_CENSORS = [
  ...nazi({ name: 'the Reich Chamber of Fine Arts', risk: 0.4, fate: 'The Reich Chamber of Fine Arts issued you a painting ban (Malverbot). The Gestapo checks your studio for wet paint.' }),
  [1934, 1988, USSR, { name: 'the doctrine of socialist realism', risk: 0.4, union: 'the artists\' union', deadly: [1936, 1953], fate: 'Your canvases were called "formalist". The Union expelled you: no commissions, no studio, no paint at the state price.' }],
  [1949, 1956, BLOC, { name: 'the state\'s socialist realism', risk: 0.45, union: 'the artists\' union', fate: 'The union called your work bourgeois formalism. Your show was closed and your teaching post given away.' }],
  [1956, 1989, BLOC, { name: 'the cultural commissars', risk: 0.15, fate: 'The show was closed the day before it opened. You hung it in a flat for a weekend instead.' }],
  [1949, 9999, ['CN'], { name: 'the Party\'s line on art (since the Yan\'an Talks)', risk: 0.4, deadly: [1966, 1977], fate: 'Your work was denounced as bourgeois. You were sent to the countryside to learn from the peasants.' }],
];

export const PRESS_CENSORS = [
  // Approximation: Italy only entered the war in 1915.
  [1914, 1919, ['GB', 'FR', 'DE', 'IT', 'AT', 'CA', 'AU', 'NZ'], { name: 'the wartime censor', risk: 0.4, war: true, fate: 'The censor cut the story to nothing. Your editor was warned under the wartime regulations.' }],
  [1917, 1919, ['US'], { name: 'the Espionage and Sedition Acts', risk: 0.25, war: true, fate: 'The Post Office barred the issue from the mails under the Espionage Act.' }],
  [1939, 1946, ['GB', 'CA', 'AU', 'NZ'], { name: 'the Ministry of Information\'s censors', risk: 0.4, war: true, fate: 'The censor stopped it: it would help the enemy. The story waited until after the war.' }],
  [1941, 1946, ['US'], { name: 'the Office of Censorship\'s voluntary code', risk: 0.3, war: true, fate: 'The Office of Censorship asked the paper to hold it, and the paper did.' }],
  ...nazi({ name: 'the Editors Law (Schriftleitergesetz)', risk: 0.6, fate: 'Under the Editors Law you were struck off the register of editors. You may not work for any paper in the Reich.' }),
  [1922, 1991, USSR, { name: 'Glavlit and the Party\'s press department', risk: 0.6, deadly: [1936, 1953], fate: 'The story never ran. You were moved to the agricultural page of a provincial paper.' }],
  [1938, 1966, ['ES'], { name: 'the 1938 Press Law\'s prior censorship', risk: 0.5, fate: 'The censor killed the story. A second offence and the paper loses its licence.' }],
];

const findIn = (list, cc, y) => list.find(([from, until, where]) => where.includes(cc) && y >= from && y < until)?.[3] ?? null;
const cc = (state) => state.character.countryId ?? 'US';

/** The censor of the day for 'books', 'art' or 'press', or null where the work is free. */
export function censorHere(state, field) {
  const y = yearNow(state);
  const list = field === 'art' ? ART_CENSORS : field === 'press' ? PRESS_CENSORS : BOOK_CENSORS;
  const hit = findIn(list, cc(state), y);
  if (hit) return { ...hit, deadlyNow: Boolean(hit.deadly && y >= hit.deadly[0] && y < hit.deadly[1]) };
  // Approximation: anywhere else with a state-run press has a censor of some kind (a junta's,
  // a one-party state's, a colonial governor's). Art is left alone there.
  if (field !== 'art' && regimeHere(state).press === 'state') return { name: 'the government\'s censors', risk: 0.35, fate: field === 'press' ? 'The ministry spiked the story and called your editor in.' : 'The book was banned and the printer warned.', deadlyNow: false };
  return null;
}

/** Socialist realism (or its like) is required here now: the Party line is the only line. */
export function partyLineHere(state, field = 'books') {
  const c = censorHere(state, field);
  return Boolean(c?.union && yearNow(state) >= (c.unionFrom ?? 0));
}
