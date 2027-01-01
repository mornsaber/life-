/**
 * Your own city: lines only someone living there would notice (state.character.regionId).
 * Each line carries its country in cc and its cities in city. Format: shape.js.
 */
import { T as T0 } from './shape.js';

const T = (cc, city, ...a) => ({ ...T0(...a), cc, city });

export const CITY_TEXTURE = [
  T('EG', ['cairo'], 'street', 'eg.c.khalili', [1850, 2026], 'Khan el-Khalili and al-Azhar on a Thursday evening: the lanes of the old city lit, and tea at Fishawi\'s.'),
  T('EG', ['cairo'], 'street', 'eg.c.citydead', [1960, 2026], 'Families living among the tombs of the City of the Dead, because there is nowhere else.'),
  T('EG', ['alexandria'], 'street', 'eg.a.cosmo', [1850, 1956], 'Alexandria\'s mixed streets: Greek grocers, Italian tailors, Armenian photographers, and French in the shops.'),
  T('EG', ['alexandria'], 'season', 'eg.a.nawa', [1850, 2026], 'A winter storm (nawa) off the sea: waves over the corniche, and the fishing boats kept in harbour.'),
  T('EG', ['portsaid'], 'market', 'eg.p.ships', [1870, 2026], 'Ships in line at the mouth of the canal, and the bumboats selling to the passengers.'),
  T('EG', ['mansoura'], 'work', 'eg.m.cotton', [1880, 1990], 'Mansoura\'s cotton gins and merchants\' houses: the town lives by the Delta\'s crop.'),
  T('IR', ['tehran'], 'street', 'ir.t.tajrish', [1950, 2026], 'Up to Tajrish on a Friday: the bazaar, the shrine of Imamzadeh Saleh, and cooler air from the mountains.'),
  T('IR', ['isfahan'], 'street', 'ir.i.bridge', [1850, 2026], 'Evenings under the arches of the Si-o-se-pol bridge, men singing to the echo over the Zayandeh River.'),
  T('IR', ['tabriz'], 'market', 'ir.tz.bazaar', [1850, 2026], 'The Tabriz bazaar, roofed for miles, and Azeri Turkish in every shop.'),
  T('IR', ['shiraz'], 'street', 'ir.s.hafez', [1850, 2026], 'At Hafez\'s tomb in Shiraz people open his book at random for an omen, and recite.'),
  T('IR', ['qom'], 'faith', 'ir.q.seminary', [1925, 2026], 'Qom\'s seminary students in turbans in every street, and the shrine\'s dome over the town.'),
  T('ID', ['jakarta'], 'street', 'id.j.monas', [1975, 2026], 'Sunday at the Monas, the national monument, and its flame of gold leaf.'),
  T('ID', ['jakarta'], 'street', 'id.j.kampung', [1950, 2026], 'The kampung behind the high-rises: narrow lanes, canals, and a thousand people to a hectare.'),
  T('ID', ['bandung'], 'season', 'id.b.cool', [1900, 2026], 'Bandung\'s cool mornings in the hills, and Jakarta people driving up for the weekend.'),
  T('ID', ['surabaya'], 'street', 'id.s.heroes', [1959, 2026], 'Surabaya keeps 10 November, Heroes\' Day, for the battle of 1945.'),
  T('ID', ['denpasar'], 'faith', 'id.d.nyepi', [1850, 2026], 'Nyepi, the Balinese day of silence: no lights, no fire, no travel, and the pecalang watchmen in the empty streets.', { notMuslim: true }),
  T('ID', ['medan', 'makassar'], 'market', 'id.m.port', [1880, 2026], 'The harbour: phinisi schooners and steamers, and the smell of copra and cloves.'),
  T('BD', ['dhaka'], 'street', 'bd.dh.old', [1850, 2026], 'Old Dhaka\'s lanes: rickshaw jams, the Shankhari Bazar shell-cutters, and the Armenian church.'),
  T('BD', ['chattogram'], 'work', 'bd.ct.port', [1975, 2026], 'Chittagong\'s port: ships waiting in the roads, and the ship-breaking beaches at Sitakunda.'),
  T('BD', ['sylhet'], 'season', 'bd.sy.tea', [1860, 2026], 'The tea gardens round Sylhet, the pickers\' huts, and the rain that never stops.'),
  T('BD', ['sylhet'], 'home', 'bd.sy.londoni', [1960, 2026], 'Sylhet\'s "Londoni" houses: families with sons in the East End of London, and grand homes built with the pounds.'),
  T('BD', ['khulna', 'barishal'], 'season', 'bd.kh.sundarbans', [1850, 2026], 'The Sundarbans to the south: honey collectors, woodcutters, and the tigers that take one or two each year.'),
  T('BD', ['rajshahi'], 'market', 'bd.r.silk', [1850, 2026], 'Rajshahi silk, and the mango orchards on every road out of town.'),
  T('TR', ['istanbul'], 'street', 'tr.i.istiklal', [1950, 2026], 'A Saturday on İstiklal: the tram, the cinemas, the crowds from Taksim to Tünel.'),
  T('TR', ['izmir'], 'season', 'tr.iz.kordon', [1930, 2026], 'An evening on İzmir\'s Kordon by the sea, sunflower seeds and the breeze (imbat).'),
  T('TR', ['ankara'], 'street', 'tr.a.kizilay', [1930, 2026], 'Ankara\'s Kızılay square, the ministries, and the government buses home at five.'),
  T('TR', ['diyarbakir'], 'home', 'tr.d.kurdish', [1850, 2026], 'Kurdish at home and in the bazaar, Turkish at school and in the office.'),
  T('TR', ['bursa', 'adana', 'antalya'], 'work', 'tr.b.local', [1850, 2026], 'The town lives by its own trade: Bursa\'s silk and towels, Adana\'s cotton, Antalya\'s oranges, and later, the tourists.'),
];
