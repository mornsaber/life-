/**
 * How the everyday activities went (life/Activities.js): a good, an ordinary and a poor outcome for
 * each, in the words of its day and place. The outcome follows the stat gain the activity already
 * rolled (a big gain reads as a good session), so no extra random draw is made; core/Variants.js
 * picks the wording and keeps the same one from coming twice running.
 *
 *   Gym        a constitutional walk (to 1880); the Turnverein (Germany, from 1842, when the ban on
 *              Turnen ended), the Sokol (Czech lands 1862, Poland 1867), the YMCA gymnasium,
 *              Sandow's dumbbells (1895–1925), Swedish drill; radio calisthenics (Japan, 1928) and
 *              broadcast calisthenics (China, 1951); the GTO badge (USSR 1931–91); jogging (from
 *              the late 1960s), aerobics and the Nautilus machines (1980s), step and spin classes
 *              (1990s), kettlebells and step counters (2010s); the akhara (India, Pakistan).
 *   Library    the circulating library (Mudie's, 1842); penny dreadfuls (Britain, to 1900) and dime
 *              novels (America, 1860–1915); the mechanics' institute; the free public library
 *              (Britain 1850, Boston 1854) and Carnegie's (1883–1929); Penguin paperbacks (1935);
 *              the kashihon-ya rental shops (Japan, 1950s–60s); microfiche; internet terminals
 *              (late 1990s); e-books on loan (2011 on).
 *   Meditate   before 1965, prayer in the family's faith; then Transcendental Meditation (late
 *              1960s), yoga classes, vipassana retreats (Goenka's courses, 1969 on) and mindfulness
 *              (2010s).
 *   Doctor     bleeding (to 1870), the stethoscope and the tonic; the panel doctor (Britain,
 *              1911–48) and the NHS (1948); the polyclinic (USSR 1930–91); the barefoot doctor
 *              (rural China 1968–85); universal insurance in Japan (1961).
 *   Salon      the barber and the bathhouse (the hamam, the sento, the banya, the sauna); the
 *              Marcel wave (1880s), the permanent wave (1906; the machine in the 1920s–40s),
 *              Brylcreem (1928); the beehive (1960s), the blow-dry (1970s), highlights, the
 *              barbershop revival (2010s).
 */
import { faithGroup } from '../people/LoveCustoms.js';

const age = (s) => s.character.age;
const fem = (s) => s.character.gender === 'female';
const kid = (s) => age(s) < 18;
const adult = (s) => age(s) >= 18;
const christian = (s) => ['catholic', 'protestant', 'orthodox'].includes(faithGroup(s));
const faith = (...g) => (s) => g.includes(faithGroup(s));
const ANGLO = ['GB', 'IE', 'US', 'CA', 'AU', 'NZ', 'ZA'];
const SOVIET = ['RU', 'UA', 'BY', 'KZ', 'GE', 'AM', 'AZ', 'UZ', 'LT', 'LV', 'EE', 'MD'];

/** Era-gated entries: E(from, until, lines, extra) */
const E = (from, until, lines, extra = {}) => lines.map((t) => ({ t, from, until, ...extra }));

export const GYM = {
  good: [
    'You trained hard and it showed.',
    'By the end of the year you could feel the difference climbing stairs.',
    ...E(null, 1880, ['A brisk constitutional every morning: miles of road and good air.', 'You walked out to the next village and back each Sunday, and slept like a stone.', 'Ten miles before breakfast by the summer, and a doctor who called you a picture of health.']),
    ...E(1842, 1950, ['At the Turnverein you mastered the parallel bars and marched in the festival display.'], { in: ['DE', 'AT'] }),
    ...E(1867, 1950, ['At the Sokół hall you were picked for the display team: a hundred in white shirts, moving as one.'], { in: ['PL'] }),
    ...E(1880, 1950, ['Dumbbells, Indian clubs and the vaulting horse at the gymnasium.', 'You could climb the rope to the gymnasium ceiling by the spring.'], { when: (s) => !fem(s) }),
    ...E(1880, 1950, ['Drill and Swedish exercises with the ladies\' physical culture class.', 'Indian clubs and a skipping rope, twice a week at the gymnasium: you led the class by the end.'], { when: fem }),
    ...E(1895, 1925, ['Sandow\'s dumbbells every morning, and a chest you measured with pride.'], { in: ANGLO, when: (s) => !fem(s) }),
    ...E(1880, 1950, ['A season at the YMCA gymnasium: the medicine ball, the horse, and a swim to finish.'], { in: ['US', 'CA'] }),
    ...E(1928, 9999, ['Radio calisthenics every morning, and by summer you did the whole routine without thinking.'], { in: ['JP'] }),
    ...E(1951, 9999, ['Broadcast calisthenics with the work unit, then tai chi in the park: limber as a cat.'], { in: ['CN'] }),
    ...E(1931, 1991, ['You passed the GTO norms, Ready for Labour and Defence, and got the badge.'], { in: SOVIET }),
    ...E(null, 9999, ['A winter of kushti in the akhara, the earth turned and oiled each morning: you threw men heavier than you.'], { in: ['IN', 'PK'], when: (s) => !fem(s) && adult(s) }),
    ...E(1950, 1980, ['Weights, a skipping rope and the heavy bag at a sweaty gym: you added ten pounds to the bar.', 'A keep-fit class twice a week in the community hall, and you never missed one.']),
    ...E(1968, 1985, ['You took up jogging before everyone else did, and ran your first ten miles.'], { in: ['US', 'CA', 'GB', 'AU'] }),
    ...E(1980, 1995, ['Aerobics in leg warmers three nights a week, and you kept up with the instructor.', 'You worked round the whole circuit of Nautilus machines, and upped the weight on every one.']),
    ...E(1980, 9999, ['You crushed a training block at the gym.', 'Three sessions a week, and you stuck to it.', 'A new routine at the gym, and the stairs stopped winding you.']),
    ...E(1995, 9999, ['A spin class at six in the morning, and you stopped dreading it.']),
    ...E(2008, 9999, ['Kettlebells, sprints and a coach who shouted: the strongest you have ever been.', 'Ten thousand steps a day, every day, and a new personal best on the rower.']),
    ...E(1950, 9999, ['Circuits in the school gym and laps of the field: you came first in the cross-country.', 'Practice after school, and a few sessions in the weights room.'], { when: kid }),
  ],
  neutral: [
    'You kept at it, more or less, most weeks.',
    'Exercise did you good, though you never quite looked forward to it.',
    ...E(null, 1880, ['A morning walk most days, when the weather allowed.', 'You walked to market and back on foot, and called it exercise.']),
    ...E(1842, 1950, ['Turnen on Tuesday evenings: the rings, the bars, and beer afterwards.'], { in: ['DE', 'AT'] }),
    ...E(1880, 1950, ['A boxing club in a church hall: skipping, the heavy bag, and a cold shower.', 'The gymnasium twice a week, when work allowed.'], { when: (s) => !fem(s) }),
    ...E(1880, 1950, ['Indian clubs and a skipping rope, twice a week at the gymnasium.', 'A physical culture class on Thursdays: deep breathing, posture and a little drill.'], { when: fem }),
    ...E(1928, 9999, ['Radio calisthenics at the morning assembly, the same tune as everyone else.'], { in: ['JP'] }),
    ...E(1951, 9999, ['Broadcast calisthenics at the morning break, arms swinging with the whole works.'], { in: ['CN'] }),
    ...E(1950, 1980, ['Weights, a skipping rope and the heavy bag at a sweaty gym.', 'A keep-fit class twice a week in the community hall.']),
    ...E(1968, 1985, ['A few miles of jogging round the park, when you remembered.'], { in: ['US', 'CA', 'GB', 'AU'] }),
    ...E(1980, 9999, ['Two sessions a week at the gym, three in a good week.', 'The treadmill, a few machines, and home.', 'A membership you used often enough to feel it was worth it.']),
    ...E(1995, 9999, ['A Saturday class, a swim now and then, and some stretching.']),
    ...E(1950, 9999, ['Circuits in the school gym, and laps of the field.'], { when: kid }),
  ],
  bad: [
    'You went, sore and grudging, and the scales hardly moved.',
    'A pulled muscle in the spring cost you a month, but you went back.',
    ...E(null, 1880, ['Rain most mornings; you walked when you could and coughed when you couldn\'t.', 'Your new boots raised blisters on the first long walk, and you limped for a week.']),
    ...E(1880, 1950, ['You came off the vaulting horse and turned an ankle; the rest of the season was the medicine ball.', 'The gymnasium was cold, the instructor bellowed, and you went less than you meant to.']),
    ...E(1931, 1991, ['You failed the GTO running norm twice and passed it, grimly, on the third go.'], { in: SOVIET }),
    ...E(1950, 1980, ['A sweaty gym, a borrowed pair of plimsolls, and a back that ached for days.', 'The keep-fit class clashed with everything; you made half the sessions.']),
    ...E(1980, 9999, ['You paid for the year and went in January, March and once in June.', 'A routine that started strong and faded by Easter.', 'You overdid the first week and could barely walk down the stairs.']),
    ...E(1980, 1995, ['Aerobics in borrowed leg warmers: you were two steps behind all year.']),
    ...E(2008, 9999, ['A boot camp that left you limping, and a trainer who kept calling it fun.']),
    ...E(1950, 9999, ['Circuits in the school gym, a stitch on every lap of the field.', 'Picked last again, but you finished every lap.'], { when: kid }),
  ],
};

export const LIBRARY = {
  good: [
    'A pile of books on the bedside table, every one finished.',
    'You read your way through a whole shelf, and came out cleverer than you went in.',
    'A borrowed book that kept you up past midnight, and then another.',
    ...E(1920, 1960, ['Every book on a subject you cared about, one after another, until you knew more than the man who taught it.']),
    ...E(null, 1850, ['A three-volume novel from the circulating library, a volume at a time.', 'Sermons, a history of England and a travel book, borrowed one by one.'], { in: ['GB', 'IE'] }),
    ...E(null, 1850, ['A subscription to the reading society, and the newest books passed hand to hand.']),
    ...E(1842, 1920, ['A box from Mudie\'s every month: the newest novels before anyone in the street had them.'], { in: ['GB'], when: adult }),
    ...E(1825, 1900, ['Evenings at the mechanics\' institute: chemistry, geometry and a lecture on steam.'], { in: ['GB', 'US', 'AU', 'CA'], when: adult }),
    ...E(1850, 1920, ['Evenings in the reading room: newspapers on their poles and books from the lending desk.', 'You borrowed your way through a shelf of the lending library.']),
    ...E(1883, 1930, ['The new Carnegie library opened its stacks to anyone who would sign the book, and you read your way through history.'], { in: ['US', 'GB', 'CA', 'AU', 'NZ', 'IE', 'ZA'] }),
    ...E(1920, 1960, ['A library ticket worn soft at the edges: a book a week, and the librarian started keeping new ones back for you.']),
    ...E(1935, 1970, ['A row of orange Penguins borrowed and read, a whole education at sixpence a time.'], { in: ['GB', 'IE', 'AU', 'NZ'] }),
    ...E(1920, 1991, ['The district library: Tolstoy, Gorky and a waiting list for the translated novels.'], { in: SOVIET }),
    ...E(1960, 9999, ['You lost yourself in the stacks for a few weekends.', 'A quiet corner of the reading room, week after week.']),
    ...E(1970, 1998, ['Hours at the microfiche reader, and an old story nobody else had found.']),
    ...E(2011, 9999, ['Library e-books on loan, read on the train: forty in a year.']),
    ...E(1890, 9999, ['The children\'s room at the library: a different book every Saturday, read under the covers after lights out.'], { when: (s) => age(s) < 13 }),
  ],
  neutral: [
    'A few books borrowed, most of them finished.',
    'An hour or two with a book most weekends.',
    ...E(null, 1850, ['A novel and a book of travels from the circulating library.']),
    ...E(null, 1850, ['A borrowed almanac and a book of sermons, read by the fire.']),
    ...E(1830, 1900, ['Penny dreadfuls swapped with friends: Varney the Vampire and Sweeney Todd, a number at a time.'], { in: ['GB', 'IE', 'AU'] }),
    ...E(1860, 1915, ['Dime novels passed from hand to hand: Deadwood Dick and Buffalo Bill.'], { in: ['US', 'CA'] }),
    ...E(1850, 1960, ['The reading room on wet afternoons: the papers, the magazines, and a nap.', 'Two books a fortnight from the lending library, stamped and back on time.']),
    ...E(1950, 1970, ['Rented manga from the kashihon-ya on the corner, ten yen a volume.'], { in: ['JP'], when: (s) => age(s) < 30 }),
    ...E(1960, 9999, ['A book a fortnight from the library, and the odd magazine.', 'You browsed the new arrivals and took home whatever looked shortest.']),
    ...E(1997, 2012, ['An hour at the library\'s internet terminals, and a book on the way out.']),
    ...E(2011, 9999, ['A couple of e-books from the library and one in paper, for old times\' sake.']),
    ...E(1890, 9999, ['Picture books and a story hour at the library.'], { when: (s) => age(s) < 10 }),
  ],
  bad: [
    'You took out more books than you read, and paid the fines for the rest.',
    'A book you had waited months for turned out to be dull, and you gave up halfway.',
    ...E(null, 1920, ['The book you wanted was always out; you made do with a volume of sermons.', 'Candles were dear; you read a chapter a night and fell asleep over it.']),
    ...E(1850, 1960, ['The reading room was cold, the clock loud, and the librarian kept shushing you.']),
    ...E(1920, 1960, ['The book you wanted had a waiting list as long as your arm.']),
    ...E(1920, 1991, ['The waiting list for anything worth reading was months long; you read the approved classics again.'], { in: SOVIET }),
    ...E(1960, 9999, ['You returned the books unread, three weeks late.', 'You started a big book in January and were still on chapter four in December.']),
    ...E(2011, 9999, ['The e-book waiting list was forty people long; you lost interest by your turn.']),
    ...E(1890, 9999, ['A lost library book and a fine your parents paid, with a lecture.'], { when: (s) => age(s) < 14 }),
  ],
};

export const MEDITATE = {
  good: [
    'You came out of the year calmer than you went in.',
    'A little quiet each day, and the worries got smaller.',
    ...E(null, 1965, ['A quiet hour each evening, the house asleep, and your thoughts in order.']),
    ...E(null, 1965, ['An hour of quiet prayer each evening steadied you.', 'Long walks alone, and a little peace in an empty church.'], { when: christian }),
    ...E(null, 1965, ['The rosary each evening, and an easier heart.'], { when: faith('catholic') }),
    ...E(null, 1965, ['A lamp before the icons and the Jesus Prayer, said over and over until the noise stopped.'], { when: faith('orthodox') }),
    ...E(null, 9999, ['The night prayer, then dhikr on your beads until a stillness came.'], { when: faith('muslim') }),
    ...E(null, 9999, ['Japa on your mala every dawn, a hundred and eight names, and a quieter mind.'], { when: faith('hindu', 'sikh') }),
    ...E(null, 9999, ['Zazen at the temple before dawn: your legs ached and your head cleared.'], { in: ['JP'] }),
    ...E(null, 9999, ['Mornings in the temple hall, sitting with the monks, and a peace that lasted the day.'], { when: faith('buddhist') }),
    ...E(null, 9999, ['The psalms each morning, and a Sabbath that really was a rest.'], { when: faith('jewish', 'orthodoxJewish') }),
    ...E(null, 1965, ['Long walks alone with your own thoughts, and fewer bad nights.'], { when: (s) => !faithGroup(s) }),
    ...E(null, 9999, ['Incense before the ancestors\' tablets each morning, a quiet hour, and a steadier heart.'], { when: faith('chinese', 'shinto') }),
    ...E(1965, 9999, ['You found a little stillness.', 'Ten minutes every morning, sitting with your breath.', 'A meditation class on Tuesday evenings, and fewer sleepless nights.']),
    ...E(1967, 1990, ['A mantra of your own from a Transcendental Meditation teacher, twenty minutes twice a day.'], { notIn: ['IN'] }),
    ...E(1980, 9999, ['Ten days of silence at a vipassana retreat: hard going, and you came home a different person.'], { when: adult }),
    ...E(2012, 9999, ['A mindfulness course, eight weeks of it, and you actually kept it up.']),
  ],
  neutral: [
    'A few quiet minutes most days.',
    'You tried to sit still for a while each day, and mostly managed.',
    ...E(null, 1965, ['Church on Sundays, and a little private prayer when things were bad.'], { when: christian }),
    ...E(null, 9999, ['The five prayers when you could, and a quiet hour on Fridays.'], { when: faith('muslim') }),
    ...E(null, 9999, ['A puja at the household shrine, flowers and a lamp, most mornings.'], { when: faith('hindu') }),
    ...E(null, 9999, ['Incense at the family altar and a few quiet breaths.'], { when: faith('buddhist', 'chinese', 'shinto') }),
    ...E(null, 1965, ['An evening walk, and an hour with no one asking anything of you.']),
    ...E(1965, 9999, ['A yoga class on Wednesdays, and the breathing at the end was the best part.', 'Some mornings you sat with your breath; most mornings you meant to.']),
    ...E(2013, 9999, ['A meditation app, a streak of eleven days, and then you forgot.']),
  ],
  bad: [
    'You tried to still your mind and spent the time making lists.',
    'Quiet did not come easily this year, though you kept trying.',
    ...E(null, 1965, ['Prayer came hard this year; the words felt hollow, though you kept saying them.']),
    ...E(null, 1965, ['You knelt to pray each night and fell asleep halfway through.'], { when: christian }),
    ...E(null, 1965, ['The walks were meant to calm you; you brooded the whole way round.']),
    ...E(1965, 9999, ['Cross-legged for ten minutes, a foot gone to sleep, and your thoughts racing.', 'A meditation class where the man next to you snored.', 'You signed up for a course and dropped out after the second week.']),
    ...E(1980, 9999, ['A silent retreat you left on the third day.'], { when: adult }),
  ],
};

/** The doctor's pronouns come in vars: { pr: 'she' | 'he', his: 'her' | 'his' } (Activities.womanDoctorShare). */
export const DOCTOR = {
  good: [
    'You came away from the doctor\'s feeling better than you had in months.',
    'The doctor found nothing to worry about, and said so kindly.',
    ...E(1870, 1900, ['A clinical thermometer under your tongue, a careful look, and the right medicine.']),
    ...E(null, 1870, ['The doctor sounded your chest, let a little blood and sent his bill.', 'The doctor came on horseback, prescribed rest and a tonic, and the fever went.']),
    ...E(null, 1900, ['The doctor took your pulse, looked at your tongue and prescribed a tonic.', 'The doctor listened to your chest and ordered fresh air and plain food; it worked.']),
    ...E(1870, 1900, ['The doctor sounded your chest with his stethoscope and sent his bill.']),
    ...E(1900, 1950, ['The doctor listened to your chest, took your pulse and wrote a prescription. You felt better for it.', (v) => `The doctor looked you over in ${v.his} front-room surgery and sent you home with a bottle of medicine.`, (v) => `The doctor caught a bad chest early; ${v.pr} had you in bed for a week, and you mended.`]),
    ...E(1911, 1948, ['The panel doctor gave you a proper going-over, for once, and a bottle that worked.'], { in: ['GB'], when: adult }),
    ...E(1948, 9999, ['Your GP on the National Health: no bill, a prescription, and you were right as rain.'], { in: ['GB'] }),
    ...E(1930, 1991, ['A full check at the polyclinic, every specialist in a morning, and a clean bill of health.'], { in: SOVIET }),
    ...E(1968, 1985, ['The barefoot doctor came round with his needles and herbs, and set you right.'], { in: ['CN'] }),
    ...E(1961, 9999, ['A check at the neighbourhood clinic, covered by the national insurance: a little medicine, and you were well.'], { in: ['JP'] }),
    ...E(1950, 9999, [(v) => `Your doctor ran a full checkup and treated what ${v.pr} found.`, 'A checkup, blood tests and a prescription: your doctor caught something early.', 'A clean bill of health, and a pat on the back.']),
  ],
  neutral: [
    ...E(null, 1900, ['The doctor prescribed a tonic that tasted of iron and did you no harm.', 'The doctor came, felt your pulse, and told you to rest.', 'A powder from the doctor and a note to keep warm.', 'The doctor\'s visit cost more than the medicine; both helped a little.']),
    ...E(1900, 1950, ['A long wait in the doctor\'s front room, a quick look, and a bottle of medicine.', 'The doctor said it was nothing much and wrote you something for it.', (v) => `The doctor saw you between ${v.his} rounds, and the medicine did its job.`, 'A tonic, some advice about fresh air, and a bill.']),
    ...E(1948, 9999, ['Ten minutes with the GP and a prescription to take to the chemist.'], { in: ['GB'] }),
    ...E(1930, 1991, ['A morning queuing at the polyclinic, a stamp in your card, and some pills.'], { in: SOVIET }),
    ...E(1950, 9999, [(v) => `Your doctor gave you a thorough going-over and some advice ${v.pr} expected you to ignore.`, 'A routine checkup: blood pressure, a prescription, see you next year.', 'The doctor ran some tests and they came back fine.', 'A checkup, a repeat prescription and a reminder about your weight.']),
  ],
  bad: [
    ...E(null, 1900, ['The tonic tasted of tar and the doctor\'s bill was worse, but you mended.', 'The doctor came late and stayed briefly; you got better anyway.', 'Blistering, a purge and a week in bed: the cure was nearly the worse part.', 'The doctor shook his head over you, and you recovered in spite of him.']),
    ...E(1900, 1950, ['Two hours on a hard bench in the waiting room for five minutes with the doctor.', 'The medicine made you sick before it made you better.', (v) => `The doctor was short with you; ${v.pr} had a waiting room full of worse cases.`, 'The bill was steep, and the cure slow.']),
    ...E(1930, 1991, ['A day lost in the polyclinic corridors, and a nurse who wanted a little something for the referral.'], { in: SOVIET }),
    ...E(1950, 9999, ['A three-week wait for an appointment, then twelve minutes and a prescription.', 'Tests, more tests, and a long wait for results that were fine in the end.', (v) => `The doctor looked at the clock more than at you, but ${v.pr} got it right.`, 'A course of tablets that upset your stomach, then did the trick.']),
  ],
};

export const SALON = {
  good: [
    'You looked well and knew it.',
    'An hour of being fussed over, and you felt the better for it.',
    ...E(null, 1900, ['A hot bath, and your hair washed, dressed and pinned for Sunday.', 'Your hair curled with hot tongs and a new ribbon for church: you were admired all morning.'], { when: fem }),
    ...E(null, 1900, ['A shave and a haircut at the barber\'s, then a soak at the bathhouse.', 'A hot towel and a close shave at the barber\'s, and your whiskers trimmed just so.'], { when: (s) => !fem(s) }),
    ...E(1880, 1930, ['A Marcel wave, the irons heated on the stove, and you looked like an actress.'], { when: fem }),
    ...E(1900, 1960, ['A shampoo and set at the hairdresser\'s, and a week of looking your best.', 'A permanent wave at the hairdresser\'s: hours under the machine, worth it.'], { when: fem }),
    ...E(1900, 1960, ['A short back and sides and a hot towel at the barber\'s.', 'A haircut, a shave and a talk about the football at the barber\'s.'], { when: (s) => !fem(s) }),
    ...E(1928, 1970, ['A cut, a shave and a dab of Brylcreem: you could see your face in your hair.'], { in: ['GB', 'IE', 'AU', 'NZ', 'IN', 'ZA'], when: (s) => !fem(s) }),
    ...E(1960, 1975, ['A beehive at the salon, lacquered so hard it lasted all week.'], { when: fem }),
    ...E(1960, 1985, ['A cut and blow-dry at the salon, and you felt like a film star.'], { when: fem }),
    ...E(1960, 1985, ['A cut at the new unisex salon, and you looked like a pop star.', 'A smart cut and a close shave with the barber\'s cut-throat razor.'], { when: (s) => !fem(s) }),
    ...E(1975, 9999, ['You walked out looking sharp.', 'A new cut, and three people noticed.']),
    ...E(1975, 9999, ['A cut, colour and a manicure: an afternoon to yourself.', 'Highlights and a blow-dry, and you caught yourself in every shop window.'], { when: fem }),
    ...E(1975, 9999, ['A fresh cut and a beard trim.'], { when: (s) => !fem(s) }),
    ...E(2010, 9999, ['A skin fade, a hot towel and a beard oil at the new old-fashioned barbershop.'], { when: (s) => !fem(s) }),
    ...E(null, 9999, ['The hamam: the steam, a scrubbing with the kese mitt by the attendant, and skin like a child\'s.'], { in: ['TR', 'EG', 'IR', 'MA', 'SY'] }),
    ...E(null, 9999, ['A long soak at the sento, then the barber next door: you glowed.'], { in: ['JP'] }),
    ...E(null, 9999, ['The banya with a birch venik and a plunge in cold water: you came out a new person.'], { in: ['RU', 'UA', 'BY'] }),
  ],
  neutral: [
    'A trim, nothing fancy, and you looked tidier for it.',
    'A tidy-up, and an hour of somebody else\'s gossip.',
    ...E(null, 1900, ['Your hair washed and dressed by your sister, as every Saturday.'], { when: fem }),
    ...E(null, 1900, ['Your hair brushed a hundred strokes, oiled and plaited.'], { when: fem }),
    ...E(null, 1900, ['A trim of the whiskers at the barber\'s, and the week\'s gossip.'], { when: (s) => !fem(s) }),
    ...E(1900, 1960, ['A trim at the hairdresser\'s, and the magazines read under the dryer.'], { when: fem }),
    ...E(null, 1900, ['A shave at the barber\'s, a penny for the newspaper while you waited.'], { when: (s) => !fem(s) }),
    ...E(1900, 1960, ['A wash and set, the same as always.'], { when: fem }),
    ...E(1900, 1960, ['A short back and sides, sixpence and a tip.', 'The usual at the barber\'s.'], { when: (s) => !fem(s) }),
    ...E(1960, 9999, ['The usual cut at the usual place.', 'A trim and a wash; the stylist talked about her holidays.']),
    ...E(null, 9999, ['A Friday at the hamam with the neighbours: steam, tea and talk.'], { in: ['TR', 'EG', 'IR'] }),
    ...E(1990, 9999, ['An evening at the jjimjilbang, sweating in the kiln room with half the neighbourhood.'], { in: ['KR'] }),
  ],
  bad: [
    'The cut was shorter than you asked for. It grew back.',
    'You spent a long time waiting and came out looking much the same.',
    'A long wait, a cold towel and a bill bigger than you expected.',
    ...E(null, 1900, ['The barber\'s razor nicked you twice, and the bathhouse water was lukewarm.'], { when: (s) => !fem(s) }),
    ...E(null, 1900, ['The curling tongs were too hot: a smell of singed hair all through church.'], { when: fem }),
    ...E(1906, 1960, ['The permanent wave frizzed; you wore a headscarf for a fortnight.'], { when: fem }),
    ...E(1900, 1960, ['Caught in the rain on the way home: the set was ruined before anyone saw it.'], { when: fem }),
    ...E(1900, 1960, ['A new barber, a lopsided parting, and a week of jokes about it.'], { when: (s) => !fem(s) }),
    ...E(1960, 9999, ['The colour came out brassy; it took a second appointment to fix.', 'A fashionable cut that suited the stylist better than you.']),
  ],
};

/** A week away in the game's own day (the historic holidays are life/HolidaysOfTheDay.js). vars: { place } */
export const VACATION = {
  good: [
    (v) => `A week in ${v.place}: sunshine every day and nothing to do.`,
    (v) => `You spent a week in ${v.place}, and came back brown, rested and full of plans.`,
    (v) => `${v.place} for a week: long lunches, early nights, and not one thought of work.`,
    (v) => `A week in ${v.place}, in a little place with a view that you will go back to.`,
  ],
  neutral: [
    (v) => `You spent a week in ${v.place}.`,
    (v) => `A week in ${v.place}: some sights, some sleep, and a sunburn.`,
    (v) => `A few days in ${v.place}, and the time went faster than you wanted.`,
    (v) => `A week away in ${v.place}; the hotel was fine and the food better.`,
  ],
  bad: [
    (v) => `A week in ${v.place}, and it rained for most of it.`,
    (v) => `You spent a week in ${v.place} with a cold you had brought with you.`,
    (v) => `A week in ${v.place}: the room was noisy and the beds were hard, but it was a week off.`,
    (v) => `A week in ${v.place}; you spent the first three days still thinking about work.`,
  ],
};

/** The tier of an outcome from the gain already rolled: the top of the range is good, the bottom poor. */
export function tierOf(value, lo, hi) {
  const span = hi - lo;
  return value >= hi - span * 0.3 ? 'good' : value <= lo + span * 0.2 ? 'bad' : 'neutral';
}
