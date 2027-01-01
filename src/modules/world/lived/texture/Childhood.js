/**
 * Childhood and the older generations: games, chores, sayings, the grandparents' world, and the
 * nineteenth century's daily round. Each line carries its country in cc. Format: shape.js.
 */
import { T as T0 } from './shape.js';

const T = (cc, ...a) => ({ ...T0(...a), cc });
const KID = { age: [4, 12] };
const OLD = { age: [55, 99] };

export const CHILD_TEXTURE = [
  /* Egypt */
  T('EG', 'home', 'eg.k.water', [1850, 1960], 'Your chore: fetching water from the canal or the village pump in a jar balanced on your head.', KID),
  T('EG', 'street', 'eg.k.seega', [1850, 2026], 'Playing seega in the dust with pebbles, and the old men watching and giving advice.', KID),
  T('EG', 'street', 'eg.k.kite', [1850, 2026], 'Kites of newspaper and reed from the rooftops, and battles to cut the other boys\' strings.', KID),
  T('EG', 'home', 'eg.k.evil', [1850, 2026], 'Your grandmother burns incense and recites against the evil eye when the neighbours praise you too much.', KID),
  T('EG', 'school', 'eg.k.pen', [1850, 1950], 'Writing with a reed pen and ink made from soot, on paper you must not waste.', KID),
  T('EG', 'home', 'eg.o.grandkids', [1850, 2026], 'Your grandchildren come on Fridays, and the house is loud until evening.', OLD),
  T('EG', 'home', 'eg.o.pension', [1960, 2026], 'The pension is collected at the post office, in a queue of old men, once a month.', OLD),
  T('EG', 'faith', 'eg.o.tasbih', [1850, 2026], 'Your prayer beads, the radio, and the balcony: the afternoons pass.', OLD),
  T('EG', 'street', 'eg.c.cholera', [1850, 1902], 'Cholera has come with the pilgrims again; the authorities burn the dead\'s clothes and close the wells.'),
  T('EG', 'work', 'eg.c.conscript', [1850, 1880], 'The recruiting sergeants have come to the village: young men hide in the fields, and some put out an eye to escape the army.', { who: 'male', age: [14, 30] }),
  /* Iran */
  T('IR', 'street', 'ir.k.alak', [1850, 2026], 'Alak-dolak with the boys in the alley, a stick and a short peg, and a window broken.', KID),
  T('IR', 'home', 'ir.k.bread', [1850, 1960], 'Your chore: queueing at the baker\'s at dawn for the family\'s bread.', KID),
  T('IR', 'home', 'ir.k.story', [1850, 2026], 'Your grandmother\'s stories at bedtime: the little black fish, the div, and Khaleh Sooskeh, the beetle who went to find a husband.', KID),
  T('IR', 'school', 'ir.k.class', [1960, 2026], 'Fifty to a class, the teacher\'s ruler, and the first reading book: "Baba ab dad" (Father gave water).', KID),
  T('IR', 'home', 'ir.o.grandkids', [1850, 2026], 'The grandchildren fill the house at Nowruz; you give each a crisp new note from inside the Qur\'an.', OLD),
  T('IR', 'faith', 'ir.o.mosque', [1850, 2026], 'The mosque at dawn with the other old men, and tea afterwards.', { ...OLD, who: 'male', muslim: true }),
  T('IR', 'street', 'ir.c.cholera', [1850, 1905], 'Cholera in town: the rich leave for the mountains, and the poor drink from the same water channel as before.'),
  T('IR', 'work', 'ir.c.landlord', [1850, 1962], 'Your family\'s village belongs to a landlord who lives in the city: his agent takes his share of the crop at the threshing floor.'),
  T('IR', 'street', 'ir.c.ruffians', [1850, 1953], 'The neighbourhood\'s luti, the strongmen of the zurkhaneh, keep order in the quarter, and settle quarrels with fists.'),
  /* Indonesia */
  T('ID', 'street', 'id.k.kite', [1850, 2026], 'Kites over the rice fields in the dry season, the strings coated with ground glass for fighting.', KID),
  T('ID', 'street', 'id.k.gobak', [1850, 2026], 'Gobak sodor in the yard: one team guarding the lines, the other trying to get through.', KID),
  T('ID', 'home', 'id.k.goats', [1850, 2026], 'Your chore: cutting grass for the goats after school.', KID),
  T('ID', 'faith', 'id.k.mengaji', [1850, 2026], 'Every evening after maghrib to the langgar to learn to read the Qur\'an from the ustaz.', { ...KID, muslim: true }),
  T('ID', 'home', 'id.o.grandkids', [1850, 2026], 'The grandchildren kneel to you at Lebaran and ask your forgiveness; you give them new notes.', OLD),
  T('ID', 'faith', 'id.o.pengajian', [1950, 2026], 'The old people\'s Qur\'an study on Thursday nights, and the visits to the graves on Friday.', OLD),
  // Approximation: the heerendiensten were wound down unevenly, residency by residency, into the 1910s.
  T('ID', 'work', 'id.c.corvee', [1850, 1916], 'The heerendiensten: the village owes the Dutch so many days\' unpaid labour on the roads each year.', { who: 'male', age: [16, 50] }),
  T('ID', 'street', 'id.c.plague', [1911, 1930], 'Plague in Java: the Dutch health service pulls down bamboo houses and rebuilds them in wood and tile.'),
  T('ID', 'street', 'id.c.opium', [1850, 1914], 'The government opium shop (the Opiumregie from 1894) in the market town, and the farmers who smoke away the harvest.'),
  /* Bangladesh */
  T('BD', 'street', 'bd.k.kabaddi', [1850, 2026], 'Kabaddi in the field after school: holding your breath and chanting across the line.', KID),
  T('BD', 'street', 'bd.k.swim', [1850, 2026], 'Swimming in the pond with your cousins until your eyes are red.', KID),
  T('BD', 'home', 'bd.k.cows', [1850, 2026], 'Your chore: taking the cows out to graze and back before dark.', KID),
  T('BD', 'school', 'bd.k.arabic', [1850, 2026], 'Morning Qur\'an lessons at the maktab of the mosque before school.', { ...KID, muslim: true }),
  T('BD', 'home', 'bd.o.grandkids', [1850, 2026], 'The grandchildren sleep beside you on the wooden cot and you tell them about the old days.', OLD),
  T('BD', 'faith', 'bd.o.prayer', [1850, 2026], 'Five prayers a day now, a white cap, and the bench outside the mosque with the other old men.', { ...OLD, who: 'male', muslim: true }),
  T('BD', 'street', 'bd.c.malaria', [1850, 1950], 'Malaria every autumn: quinine from the post office, sold by the government in little packets.'),
  T('BD', 'work', 'bd.c.mahajan', [1850, 1950], 'The mahajan, the moneylender, lends against the next crop at an anna in the rupee a month.', { age: [16, 99] }),
  /* Turkey */
  T('TR', 'street', 'tr.k.marbles', [1850, 2026], 'Marbles (misket) in the street, and the boy who wins everyone\'s.', KID),
  T('TR', 'street', 'tr.k.hopscotch', [1850, 2026], 'Seksek, hopscotch, chalked on the pavement, and skipping rope with the girls next door.', KID),
  T('TR', 'home', 'tr.k.hands', [1850, 2026], 'At the bayram you kiss your elders\' hands and touch them to your forehead, and they give you sweets and coins.', KID),
  T('TR', 'home', 'tr.o.grandkids', [1850, 2026], 'The grandchildren on your lap, and the daughter-in-law making the tea now.', OLD),
  T('TR', 'street', 'tr.o.park', [1950, 2026], 'The park bench with the other old men, the newspaper, and talk about the old days.', { ...OLD, who: 'male' }),
  T('TR', 'street', 'tr.c.fire', [1850, 1925], 'A fire in the wooden houses of the quarter: the firemen (tulumbacı) run through the streets with their pump on their shoulders.'),
  T('TR', 'work', 'tr.c.tithe', [1850, 1925], 'The tithe collector (aşar) takes a tenth of the crop at the threshing floor, and more.', { age: [14, 99] }),
  T('TR', 'street', 'tr.c.millet', [1850, 1922], 'The quarter is mixed: a Greek grocer, an Armenian goldsmith, a Jewish doctor, each with their own church, school and court.'),
];
