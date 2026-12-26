/**
 * Sport in your day (under Hobbies & Sport): the next Games and whether you could go, how drugs
 * are tested now, and the colour lines in your way. Folded; shown only to people who play.
 */
import { esc, card, kv } from '../Components.js';
import { yearNow } from '../../modules/world/Eras.js';
import { PURSUITS } from '../../modules/life/pursuits/registry.js';
import { activeAthlete } from '../../modules/career/Sport.js';
import { SUMMER, WINTER, PARALYMPICS, gamesFor, dopingEra, apartheidBar, jimCrowSport } from '../../modules/sport/SportGates.js';

const next = (hosts, y) => Object.keys(hosts).map(Number).find((x) => x >= y);

export function sportHistoryCard(state) {
  const sports = Object.entries(state.hobbies ?? {}).filter(([id]) => PURSUITS[id]?.kind === 'sport');
  const sh = state.sportHistory;
  const pro = activeAthlete(state);
  if (!sports.length && !pro && !sh?.para) return '';
  const y = yearNow(state);
  const id = pro ? state.sport?.discipline : sports.sort((a, b) => b[1].skill - a[1].skill)[0]?.[0];
  const winter = sports.some(([x]) => PURSUITS[x].honours?.some((h) => h.winter));
  const rowFor = (w) => {
    const ny = next(w ? WINTER : SUMMER, y);
    if (!ny) return null;
    const g = gamesFor(state, { winter: w, sport: id, y: ny });
    return [w ? 'Next Winter Games' : 'Next Summer Games', `${esc(g.label)}${g.bar ? ` · <span class="neg">${esc(g.bar)}</span>` : ''}`];
  };
  const bans = sports.filter(([, h]) => h.banUntil > state.character.age).map(([x, h]) => `${PURSUITS[x].label} until age ${h.banUntil}`);
  const ap = id ? apartheidBar(state, id, 'cap') : null;
  const py = sh?.para && !state.paraSport ? next(PARALYMPICS, y) : null;
  const rows = [
    rowFor(false),
    winter ? rowFor(true) : null,
    py ? ['Paralympics', `${esc(PARALYMPICS[py])} ${py}${sh.para.medals.length ? ` · ${sh.para.medals.length} medal${sh.para.medals.length > 1 ? 's' : ''}` : ''}`] : null,
    ['Drug testing', esc(dopingEra(y).tests)],
    bans.length ? ['Bans', `<span class="neg">${esc(bans.join('; '))}</span>`] : null,
    sports.some(([, h]) => h.declaredPro) ? ['Status', '<span class="neg">Declared a professional: barred from amateur competition</span>'] : null,
    ap ? ['Colour bar', esc(ap)] : null,
    jimCrowSport(state) ? ['Colour bar', 'Segregated sport under Jim Crow'] : null,
  ].filter(Boolean);
  return card('Sport in Your Day', kv(rows), { icon: '🏛️', open: false, summary: dopingEra(y).drug === 'microdoses and new compounds' ? '' : esc(`the ${dopingEra(y).drug} era`) });
}
