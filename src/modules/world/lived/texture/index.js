/**
 * Everyday texture and the year's news, by country (Lived.js fires one or two a year, none twice
 * in a life). The lines themselves: EG.js, IR.js, ID.js, BD.js, TR.js, Arab.js (SA, MA, DZ, IQ), More.js, Childhood.js, Decades.js and Cities.js, MoreNews.js.
 */
import { EG_TEXTURE, EG_NEWS } from './EG.js';
import { IR_TEXTURE, IR_NEWS } from './IR.js';
import { ID_TEXTURE, ID_NEWS } from './ID.js';
import { BD_TEXTURE, BD_NEWS } from './BD.js';
import { TR_TEXTURE, TR_NEWS } from './TR.js';
import { ARAB_TEXTURE, ARAB_NEWS } from './Arab.js';
import { MORE_TEXTURE } from './More.js';
import { CHILD_TEXTURE } from './Childhood.js';
import { DECADE_TEXTURE } from './Decades.js';
import { CITY_TEXTURE } from './Cities.js';
import { MORE_NEWS, ADULT_TEXTURE } from './MoreNews.js';

const byCc = (list) => list.reduce((m, l) => ((m[l.cc] ??= []).push(l), m), {});
const arab = byCc(ARAB_TEXTURE);
const more = byCc([...MORE_TEXTURE, ...CHILD_TEXTURE, ...DECADE_TEXTURE, ...CITY_TEXTURE, ...ADULT_TEXTURE]);
const moreNews = byCc(MORE_NEWS);
const arabNews = byCc(ARAB_NEWS);

/** cc: [line] */
export const TEXTURE = {
  EG: [...EG_TEXTURE, ...more.EG], IR: [...IR_TEXTURE, ...more.IR], ID: [...ID_TEXTURE, ...more.ID], BD: [...BD_TEXTURE, ...more.BD], TR: [...TR_TEXTURE, ...more.TR],
  SA: [...arab.SA, ...more.SA], MA: [...arab.MA, ...more.MA], DZ: [...arab.DZ, ...more.DZ], IQ: [...arab.IQ, ...more.IQ],
};
/** cc: [headline] */
export const NEWS = {
  EG: [...EG_NEWS, ...moreNews.EG], IR: [...IR_NEWS, ...moreNews.IR], ID: [...ID_NEWS, ...moreNews.ID], BD: [...BD_NEWS, ...moreNews.BD], TR: [...TR_NEWS, ...moreNews.TR],
  SA: arabNews.SA, MA: arabNews.MA, DZ: arabNews.DZ, IQ: arabNews.IQ,
};
