/**
 * Flags as images. Today's flags are the flag-icons set (MIT licence, icons/flags/LICENSE-flag-icons.txt);
 * flags that no longer fly are drawn here as simple SVGs: the US flag with its stars of the year, the
 * Union Flag before Ireland joined, the Soviet red flag, the Qing dragon flag, the Kaiser's tricolour,
 * the Kingdom of Italy's, Bourbon France's white flag, Canada's Red Ensign and others.
 *
 * Germany 1933–45 is shown with the black-white-red tricolour the Reich also flew, not the swastika flag.
 */
import { periodFlag, getEraState } from '../modules/world/Eras.js';
import { COUNTRIES } from '../modules/world/Countries.js';

const W = 60;
const H = 45;
const wrap = (body, title) => `<svg class="flag-img" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}"><title>${title}</title>${body}</svg>`;
const bands = (colors, vertical = false) => colors.map((c, i) => (vertical
  ? `<rect x="${(i * W) / colors.length}" y="0" width="${W / colors.length + 0.5}" height="${H}" fill="${c}"/>`
  : `<rect x="0" y="${(i * H) / colors.length}" width="${W}" height="${H / colors.length + 0.5}" fill="${c}"/>`)).join('');
const star = (cx, cy, r, fill) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.4 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`;
  });
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
};
/** The Union Flag (with or without St Patrick's saltire), scaled into a box. */
const union = (w, h, patrick = true) => `<svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 60 30" preserveAspectRatio="none">
  <rect width="60" height="30" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/>
  ${patrick ? '<path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" stroke-width="2"/>' : ''}
  <path d="M30,0 V30 M0,15 H60" stroke="#fff" stroke-width="10"/><path d="M30,0 V30 M0,15 H60" stroke="#C8102E" stroke-width="6"/></svg>`;

const DRAW = {
  usStars({ n }) {
    const stripes = Array.from({ length: 13 }, (_, i) => `<rect x="0" y="${(i * H) / 13}" width="${W}" height="${H / 13 + 0.3}" fill="${i % 2 ? '#fff' : '#B22234'}"/>`).join('');
    const cw = W * 0.4;
    const ch = (H * 7) / 13;
    const cols = Math.ceil(Math.sqrt(n * (cw / ch)));
    const rows = Math.ceil(n / cols);
    let stars = '';
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      stars += star(((c + 0.5) * cw) / cols, ((r + 0.5) * ch) / rows, Math.min(cw / cols, ch / rows) * 0.36, '#fff');
    }
    return wrap(`${stripes}<rect width="${cw}" height="${ch}" fill="#3C3B6E"/>${stars}`, `The Stars and Stripes (${n} stars)`);
  },
  gbPre1801: () => wrap(union(W, H, false), 'The Union Flag of Great Britain (1707–1800)'),
  ussr: () => wrap(`<rect width="${W}" height="${H}" fill="#CC0000"/>${star(12, 7, 3, 'none').replace('fill="none"', 'fill="none" stroke="#FFD700" stroke-width="0.8"')}<g fill="none" stroke="#FFD700" stroke-width="1.4" stroke-linecap="round"><path d="M8.5 13.5 A5 5 0 1 0 15.5 19.5"/><path d="M9 21.5 L15.5 15"/><path d="M14 13.5 L17 16.5"/></g>`, 'The flag of the Soviet Union'),
  prussia: () => wrap(bands(['#111', '#fff']), 'The flag of Prussia'),
  germanEmpire: () => wrap(bands(['#111', '#fff', '#DD0000']), 'The black-white-red of the German Reich'),
  sardinia: () => wrap(`<rect width="${W}" height="${H}" fill="#1F4E9E"/><rect x="18" y="10" width="24" height="25" fill="#C8102E"/><rect x="27.5" y="10" width="5" height="25" fill="#fff"/><rect x="18" y="20" width="24" height="5" fill="#fff"/>`, 'The flag of the Kingdom of Sardinia'),
  italyKingdom: () => wrap(`${bands(['#009246', '#fff', '#CE2B37'], true)}<rect x="24" y="15" width="12" height="15" fill="#1F4E9E"/><rect x="25" y="16" width="10" height="13" fill="#C8102E"/><rect x="29" y="16" width="2" height="13" fill="#fff"/><rect x="25" y="21.5" width="10" height="2" fill="#fff"/><text x="30" y="14.5" font-size="5" text-anchor="middle" fill="#B8860B">♛</text>`, 'The flag of the Kingdom of Italy'),
  bourbon: () => wrap(`<rect width="${W}" height="${H}" fill="#F8F6EE" stroke="#ccc"/><text x="30" y="30" font-size="18" text-anchor="middle" fill="#C9A227">⚜</text>`, 'The white flag of Bourbon France'),
  qing: () => wrap(`<rect width="${W}" height="${H}" fill="#F5C400"/><path d="M8,30 C14,18 22,34 30,22 C36,13 44,28 52,16" fill="none" stroke="#1D4F9C" stroke-width="3.2" stroke-linecap="round"/><circle cx="52" cy="11" r="3.2" fill="#C8102E"/><circle cx="9" cy="30" r="2.2" fill="#1D4F9C"/>`, 'The Yellow Dragon Flag of the Qing'),
  fiveRaces: () => wrap(bands(['#C8102E', '#F5C400', '#3B6BC4', '#fff', '#111']), 'The Five Races Under One Union flag'),
  iranLionSun: () => wrap(`${bands(['#239F40', '#fff', '#DA0000'])}<text x="30" y="27" font-size="11" text-anchor="middle" fill="#C9A227">🦁</text>`, 'The Lion and Sun flag of Iran'),
  redEnsign: () => wrap(`<rect width="${W}" height="${H}" fill="#C8102E"/>${union(W / 2, H / 2)}<path d="M40,18 h10 v8 q0,6 -5,8 q-5,-2 -5,-8 z" fill="#fff" stroke="#999" stroke-width="0.6"/>`, 'The Red Ensign'),
  southAfrica1928: () => wrap(`${bands(['#FF7F00', '#fff', '#002395'])}${union(10, 7)}`, 'The flag of the Union of South Africa'),
  brazilEmpire: () => wrap(`<rect width="${W}" height="${H}" fill="#009B3A"/><polygon points="30,5 55,22.5 30,40 5,22.5" fill="#FEDF00"/><circle cx="30" cy="22.5" r="7" fill="#009B3A" stroke="#fff" stroke-width="1"/><text x="30" y="16" font-size="6" text-anchor="middle" fill="#B8860B">♛</text>`, 'The flag of the Empire of Brazil'),
  egyptKingdom: () => wrap(`<rect width="${W}" height="${H}" fill="#2E8B57"/><circle cx="27" cy="22.5" r="9" fill="#fff"/><circle cx="30" cy="22.5" r="7.5" fill="#2E8B57"/>${star(34, 16, 2, '#fff')}${star(37, 22.5, 2, '#fff')}${star(34, 29, 2, '#fff')}`, 'The flag of the Kingdom of Egypt'),
  portugalMonarchy: () => wrap(`${bands(['#1F3F8F', '#fff'], true)}<rect x="24" y="13" width="12" height="16" rx="2" fill="#fff" stroke="#C8102E" stroke-width="1.6"/><text x="30" y="12" font-size="6" text-anchor="middle" fill="#B8860B">♛</text>`, 'The flag of the Kingdom of Portugal'),
  libyaGreen: () => wrap(`<rect width="${W}" height="${H}" fill="#009A00"/>`, 'The green flag of Libya'),
  // States that split off or were merged: the German and Italian states before unification, the
  // Boer republics, the Free Cities, the divided Germany, Yemen and Vietnam.
  bavaria: () => {
    let d = '';
    for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) {
      const x = c * (W / 8) - (r % 2 ? W / 16 : 0);
      const y = r * (H / 5);
      d += `<polygon points="${x},${y} ${x + W / 16},${y + H / 10} ${x},${y + H / 5} ${x - W / 16},${y + H / 10}" fill="${(r + c) % 2 ? '#0098D4' : '#fff'}"/>`;
    }
    return wrap(`<rect width="${W}" height="${H}" fill="#fff"/>${d}`, 'The flag of the Kingdom of Bavaria');
  },
  wurttemberg: () => wrap(bands(['#111', '#DD0000']), 'The flag of the Kingdom of Württemberg'),
  saxony: () => wrap(bands(['#fff', '#009B3A']), 'The flag of the Kingdom of Saxony'),
  baden: () => wrap(bands(['#FFD700', '#DD0000', '#FFD700']), 'The flag of the Grand Duchy of Baden'),
  hamburg: () => wrap(`<rect width="${W}" height="${H}" fill="#DD0000"/><rect x="22" y="16" width="16" height="16" fill="#fff"/><rect x="20" y="12" width="5" height="6" fill="#fff"/><rect x="35" y="12" width="5" height="6" fill="#fff"/><rect x="27.5" y="8" width="5" height="9" fill="#fff"/><rect x="28" y="24" width="4" height="8" fill="#DD0000"/>`, 'The flag of the Free and Hanseatic City of Hamburg'),
  frankfurt: () => wrap(`${bands(['#DD0000', '#fff'])}<text x="30" y="29" font-size="13" text-anchor="middle" fill="#fff" stroke="#DD0000" stroke-width="0.4">🦅</text>`, 'The flag of the Free City of Frankfurt'),
  hesse: () => wrap(bands(['#DD0000', '#fff']), 'The flag of the Electorate of Hesse'),
  weimar: () => wrap(bands(['#111', '#DD0000', '#FFCE00']), 'The black-red-gold of the Weimar Republic'),
  twoSicilies: () => wrap(`<rect width="${W}" height="${H}" fill="#F8F6EE" stroke="#ccc"/><rect x="21" y="12" width="18" height="21" rx="3" fill="#1F4E9E"/><text x="30" y="27" font-size="11" text-anchor="middle" fill="#C9A227">⚜</text>`, 'The flag of the Kingdom of the Two Sicilies'),
  papal: () => wrap(`${bands(['#FFE000', '#fff'], true)}<text x="45" y="28" font-size="13" text-anchor="middle" fill="#C9A227">⚿</text>`, 'The flag of the Papal States'),
  habsburg: () => wrap(bands(['#111', '#FFD700']), 'The black-gold flag of the Habsburg monarchy'),
  krakow: () => wrap(`${bands(['#fff', '#1F4E9E'])}`, 'The flag of the Free City of Kraków'),
  danzig: () => wrap(`<rect width="${W}" height="${H}" fill="#C8102E"/><text x="15" y="12" font-size="7" text-anchor="middle" fill="#FFD700">♛</text><text x="15" y="23" font-size="9" text-anchor="middle" fill="#fff">✠</text><text x="15" y="34" font-size="9" text-anchor="middle" fill="#fff">✠</text>`, 'The flag of the Free City of Danzig'),
  transvaal: () => wrap(`${bands(['#DD0000', '#fff', '#1F4E9E'])}<rect width="${W / 4}" height="${H}" fill="#009B3A"/>`, 'The Vierkleur of the South African Republic'),
  orangeFreeState: () => {
    const sh = H / 7;
    const stripes = Array.from({ length: 7 }, (_, k) => `<rect x="0" y="${k * sh}" width="${W}" height="${sh + 0.3}" fill="${k % 2 ? '#F7941D' : '#fff'}"/>`).join('');
    const cw = W * 0.35;
    const canton = ['#DD0000', '#fff', '#1F4E9E'].map((c, k) => `<rect x="0" y="${k * sh}" width="${cw}" height="${sh + 0.3}" fill="${c}"/>`).join('');
    return wrap(`${stripes}${canton}`, 'The flag of the Orange Free State');
  },
  blueEnsign: () => wrap(`<rect width="${W}" height="${H}" fill="#012169"/>${union(W / 2, H / 2)}<circle cx="45" cy="30" r="6" fill="#fff" stroke="#999" stroke-width="0.6"/>`, 'The Blue Ensign of a British colony'),
  zulu: () => wrap(`<rect width="${W}" height="${H}" fill="#7A4A1D"/><text x="30" y="30" font-size="18" text-anchor="middle">🛡️</text>`, 'The shield of the Zulu Kingdom'),
  quaiti: () => wrap(`${bands(['#DD0000', '#FFD700'])}<circle cx="30" cy="22.5" r="6" fill="#1F4E9E"/>`, 'The flag of the Qu\'aiti Sultanate'),
  gdr: () => wrap(`${bands(['#111', '#DD0000', '#FFCE00'])}<circle cx="30" cy="22.5" r="8" fill="#DD0000" stroke="#FFCE00" stroke-width="1"/><g fill="none" stroke="#FFCE00" stroke-width="1.1" stroke-linecap="round"><path d="M26.5 26 L30 18.5 L33.5 26"/><path d="M30 17 V25"/><path d="M28 17 H32"/><path d="M25.5 22 A5 3.2 0 0 0 34.5 22"/></g>`, 'The flag of the German Democratic Republic'),
  southVietnam: () => wrap(`<rect width="${W}" height="${H}" fill="#FFDA00"/>${[18, 22.5, 27].map((y) => `<rect x="0" y="${y - 1.4}" width="${W}" height="2.8" fill="#DA251D"/>`).join('')}`, 'The flag of the Republic of Vietnam'),
  southYemen: () => wrap(`${bands(['#CE1126', '#fff', '#111'])}<polygon points="0,0 22,22.5 0,45" fill="#3D8ED0"/>${star(7, 22.5, 4.5, '#CE1126')}`, 'The flag of the People\'s Democratic Republic of Yemen'),
  // Flags of their decades (the flag-icons set has today's).
  romaniaRSR: () => wrap(`${bands(['#002B7F', '#FCD116', '#CE1126'], true)}<circle cx="30" cy="22.5" r="6" fill="#1A7A3A" stroke="#C9A227" stroke-width="0.8"/>${star(30, 17, 2, '#CE1126')}`, 'The flag of the Socialist Republic of Romania'),
  bulgariaPRB: () => wrap(`${bands(['#fff', '#00966E', '#D62612'])}<circle cx="11" cy="15" r="5.5" fill="#D62612" stroke="#C9A227" stroke-width="0.8"/><text x="11" y="17.5" font-size="6" text-anchor="middle" fill="#C9A227">🦁</text>`, 'The flag of the People\'s Republic of Bulgaria'),
  albaniaPSR: () => wrap(`<rect width="${W}" height="${H}" fill="#E41E20"/><text x="30" y="32" font-size="20" text-anchor="middle">🦅</text>${star(30, 9, 3.4, '#E41E20').replace('/>', ' stroke="#FFD700" stroke-width="0.9"/>')}`, 'The flag of the People\'s Socialist Republic of Albania'),
  hungaryPR: () => wrap(`${bands(['#CD2A3E', '#fff', '#436F4D'])}<circle cx="30" cy="22.5" r="6" fill="#436F4D" stroke="#C9A227" stroke-width="0.8"/>${star(30, 17.5, 2, '#CD2A3E')}`, 'The flag of the Hungarian People\'s Republic (1949–56)'),
  greeceCross: () => wrap(`<rect width="${W}" height="${H}" fill="#0D5EAF"/><rect x="25" y="0" width="10" height="${H}" fill="#fff"/><rect x="0" y="17.5" width="${W}" height="10" fill="#fff"/>`, 'The cross flag of Greece (on land, before 1978)'),
  spainFranco: () => wrap(`${bands(['#C60B1E', '#FFC400', '#FFC400', '#C60B1E'])}<text x="22" y="30" font-size="15" text-anchor="middle">🦅</text>`, 'The flag of Franco\'s Spain, with the eagle of St John'),
  spainRepublic: () => wrap(bands(['#C60B1E', '#FFC400', '#6C3082']), 'The tricolour of the Second Spanish Republic'),
  jerseyOld: () => wrap(`<rect width="${W}" height="${H}" fill="#fff"/><path d="M0,0 L60,45 M60,0 L0,45" stroke="#DF112D" stroke-width="7"/>`, 'The flag of Jersey (before the 1981 badge)'),
  stGeorge: () => wrap(`<rect width="${W}" height="${H}" fill="#fff"/><rect x="25" y="0" width="10" height="${H}" fill="#CE1124"/><rect x="0" y="17.5" width="${W}" height="10" fill="#CE1124"/>`, 'The St George\'s cross Guernsey flew before 1985'),
  nzFern: () => wrap(`<rect width="${W}" height="${H}" fill="#00247D"/><path d="M0,0 L30,0 Q26,22 0,45 Z" fill="#000"/><path d="M6,40 Q16,24 22,4" fill="none" stroke="#fff" stroke-width="1.6"/>${[8, 12, 16, 20].map((t, i) => `<path d="M${6 + i * 4},${38 - i * 9} q-4,-2 -6,-1 M${6 + i * 4},${38 - i * 9} q3,-3 6,-2" stroke="#fff" stroke-width="1.4" fill="none"/>`).join('')}${[[44, 12], [38, 22], [50, 20], [44, 34]].map(([x, y]) => star(x, y, 2.6, '#CC142B').replace('/>', ' stroke="#fff" stroke-width="0.7"/>')).join('')}`, 'The silver fern flag of New Zealand'),
  afghanEmirate: () => wrap(`<rect width="${W}" height="${H}" fill="#000"/><circle cx="30" cy="22.5" r="9" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M24,25 h12 M27,19 h6 v6 h-6 z" stroke="#fff" stroke-width="1.2" fill="none"/>`, 'The black flag of the Emirate of Afghanistan, with the mosque seal'),
  afghanKingdom: () => wrap(`${bands(['#000', '#D32011', '#007A36'], true)}<circle cx="30" cy="22.5" r="8" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M25,25 h10 M27.5,19.5 h5 v5.5 h-5 z" stroke="#fff" stroke-width="1" fill="none"/>`, 'The flag of the Kingdom of Afghanistan'),
  afghanKhalq: () => wrap(`<rect width="${W}" height="${H}" fill="#C8102E"/><circle cx="11" cy="9" r="5" fill="none" stroke="#FFD700" stroke-width="1.2"/>${star(11, 9, 2, '#FFD700')}`, 'The red flag of the Khalqist Democratic Republic of Afghanistan'),
  afghanDRA: () => wrap(`${bands(['#000', '#C8102E', '#007A36'])}<circle cx="11" cy="9" r="5" fill="none" stroke="#FFD700" stroke-width="1.2"/>${star(11, 6.5, 1.4, '#C8102E')}`, 'The flag of the Democratic Republic of Afghanistan'),
  afghanIS: () => wrap(`${bands(['#007A36', '#fff', '#000'])}<text x="30" y="26" font-size="6" text-anchor="middle" fill="#007A36">الله اکبر</text>`, 'The flag of the Islamic State of Afghanistan'),
  taliban: () => wrap(`<rect width="${W}" height="${H}" fill="#fff" stroke="#bbb" stroke-width="0.8"/><text x="30" y="20" font-size="5" text-anchor="middle" fill="#000">لا إله إلا الله</text><text x="30" y="29" font-size="5" text-anchor="middle" fill="#000">محمد رسول الله</text>`, 'The white flag of the Taliban\'s Islamic Emirate'),
  konbaung: () => wrap(`<rect width="${W}" height="${H}" fill="#fff"/><text x="30" y="31" font-size="20" text-anchor="middle">🦚</text>`, 'The peacock banner of the Konbaung kings of Burma'),
  burmaUnion: () => wrap(`<rect width="${W}" height="${H}" fill="#CE1126"/><rect width="30" height="22.5" fill="#0033A0"/>${star(15, 11.25, 6.5, '#fff')}${[[0, -9], [8, 3], [-8, 3], [5, 8], [-5, 8]].map(([dx, dy]) => star(15 + dx * 0.9, 11.25 + dy * 0.9, 1.2, '#fff')).join('')}`, 'The flag of the Union of Burma (1948–74)'),
  burmaSocialist: () => wrap(`<rect width="${W}" height="${H}" fill="#CE1126"/><rect width="30" height="22.5" fill="#0033A0"/><circle cx="15" cy="11.25" r="5" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="1.2 0.8"/><path d="M15,8 v6.5" stroke="#fff" stroke-width="1"/>${Array.from({ length: 14 }, (_, i) => star(15 + 8.5 * Math.cos((i / 14) * 2 * Math.PI), 11.25 + 8.5 * Math.sin((i / 14) * 2 * Math.PI), 0.9, '#fff')).join('')}`, 'The flag of the Socialist Republic of the Union of Burma (1974–2010)'),
  rwandaOld: () => wrap(`${bands(['#E30613', '#FAD201', '#007A3D'], true)}<text x="30" y="30" font-size="20" font-weight="bold" text-anchor="middle" fill="#000">R</text>`, 'The flag of Rwanda (1962–2001)'),
  mongoliaPR: () => wrap(`${bands(['#C4272F', '#015197', '#C4272F'], true)}${star(10, 9, 2.6, '#F9CF02')}<path d="M7,14 h6 M7,30 h6 M10,16 v12" stroke="#F9CF02" stroke-width="1.6"/>`, 'The flag of the Mongolian People\'s Republic, with the socialist star'),
  papalStates: () => wrap(`<rect width="${W}" height="${H}" fill="#fff" stroke="#bbb" stroke-width="0.8"/>${bands(['#FFE000', 'none'], true)}<text x="45" y="30" font-size="16" text-anchor="middle">🗝️</text>`, 'The flag of the Papal States (yellow and white, the keys of St Peter)'),
  noFlag: () => wrap(`<rect width="${W}" height="${H}" fill="#EFE7D6"/><rect x="2" y="2" width="${W - 4}" height="${H - 4}" fill="none" stroke="#B5A88A" stroke-width="1.2" stroke-dasharray="3 2"/><text x="30" y="27" font-size="9" text-anchor="middle" fill="#8A7D60">—</text>`, 'No national flag: not a state with a flag of its own in this year'),
  // Historical and de facto states (world/HistoricalData.js REGION_STATES).
  newfoundland: () => wrap(`<rect width="${W}" height="${H}" fill="#012169"/><rect width="26" height="18" fill="#C8102E"/><path d="M0,0 L26,18 M26,0 L0,18" stroke="#fff" stroke-width="2"/><path d="M13,0 V18 M0,9 H26" stroke="#fff" stroke-width="4"/><path d="M13,0 V18 M0,9 H26" stroke="#C8102E" stroke-width="2"/><circle cx="44" cy="28" r="6" fill="#fff"/>`, 'The Blue Ensign of the Dominion of Newfoundland'),
  texas: () => wrap(`<rect width="20" height="${H}" fill="#002868"/><rect x="20" width="40" height="22.5" fill="#fff"/><rect x="20" y="22.5" width="40" height="22.5" fill="#BF0A30"/>${star(10, 22.5, 7, '#fff')}`, 'The Lone Star flag of the Republic of Texas'),
  hawaii: () => wrap(`${bands(['#fff', '#C8102E', '#012169', '#fff', '#C8102E', '#012169', '#fff', '#C8102E'])}<rect width="26" height="22.5" fill="#012169"/><path d="M0,0 L26,22.5 M26,0 L0,22.5" stroke="#fff" stroke-width="2.5"/><path d="M13,0 V22.5 M0,11.25 H26" stroke="#fff" stroke-width="5"/><path d="M13,0 V22.5 M0,11.25 H26" stroke="#C8102E" stroke-width="2.5"/>`, 'Ka Hae Hawaiʻi, the flag of the Kingdom of Hawaii'),
  yucatan: () => wrap(`${bands(['#CE1126', '#fff', '#CE1126'])}<rect width="20" height="${H}" fill="#006847"/>${[10, 22.5, 35].map((y) => star(10, y, 2.4, '#fff')).join('')}`, 'The flag of the Republic of Yucatán'),
  zanzibar: () => wrap(`<rect width="${W}" height="${H}" fill="#C8102E"/>`, 'The plain red flag of the Sultanate of Zanzibar'),
  biafra: () => wrap(`${bands(['#C8102E', '#000', '#00843D'])}<circle cx="30" cy="22.5" r="6" fill="#FFD100"/><rect x="20" y="22.5" width="20" height="7" fill="#000"/>`, 'The rising-sun flag of the Republic of Biafra'),
  katanga: () => wrap(`<rect width="${W}" height="${H}" fill="#fff"/><path d="M0,45 L0,30 L60,0 L60,15 Z" fill="#00843D"/><path d="M0,0 L18,0 L0,9 Z" fill="#C8102E"/><path d="M60,45 L42,45 L60,36 Z" fill="#C8102E"/>`, 'The flag of the State of Katanga'),
  somaliland: () => wrap(`${bands(['#00843D', '#fff', '#C8102E'])}${star(30, 22.5, 4, '#000')}`, 'The flag of Somaliland'),
  tibet: () => wrap(`<rect width="${W}" height="${H}" fill="#C8102E"/>${Array.from({ length: 6 }, (_, i) => `<path d="M30,30 L${i * 12 - 6},0 L${i * 12 + 0},0 Z" fill="#003DA5"/>`).join('')}<path d="M10,45 L30,25 L50,45 Z" fill="#fff"/><circle cx="30" cy="22" r="5" fill="#FFD100"/>`, 'The snow-lion flag of Tibet'),
  manchukuo: () => wrap(`<rect width="${W}" height="${H}" fill="#FFD100"/><rect width="20" height="3.75" y="0" fill="#C8102E"/><rect width="20" height="3.75" y="3.75" fill="#003DA5"/><rect width="20" height="3.75" y="7.5" fill="#fff"/><rect width="20" height="3.75" y="11.25" fill="#000"/>`, 'The flag of Manchukuo'),
  hyderabad: () => wrap(`<rect width="${W}" height="${H}" fill="#FFD100"/><circle cx="30" cy="22.5" r="7" fill="#fff" stroke="#8B6914" stroke-width="1"/>`, 'The yellow flag of the Nizam\'s Hyderabad'),
  sikkim: () => wrap(`<rect width="${W}" height="${H}" fill="#fff" stroke="#C8102E" stroke-width="3"/><circle cx="30" cy="22.5" r="8" fill="none" stroke="#D4A017" stroke-width="1.6" stroke-dasharray="2 1.4"/><circle cx="30" cy="22.5" r="3" fill="#D4A017"/>`, 'The flag of the Kingdom of Sikkim (the wheel of the law)'),
  tuscany: () => wrap(`${bands(['#C8102E', '#fff', '#C8102E'])}`, 'The red-white-red flag of the Grand Duchy of Tuscany'),
  hanover: () => wrap(`${bands(['#FFD100', '#fff'])}<rect x="22" y="12" width="16" height="21" fill="#C8102E"/><text x="30" y="27" font-size="9" text-anchor="middle" fill="#fff">🐎</text>`, 'The flag of the Kingdom of Hanover'),
  crete: () => wrap(`<rect width="${W}" height="${H}" fill="#0D5EAF"/><rect width="25" height="22.5" fill="#C8102E"/>${star(12.5, 11.25, 6, '#fff')}<rect x="25" y="17.5" width="35" height="10" fill="#fff"/><rect x="0" y="22.5" width="60" height="5" fill="#fff"/>`, 'The flag of the Cretan State'),
  transnistria: () => wrap(`${bands(['#C8102E', '#00843D', '#C8102E'])}<g transform="translate(6,3)">${star(6, 4, 2.4, '#FFD100')}</g>`, 'The flag of Transnistria (the Moldavian SSR\'s)'),
  abkhazia: () => wrap(`${bands(['#00843D', '#fff', '#00843D', '#fff', '#00843D', '#fff', '#00843D'])}<rect width="26" height="19" fill="#C8102E"/><text x="13" y="13" font-size="9" text-anchor="middle" fill="#fff">✋</text>`, 'The flag of Abkhazia'),
  northCyprus: () => wrap(`<rect width="${W}" height="${H}" fill="#fff"/><rect y="5" width="${W}" height="3" fill="#C8102E"/><rect y="37" width="${W}" height="3" fill="#C8102E"/><circle cx="27" cy="22.5" r="7" fill="#C8102E"/><circle cx="29.5" cy="22.5" r="5.6" fill="#fff"/>${star(35, 22.5, 2.6, '#C8102E')}`, 'The flag of the Turkish Republic of Northern Cyprus'),
  artsakh: () => wrap(`${bands(['#D90012', '#0033A0', '#F2A800'])}<path d="M60,0 L42,0 L48,7 L42,15 L48,22.5 L42,30 L48,37 L42,45 L60,45 Z" fill="#fff"/>`, 'The flag of the Republic of Artsakh'),
  dpr: () => wrap(`${bands(['#000', '#0033A0', '#C8102E'])}`, 'The flag of the "Donetsk People\'s Republic"'),
  spainOld: () => wrap(`<rect width="${W}" height="${H}" fill="#fff"/><path d="M8,6 L52,39 M52,6 L8,39" stroke="#C8102E" stroke-width="5"/>`, 'The Cross of Burgundy, Spain\'s flag in its American empire'),
  // States this world can make (world/StateChanges.js).
  scotland: () => wrap(`<rect width="${W}" height="${H}" fill="#005EB8"/><path d="M0,0 L60,45 M60,0 L0,45" stroke="#fff" stroke-width="7"/>`, 'The Saltire of Scotland'),
  wales: () => wrap(`${bands(['#fff', '#00B140'])}<text x="30" y="31" font-size="22" text-anchor="middle">🐉</text>`, 'Y Ddraig Goch, the flag of Wales'),
  quebec: () => wrap(`<rect width="${W}" height="${H}" fill="#003DA5"/><rect x="26" width="8" height="${H}" fill="#fff"/><rect y="18.5" width="${W}" height="8" fill="#fff"/>${[[13, 12], [47, 12], [13, 36], [47, 36]].map(([x, y]) => `<text x="${x}" y="${y}" font-size="9" text-anchor="middle" fill="#fff">⚜</text>`).join('')}`, 'The Fleurdelisé of Quebec'),
  catalonia: () => wrap(`${bands(['#FCDD09', '#DA121A', '#FCDD09', '#DA121A', '#FCDD09', '#DA121A', '#FCDD09', '#DA121A', '#FCDD09'])}<path d="M0,0 L24,22.5 L0,45 Z" fill="#0F47AF"/>${star(8, 22.5, 4, '#fff')}`, 'The Estelada of an independent Catalonia'),
  flanders: () => wrap(`<rect width="${W}" height="${H}" fill="#FFDE00"/><text x="30" y="32" font-size="22" text-anchor="middle">🦁</text>`, 'The Flemish Lion'),
  kurdistan: () => wrap(`${bands(['#ED2024', '#fff', '#278E43'])}<circle cx="30" cy="22.5" r="6" fill="#FEBD11"/>`, 'The flag of Kurdistan, with the sun'),
  bougainville: () => wrap(`<rect width="${W}" height="${H}" fill="#0033A0"/><path d="M0,45 L60,0 L60,45 Z" fill="#000" opacity="0"/><circle cx="30" cy="22.5" r="11" fill="#000"/><circle cx="30" cy="22.5" r="6" fill="#C8102E"/><path d="M24,22.5 h12" stroke="#fff" stroke-width="1.4"/>`, 'The flag of Bougainville (the upi headdress)'),
  srpska: () => wrap(`${bands(['#C6363C', '#0C4076', '#fff'])}`, 'The flag of Republika Srpska'),
  yugoslavia: () => wrap(`${bands(['#003893', '#fff', '#DE0000'])}${star(30, 22.5, 7, '#DE0000').replace('/>', ' stroke="#FFD700" stroke-width="0.8"/>')}`, 'The flag of Yugoslavia'),
};

const emojiOf = (code) => (/^[a-z]{2}$/.test(code) ? String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : '');
/** If the picture can't load (offline before it was cached), the flag's emoji takes its place. */
const fallback = (code) => (emojiOf(code) ? ` onerror="this.replaceWith(document.createTextNode('${emojiOf(code)}'))"` : '');
/** A flag spec ({ id, n? } drawn here, or { img: 'DE' } from flag-icons) as an image (HTML). */
export function flagFrom(f, { cls = '' } = {}) {
  if (!f) return '';
  if (f.id && DRAW[f.id]) return `<span class="flag ${cls}">${DRAW[f.id](f)}</span>`;
  const code = String(f.img ?? f.id ?? 'US').toLowerCase();
  if (!/^[a-z]{2}(-[a-z]+)?$/.test(code)) return '';
  return `<img class="flag ${cls}" src="icons/flags/${code}.svg" alt="" width="20" height="15" loading="lazy"${fallback(code)}>`;
}
/** A country's flag in the year being played, as an image (HTML). */
export function flagHtml(state, cc, { cls = '' } = {}) {
  return flagFrom(periodFlag(state, cc ?? 'US'), { cls });
}
/** A country's flag in the year of the life being played (or today's), for views with no state to hand. Empty for unknown codes. */
export function flagImg(cc, opts = {}) {
  if (!cc || !COUNTRIES[cc]) return '';
  return flagHtml(getEraState(), cc, opts);
}
/** A flag spec as a compact string for data attributes: "img:DE", "id:gdr", "id:usStars:34". */
export const flagSpec = (f) => (!f ? '' : f.id ? `id:${f.id}${f.n != null ? `:${f.n}` : ''}` : `img:${f.img}`);
export const parseFlagSpec = (s) => { const [kind, v, n] = String(s ?? '').split(':'); return kind === 'id' ? { id: v, ...(n ? { n: Number(n) } : {}) } : kind === 'img' ? { img: v } : null; };
