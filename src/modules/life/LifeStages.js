/**
 * Choices for the quiet stretches of a life (a survey of simulated lives found most years before six
 * and many after seventy passed with nothing to decide, and thinner years in Nigeria, Kenya and
 * Russia than in America or Britain):
 *
 *   Toddler (1–5)   first words, the first day at nursery, the measles before the vaccine, the jab after it.
 *   Child (6–12)    the playground, the broken window, comics, the wireless, television or the console of
 *                   the day; work in the fields where children worked; a first fast in Ramadan.
 *   Teen (13–17)    exams, a first job, learning to drive, the dare, a coming-of-age ceremony.
 *   Elder (71+)     grandchildren, a fall, a memoir, the funerals of old friends, the scam call.
 *   Faith           a pilgrimage, a season of doubt, a quarrel in the congregation.
 *   Work            the stolen credit, the mentor, the overtime ask.
 *   Later          some choices come back: the window you owned up to, the test you copied, the jab.
 *   Places          Nigeria's power cuts and NYSC year, Kenya's matatus, harambee and M-Pesa, Ghana's
 *                   funerals, South Africa's load-shedding, Cairo's microbuses, the Russian dacha and the
 *                   queue, Mexico's quinceañera and Day of the Dead, Brazil's Carnaval.
 *
 * Each card at most once a life. state.stages = { seen: { id: age } }
 */
import { Random } from '../../core/Random.js';
import { yearNow } from '../world/Eras.js';
import { regimeHere } from '../world/Regimes.js';

const sideRng = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 2246822519) ^ ((state.character?.age ?? 0) * 3266489917 + 0x51a9 + salt)) >>> 0);
const cc = (state) => state.character.countryId ?? 'US';
const WEST = ['US', 'GB', 'IE', 'CA', 'AU', 'NZ', 'FR', 'DE', 'AT', 'NL', 'BE', 'CH', 'SE', 'NO', 'DK', 'FI', 'IT', 'ES', 'PT'];
const MUSLIM = ['EG', 'ID', 'PK', 'BD', 'SA', 'TR', 'IR', 'IQ', 'SY', 'JO', 'MA', 'DZ', 'TN', 'LY', 'SD', 'AF', 'MY', 'AE', 'KW', 'QA', 'BH', 'OM', 'YE', 'SN', 'ML', 'NE'];
const CATHOLIC = ['IT', 'ES', 'PT', 'FR', 'IE', 'PL', 'MX', 'BR', 'AR', 'CO', 'PE', 'CL', 'PH', 'AT', 'BE'];
const POOR_RURAL = ['IN', 'NG', 'KE', 'GH', 'ET', 'BD', 'PK', 'TZ', 'UG', 'EG', 'ID', 'CN', 'VN'];

/** A card: { id, ages: [from, to], when?(state, y), title, text, options: [{ id, label, fx, text }] }. */
const C = (id, ages, title, text, options, when = null) => ({ id, ages, title, text, options, when });
const O = (id, label, text, fx = {}, later = null) => ({ id, label, text, fx, later });
/** A consequence that comes back: L(years, chance, text, fx). */
const L = (years, chance, text, fx = {}) => ({ years, chance, text, fx });
const was = (y, from, until = 9999) => y >= from && y < until;

const CARDS = [
  /* ---- Toddler ---- */
  C('firstWords', [1, 2], 'First Words', 'Everyone is waiting for your first word.', [O('mama', '👩 "Mama"', 'Your mother cried a little.', { happiness: 3 }), O('no', '🙅 "No!"', 'It was a sign of things to come.', { happiness: 1 }), O('dog', '🐶 The dog\'s name', 'The dog took it well.', { happiness: 2 })]),
  C('tantrum', [2, 4], 'The Tantrum', 'You wanted the sweets at the checkout. You were told no. The floor looks very inviting.', [O('scream', '😫 Lie down and scream', 'You did not get the sweets, but everyone in the shop knew you.', { stress: 3 }), O('sulk', '😤 Sulk magnificently', 'You sulked for an hour and forgot why.', {}), O('accept', '🙂 Let it go', 'Your parent looked at you as if you were a different child.', { happiness: 2 })]),
  C('imaginaryFriend', [3, 5], 'An Imaginary Friend', 'You have a friend no one else can see. They have opinions about dinner.', [O('keep', '🧸 Keep them close', 'Your friend kept you company for a year, then quietly left.', { happiness: 3, smarts: 1 }), O('tell', '🗣️ Introduce them to the family', 'A place was laid for them at the table, once.', { happiness: 2 })]),
  C('nursery', [3, 5], 'The First Day at Nursery', 'A room full of strangers, a peg with your name on it, and your parent walking away.', [O('cling', '😢 Cling to the leg', 'It took a week before you let go at the gate.', { stress: 3 }), O('run', '🏃 Run straight to the toys', 'You didn\'t look back. Your parent did.', { happiness: 3 })], (s, y) => (WEST.includes(cc(s)) ? y >= 1950 : y >= 1985)),
  C('measles', [1, 5], 'Measles', 'A fever, then the rash. The room is kept dark because the light hurts your eyes.', [O('rest', '🛏️ Stay in the dark and rest', 'You came through it, thinner and very bored.', { health: -6 }), O('remedy', '🌿 The family\'s own remedy', 'Your grandmother\'s remedy did no harm, and you recovered.', { health: -7, happiness: 1 })], (s, y) => y < (WEST.includes(cc(s)) ? 1968 : 2000)),
  C('jab', [1, 5], 'The Jab', 'The nurse has a needle and a lollipop. The needle comes first.', [O('brave', '😬 Be brave', 'You didn\'t cry. You told everyone about it for a week.', { happiness: 2, health: 2 }), O('howl', '😭 Howl the building down', 'You got the lollipop anyway.', { health: 2 }, L(4, 0.4, 'An outbreak went round your school. You were vaccinated and barely noticed it.', { happiness: 1 }))], (s, y) => y >= (WEST.includes(cc(s)) ? 1955 : 1980)),
  C('lost', [3, 5], 'Lost', 'One moment your parent was there, by the stall. Now there are only legs.', [O('cry', '😢 Stand still and cry', 'A stranger kept you by the hand until your frantic parent ran up.', { stress: 3 }), O('search', '🔎 Go and look for them', 'You found the sweet stall, then a policeman found you.', { stress: 2, smarts: 1 })]),
  C('bedtime', [2, 5], 'Bedtime', 'One more story. Just one.', [O('story', '📖 One more story', 'You were asleep before the end.', { happiness: 2, smarts: 1 }), O('screen', '📺 The programme before bed', 'You fell asleep in front of it and were carried up.', { happiness: 2 })], (s, y) => y >= 1925),

  /* ---- Child ---- */
  C('playground', [6, 11], 'The Playground', 'A bigger child has taken your ball and is daring you to get it back.', [O('stand', '✊ Stand up to them', 'There was a scuffle; you got the ball and a grazed knee.', { happiness: 2, health: -1 }), O('teacher', '🧑‍🏫 Tell the teacher', 'You got the ball back and a name for telling tales.', { happiness: -1 }), O('leave', '🚶 Walk away', 'You found something else to do. It still stung.', { stress: 2 })]),
  C('window', [7, 12], 'The Broken Window', 'Your ball went through a neighbour\'s window. Nobody saw.', [O('confess', '🙋 Knock and own up', 'The neighbour was gruff, then kind. You paid it off in chores.', { happiness: 1 }, L(3, 0.6, 'The neighbour you owned up to years ago put in a good word for you — "honest as the day is long".', { happiness: 3 })), O('run', '🏃 Run', 'You never told anyone. You still think about it.', { stress: 3 }, L(2, 0.3, 'The neighbour finally worked out whose ball broke the window. Your parents found out too.', { happiness: -3 }))]),
  C('pet', [7, 12], 'A Pet', 'You want a pet more than anything. You have prepared a speech.', [O('ask', '🐾 Make the speech', 'It worked, on condition you look after it. You mostly did.', { happiness: 5 }), O('stray', '🐈 Bring home a stray', 'It stayed. Nobody could quite say how.', { happiness: 4 })]),
  C('screen', [7, 12], 'After School', 'After school there is one thing everyone at school talks about.', [O('in', '🎮 Join in', 'You knew all the names and catchphrases. You belonged.', { happiness: 4 }), O('outside', '🌳 Go outside instead', 'You built a den with two friends. It lasted all summer.', { fitness: 3, happiness: 2 })], (s, y) => y >= 1925),
  C('play', [7, 12], 'The School Play', 'Parts for the school play are being handed out.', [O('lead', '🎭 Try for the lead', 'You got it. You forgot one line and nobody noticed.', { happiness: 4, looks: 1 }), O('crew', '🎨 Paint the scenery', 'The backdrop was the best thing in it.', { smarts: 1, happiness: 2 })], (s, y) => y >= 1890),
  C('team', [8, 12], 'Trials', 'There are trials for the school team.', [O('try', '⚽ Try out', 'You made the team, on the bench at first.', { fitness: 4, happiness: 2 }), O('skip', '📚 Not for you', 'You spent those afternoons reading.', { smarts: 2 })]),
  C('fields', [8, 12], 'Work Before School', 'The harvest is in and the family needs every pair of hands — including yours.', [O('work', '🌾 Work the harvest', 'You missed weeks of school. The family was grateful.', { fitness: 3, smarts: -2 }), O('school', '📚 Beg to stay in school', 'They let you go to school in the mornings and work the afternoons.', { smarts: 2, stress: 3 })], (s, y) => (POOR_RURAL.includes(cc(s)) ? y < 1995 : y < 1920)),
  C('test', [9, 12], 'The Test', 'The child next to you has left their answers in plain sight.', [O('own', '✍️ Do your own', 'You got a middling mark you earned.', { smarts: 1 }), O('copy', '👀 Copy', 'You got a good mark and a knot in your stomach.', { stress: 3 }, L(1, 0.35, 'The teacher compared two identical papers. Detention, a letter home, and a reputation.', { happiness: -4, stress: 3 }))]),
  C('instrument', [7, 12], 'An Instrument', 'There is a chance to learn an instrument at school.', [O('learn', '🎻 Learn it', 'Years of practice and one proud recital.', { smarts: 2, happiness: 2 }), O('no', '🙅 No thanks', 'You were spared the scales.', {})], (s, y) => y >= 1900),
  C('firstFast', [10, 12], 'A First Fast', 'This Ramadan you\'re old enough to try fasting with the grown-ups, at least for a few days.', [O('fast', '🌙 Fast with the family', 'The iftar after your first full day tasted like nothing ever had.', { happiness: 4 }), O('half', '🍞 Half days, for now', 'Your grandmother said there was time.', { happiness: 2 })], (s) => MUSLIM.includes(cc(s))),
  C('kites', [8, 12], 'Kite Day', 'Makar Sankranti: every roof in the street is full of kite-flyers, and the sky is full of kites.', [O('fight', '🪁 Fight kites from the roof', 'You cut three kites and lost one. Your fingers were raw.', { happiness: 5 }), O('chase', '🏃 Chase the cut kites', 'You came home with a bundle of other people\'s kites.', { fitness: 2, happiness: 3 })], (s) => cc(s) === 'IN'),

  /* ---- Teen ---- */
  C('exams', [15, 17], 'Exam Season', 'The exams that decide what comes next are six weeks away.', [O('cram', '📚 Study every hour', 'You did well, and you were exhausted.', { smarts: 4, stress: 6 }, L(1, 0.5, 'The results came: better than anyone expected.', { happiness: 5 })), O('balance', '⚖️ Study, and keep living', 'You did decently and stayed sane.', { smarts: 2, happiness: 2 }), O('skip', '🎉 Wing it', 'You did worse than you might have.', { happiness: 3, smarts: -1 })], (s, y) => y >= 1900),
  C('firstJob', [13, 16], 'A First Job', 'The newsagent needs someone for the morning round.', [O('take', '🚲 Take it', 'Early starts and your own money for the first time.', { fitness: 2, happiness: 2 }), O('no', '🛌 Sleep instead', 'You valued your mornings.', {})], (s, y) => y >= 1900),
  C('driving', [16, 17], 'Learning to Drive', 'A parent has agreed to teach you to drive. They are already gripping the dashboard.', [O('learn', '🚗 Learn', 'You passed on the second go.', { happiness: 3, stress: 2 }), O('wait', '⏳ Not yet', 'You took the bus a while longer.', {})], (s, y) => (cc(s) === 'US' ? y >= 1930 : WEST.includes(cc(s)) ? y >= 1960 : y >= 1990)),
  C('dare', [13, 16], 'The Dare', 'Behind the bike sheds someone holds out a cigarette.', [O('take', '🚬 Take a drag', 'You coughed until your eyes watered. Some of them kept it up.', { health: -1 }, L(3, 0.4, 'That first cigarette behind the sheds turned into a habit.', { health: -4, stress: -1 })), O('refuse', '🙅 No', 'You walked off. Nobody really cared, in the end.', { happiness: 1 })], (s, y) => y >= 1920 && y < 2010),
  C('comingOfAge', [13, 15], 'Coming of Age', 'Your family\'s faith marks this age with a ceremony, and there are lessons to learn first.', [O('do', '🕯️ Learn and take part', 'You stood up in front of everyone. Your grandparents glowed.', { happiness: 4, smarts: 1 }), O('refuse', '🤷 Refuse', 'There was a row, and then an uneasy peace.', { stress: 4 })], (s) => regimeHere(s).religion !== 'banned'),
  C('election', [14, 17], 'The School Election', 'You could stand for the student council.', [O('stand', '🗳️ Stand', 'You won, narrowly, on a promise about the canteen.', { happiness: 3, smarts: 1 }), O('no', '🙅 Leave it to others', 'Someone else got the canteen promise.', {})], (s, y) => y >= 1940 && regimeHere(s).kind === 'democracy'),
  C('party', [15, 17], 'The Party', 'Someone\'s parents are away for the weekend.', [O('go', '🎉 Go', 'A great night, mostly. You got home very late.', { happiness: 4, stress: 1 }), O('stay', '🏠 Stay in', 'You heard all about it on Monday.', {})]),

  C('subjects', [14, 16], 'Choosing Subjects', 'You have to choose what to study for the last years of school.', [O('sciences', '🔬 The sciences', 'Hard going, and doors opened.', { smarts: 3, stress: 2 }), O('arts', '📜 Languages and the arts', 'You loved it.', { happiness: 3, smarts: 1 }), O('practical', '🔧 Something practical', 'You could fix anything by the end.', { fitness: 1, smarts: 1 })], (s, y) => y >= 1920),
  C('strictTeacher', [11, 16], 'The Strict Teacher', 'A teacher has taken against you. Everything you hand in comes back covered in red.', [O('prove', '📚 Prove them wrong', 'By the end of the year they read your essay to the class.', { smarts: 3, stress: 3 }, L(5, 0.4, 'The teacher who was hardest on you wrote you a glowing reference.', { happiness: 3 })), O('fight', '😤 Answer back', 'Detention, and a note home.', { stress: 3, happiness: -2 }), O('switch', '🔀 Ask to change class', 'A new teacher, and a fresh start.', { happiness: 2 })], (s, y) => y >= 1880),
  C('trip', [11, 16], 'The School Trip', 'There\'s a school trip, and it costs money the family doesn\'t really have.', [O('ask', '🙏 Ask anyway', 'They found the money. You never forgot it.', { happiness: 4 }), O('skip', '🏠 Say you don\'t want to go', 'You said you didn\'t mind. You did.', { happiness: -2 })], (s, y) => y >= 1920),
  C('scholarship', [15, 17], 'A Scholarship', 'A teacher thinks you could win a scholarship and offers to coach you after school.', [O('try', '🏅 Go for it', 'Months of extra work and an exam you\'ll remember all your life.', { smarts: 4, stress: 4 }, L(1, 0.5, 'The letter came: you won the scholarship.', { happiness: 6 })), O('no', '🙅 Not for you', 'You kept your evenings.', {})], (s, y) => y >= 1900),
  C('expelled', [13, 17], 'In Trouble at School', 'You were caught in the middle of a fight that wasn\'t yours.', [O('explain', '🗣️ Explain what happened', 'The head believed you, mostly.', { stress: 2 }), O('loyal', '🤐 Say nothing, protect a friend', 'A suspension for you; a friend for life.', { happiness: 1, stress: 3 }, L(6, 0.5, 'The friend you covered for at school turned up when you needed them most.', { happiness: 5 }))]),
  C('festival', [8, 80], 'The Festival', 'The great festival of the year is coming, and the family is gathering.', [O('host', '🏠 Host it this year', 'Cooking for days, the house full, the best one in years.', { happiness: 5, stress: 3 }), O('travel', '🧳 Travel home for it', 'Crowded trains and your mother\'s cooking at the end of them.', { happiness: 4 })], (s) => regimeHere(s).religion !== 'banned'),
  C('interfaith', [20, 40], 'A Different Faith', 'You\'ve fallen for someone whose family is of another faith. Both families have opinions.', [O('marry', '💍 Follow your heart', 'Two ceremonies and a lot of diplomacy. It worked.', { happiness: 5, stress: 4 }), O('convert', '🕊️ Take their faith', 'Your own family took a while to come round.', { happiness: 3, stress: 3 }), O('part', '💔 Part', 'It was the sensible thing. It didn\'t feel like it.', { happiness: -5 })], (s) => regimeHere(s).religion !== 'banned'),
  C('secretWorship', [18, 80], 'Worship in Secret', 'Religion is forbidden, but there is a meeting in a flat across town, behind drawn curtains.', [O('go', '🕯️ Go', 'An hour of prayer in a whisper. You came home lighter.', { happiness: 4, stress: 3 }, L(2, 0.2, 'Someone at the secret meetings informed. You were called in for a "conversation".', { stress: 8, happiness: -4 })), O('no', '🚪 Stay away', 'Safer. Emptier.', { happiness: -2 })], (s) => regimeHere(s).religion === 'banned'),
  C('ngExam', [16, 19], 'JAMB', 'The university entrance exam is next month, and half your class is buying "expo" — leaked answers.', [O('study', '📚 Study honestly', 'A respectable score, earned.', { smarts: 3 }), O('expo', '🤫 Buy the expo', 'It was fake. You scored worse than if you\'d studied.', { stress: 4, smarts: -1 })], (s, y) => cc(s) === 'NG' && y >= 1978),
  C('ngHarmattan', [5, 80], 'Harmattan', 'The harmattan has come: dust from the Sahara, cracked lips, cold mornings and a hazy sun.', [O('shea', '🧴 Shea butter and a scarf', 'You weathered it.', { health: 1 }), O('ignore', '🤷 Carry on', 'A cough that lasted the season.', { health: -2 })], (s) => ['NG', 'GH'].includes(cc(s))),
  C('ngOwambe', [10, 25], 'Owambe', 'An owambe party: matching aso ebi, a live band, jollof by the cauldron.', [O('dance', '💃 Dance all night', 'Money sprayed, feet sore, a great night.', { happiness: 5 }), O('eat', '🍛 Find the food first', 'Two plates of jollof and a seat in the shade.', { happiness: 3 })], (s, y) => cc(s) === 'NG' && y >= 1950),

  /* ---- Elder ---- */
  C('grandchild', [71, 99], 'The Grandchildren', 'The grandchildren are here for the holidays.', [O('teach', '🧶 Teach them something of yours', 'They will remember it longer than you think.', { happiness: 5 }), O('spoil', '🍬 Spoil them', 'Their parents sighed. The children were delighted.', { happiness: 4 })]),
  C('fall', [72, 99], 'A Fall', 'You missed the last step on the stairs.', [O('doctor', '🩺 Get it seen to', 'A bad sprain, and a rail fitted on the stairs.', { health: -4 }), O('fine', '💪 Say you\'re fine', 'It was a crack in the wrist after all, found a week later.', { health: -7 }, L(1, 0.5, 'The wrist you didn\'t have seen to set badly; it aches when it rains.', { health: -3 }))]),
  C('memoir', [70, 95], 'Your Story', 'Someone asks you to write down what you remember, before it goes.', [O('write', '✍️ Write it', 'A hundred pages, printed and bound for the family.', { happiness: 4, smarts: 1 }), O('tell', '🎙️ Tell it aloud', 'A grandchild recorded hours of it.', { happiness: 3 })]),
  C('funerals', [74, 99], 'Another Funeral', 'An old friend has died: the last who knew you when you were young.', [O('speak', '🕯️ Speak at the funeral', 'You told the story of how you met. People laughed and cried.', { happiness: -3 }), O('quiet', '🌧️ Sit at the back', 'You slipped out before the tea.', { happiness: -5 })]),
  C('scam', [70, 99], 'The Call', 'A polite voice says your bank account has been compromised and asks you to move your money to a "safe account".', [O('hang', '📵 Hang up and ring the bank', 'It was a scam. The bank thanked you.', { smarts: 1 }), O('comply', '💸 Do as they say', 'By the time anyone noticed, the money was gone.', { happiness: -8, stress: 8 }, L(1, 0.25, 'The bank refunded part of what the scammers took, after months of letters.', { happiness: 4 }))], (s, y) => y >= 1995),
  C('keys', [76, 99], 'The Car Keys', 'Your children think it\'s time you stopped driving.', [O('give', '🔑 Hand over the keys', 'You hated the bus at first, then made friends on it.', { happiness: -3, health: 1 }), O('keep', '🚗 Keep driving', 'You drove more carefully, and only by day.', { stress: 3 })], (s, y) => (cc(s) === 'US' ? y >= 1950 : y >= 1975)),
  C('phone', [70, 95], 'New Technology', 'A grandchild offers to show you how to video-call.', [O('learn', '📱 Learn it', 'You call the family every Sunday now.', { happiness: 4, smarts: 1 }), O('no', '☎️ The telephone will do', 'They ring you on the landline.', {})], (s, y) => y >= 2010),
  C('garden', [70, 95], 'The Garden', 'The garden — or the allotment, or the window box — needs you.', [O('grow', '🌱 Grow your own', 'The tomatoes were the best in the street.', { fitness: 2, happiness: 3 }), O('rest', '🪑 Sit and enjoy it', 'You watched the birds instead.', { happiness: 2 })]),

  C('reunion', [70, 85], 'The Reunion', 'Fifty years on, your old school is holding a reunion.', [O('go', '🎓 Go', 'Half the names you couldn\'t place; the other half you\'d never forgotten.', { happiness: 4 }), O('no', '🙅 Stay away', 'You looked at the photographs afterwards.', {})]),
  C('downsize', [72, 92], 'A Smaller Home', 'The house is too big now, and the stairs too steep.', [O('move', '📦 Move somewhere smaller', 'Forty years of things to sort. You kept the photographs.', { stress: 3, health: 1 }), O('stay', '🏡 Stay put', 'You moved your bed downstairs.', { happiness: 1 })]),
  C('volunteer', [70, 88], 'Something Useful', 'The library, the hospital and the school all need volunteers.', [O('yes', '🤝 Volunteer', 'Two mornings a week. You were needed.', { happiness: 5 }), O('no', '🪑 You\'ve earned your rest', 'You read more than you had in years.', { smarts: 1 })]),
  C('memory', [75, 99], 'Forgetting', 'You\'ve been forgetting things: names, appointments, where you parked.', [O('doctor', '🩺 See the doctor', 'Tests, and a plan. It helped to know.', { stress: 2 }), O('ignore', '🤷 Everyone forgets', 'Your family noticed before you did.', { stress: 4 })]),
  C('birthday', [80, 99], 'A Big Birthday', 'The family wants to throw you a party for the big birthday.', [O('party', '🎂 Let them', 'Four generations in one room.', { happiness: 6 }), O('quiet', '☕ Something quiet', 'Tea and cake with the people you love most.', { happiness: 4 })]),
  C('widow', [70, 99], 'Alone', 'The house is very quiet since your spouse died.', [O('club', '👥 Join a club', 'Bridge on Tuesdays and new friends.', { happiness: 4 }), O('family', '📞 Lean on family', 'Your children call every evening now.', { happiness: 2 })], (s) => (s.people?.list ?? []).some((p) => ['spouse', 'exSpouse'].includes(p.relation) && p.alive === false)),
  C('ngWedding', [22, 40], 'The Introduction', 'Your families are meeting for the introduction before the traditional wedding.', [O('big', '🎊 A grand affair', 'Aso ebi for everyone, and two families joined.', { happiness: 5 }), O('simple', '🏠 Keep it simple', 'Fewer guests, the same blessings.', { happiness: 3 })], (s) => cc(s) === 'NG'),
  C('ngJapa', [22, 40], 'Japa', 'Friends are leaving for London, Toronto and Houston. A cousin offers to help you apply.', [O('apply', '✈️ Start the papers', 'Visa forms, savings, and a long wait.', { stress: 3 }), O('stay', '🇳🇬 Stay and build here', 'You stayed. Some days you wondered.', { happiness: 1 })], (s, y) => cc(s) === 'NG' && y >= 2015),
  C('ngJollof', [18, 70], 'Jollof Wars', 'At a party, a Ghanaian friend says theirs is the better jollof.', [O('defend', '🍚 Defend Nigerian jollof', 'A heated, joyful argument with no winner.', { happiness: 3 }), O('concede', '🤝 Concede, diplomatically', 'Your Nigerian friends never forgave you.', { happiness: 1 })], (s, y) => ['NG', 'GH'].includes(cc(s)) && y >= 1990),

  /* ---- Faith (adults) ---- */
  C('pilgrimage', [25, 75], 'A Pilgrimage', 'You have saved for the journey of a lifetime.', [O('go', '🧳 Go', 'You came home changed, and talked about it for years.', { happiness: 6, health: -2 }), O('wait', '⏳ Another year', 'You kept the money aside.', {})], (s) => regimeHere(s).religion !== 'banned'),
  C('doubt', [20, 70], 'Doubt', 'A death in the family has shaken what you believed.', [O('talk', '🗣️ Talk to your minister, priest or imam', 'You didn\'t get answers, but you got company.', { happiness: 2, stress: -2 }), O('drift', '🌫️ Drift away for a while', 'You stopped going. Some days you missed it.', { stress: 2 })], (s) => regimeHere(s).religion !== 'banned'),
  C('congregation', [30, 75], 'A Quarrel in the Congregation', 'Your congregation is split over a new building — or a new leader.', [O('side', '⚖️ Take a side', 'Your side won; a few friends stopped speaking to you.', { stress: 3 }), O('mend', '🤝 Try to make peace', 'It took a year, and it mostly held.', { happiness: 2 })], (s) => regimeHere(s).religion === 'free' || !regimeHere(s).religion),

  /* ---- Work (adults with a job) ---- */
  C('credit', [22, 64], 'Stolen Credit', 'Your manager presented your work to the bosses as their own.', [O('confront', '🗣️ Raise it with them', 'They were embarrassed and your name went on the next report.', { stress: 3 }), O('let', '🤐 Let it go', 'You were quietly furious for a month.', { stress: 4 })], (s) => Boolean(s.career?.job)),
  C('mentor', [22, 45], 'A Mentor', 'A senior colleague offers to take you under their wing.', [O('yes', '🤝 Accept gladly', 'You learned more in a year than in the five before.', { smarts: 3, happiness: 2 }, L(4, 0.5, 'Your old mentor recommended you for something big. You owe them a dinner.', { happiness: 4 })), O('no', '🙅 You prefer your own way', 'You kept your independence.', {})], (s) => Boolean(s.career?.job)),
  C('overtime', [20, 64], 'The Weekend', 'A deadline, and the boss is asking who will come in at the weekend.', [O('yes', '💼 Volunteer', 'They noticed. So did your family.', { stress: 4 }), O('no', '🏠 Not this time', 'Someone else volunteered.', { happiness: 2 })], (s) => Boolean(s.career?.job)),

  /* ---- Places ---- */
  C('ngLight', [18, 80], 'NEPA Has Taken the Light', 'The power has gone again — the third time this week. The neighbours\' generators are already roaring.', [O('gen', '⛽ Buy a generator', 'Petrol, noise and fumes, but the freezer stays cold.', { stress: -1 }), O('wait', '🕯️ Wait it out', 'Candles, the heat, and the mosquitoes.', { stress: 3 })], (s, y) => cc(s) === 'NG' && y >= 1972),
  C('ngNysc', [21, 29], 'The NYSC Year', 'You\'ve been posted for your National Youth Service year to a state you have never seen.', [O('serve', '🎽 Serve it fully', 'A year teaching in a village school. You made friends for life.', { happiness: 4, smarts: 2 }), O('redeploy', '📄 Try to get redeployed', 'You pulled strings and served closer to home.', { stress: 2 })], (s, y) => cc(s) === 'NG' && y >= 1973),
  C('ngOkada', [18, 70], 'The Go-Slow', 'The traffic hasn\'t moved in forty minutes and you\'re late.', [O('okada', '🏍️ Jump on an okada', 'You arrived on time and terrified.', { stress: 2 }), O('wait', '🚗 Sit it out', 'You arrived an hour late, like everyone.', { stress: 3 })], (s, y) => cc(s) === 'NG' && y >= 1985),
  C('ngNaming', [22, 60], 'A Naming Ceremony', 'There is a new baby in the family and the naming ceremony is on the eighth day.', [O('host', '🎉 Help host it', 'Food for two hundred and a name with a meaning.', { happiness: 5 }), O('attend', '🎁 Attend and give a gift', 'You danced and sprayed money on the parents.', { happiness: 3 })], (s) => ['NG', 'GH'].includes(cc(s))),
  C('keMatatu', [18, 70], 'The Matatu', 'The matatu blares music, the tout hangs out of the door, and there\'s room for "one more" — there is always room for one more.', [O('ride', '🚐 Squeeze in', 'You got there fast and deaf.', { happiness: 1 }), O('walk', '🚶 Walk', 'An hour on foot in the sun.', { fitness: 2 })], (s, y) => cc(s) === 'KE' && y >= 1960),
  C('keHarambee', [25, 75], 'Harambee', 'The village is holding a harambee to pay for a new classroom.', [O('give', '🤝 Give generously', 'Your name was read out. The classroom went up.', { happiness: 4 }), O('organise', '📋 Organise it', 'You raised twice the target.', { happiness: 5, stress: 2 })], (s, y) => cc(s) === 'KE' && y >= 1963),
  C('keMpesa', [18, 80], 'M-Pesa', 'Your family upcountry needs money today, and the bank is two hours away.', [O('send', '📱 Send it by phone', 'It arrived in seconds. Your mother texted back a blessing.', { happiness: 3 }), O('bus', '🚌 Send cash with someone on the bus', 'It got there, two days later.', { stress: 2 })], (s, y) => cc(s) === 'KE' && y >= 2007),
  C('ghFuneral', [25, 85], 'The Funeral', 'A great-uncle has died. The funeral will be the event of the year: a weekend, a band, printed cloth.', [O('pay', '💸 Help pay for it', 'It was a send-off the town talked about.', { happiness: 2 }), O('attend', '🖤 Attend in the family cloth', 'You danced until the small hours.', { happiness: 3 })], (s) => cc(s) === 'GH'),
  C('zaLoad', [18, 80], 'Load-Shedding', 'Stage 4 load-shedding tonight: the schedule says the power goes at six.', [O('braai', '🔥 Braai in the dark', 'The neighbours came over. Best night of the month.', { happiness: 3 }), O('inverter', '🔋 Buy an inverter', 'Expensive, but the lights stay on.', { stress: -1 })], (s, y) => cc(s) === 'ZA' && y >= 2008),
  C('egMicrobus', [18, 70], 'The Microbus', 'Rush hour in Cairo: the microbus is full, but the driver is waving you on.', [O('ride', '🚐 Climb in', 'You held on to the door frame all the way.', { stress: 2 }), O('metro', '🚇 Take the metro', 'Packed, but it moved.', {})], (s, y) => cc(s) === 'EG' && y >= 1975),
  C('ruDacha', [25, 85], 'The Dacha', 'Spring: the dacha needs digging, planting and its roof patched.', [O('dig', '🥔 Spend every weekend there', 'Potatoes, cucumbers and jam all winter.', { fitness: 3, happiness: 3 }), O('rest', '🛋️ Stay in town', 'Your mother brought you jars of her jam anyway.', {})], (s, y) => ['RU', 'UA', 'BY'].includes(cc(s)) && y >= 1950),
  C('ruQueue', [18, 80], 'The Queue', 'A queue has formed outside the shop. Nobody knows what for — but if there\'s a queue, there\'s something.', [O('join', '🧍 Join it', 'Two hours later: toilet paper. You bought six rolls.', { stress: 2, happiness: 1 }), O('skip', '🚶 Walk on', 'You found out later it was oranges.', {})], (s, y) => ['RU', 'UA', 'BY', 'PL', 'RO', 'BG'].includes(cc(s)) && y >= 1960 && y < 1992),
  C('mxQuince', [14, 15], 'The Quinceañera', 'Your fifteenth birthday: the dress, the waltz, the court of honour and half the neighbourhood.', [O('big', '👗 The full celebration', 'The waltz with your father made the aunts cry.', { happiness: 6 }), O('small', '🎂 A small family party', 'Quieter, and the money went to your studies.', { happiness: 3, smarts: 1 })], (s) => cc(s) === 'MX' && s.character.gender === 'female'),
  C('mxMuertos', [8, 85], 'Día de Muertos', 'The ofrenda is going up: marigolds, candles, sugar skulls and photographs of those who have gone.', [O('build', '🕯️ Help build the ofrenda', 'You placed your grandmother\'s photo yourself.', { happiness: 4 }), O('cemetery', '🌼 Keep vigil at the cemetery', 'A night of candles, music and stories.', { happiness: 3 })], (s) => cc(s) === 'MX'),
  C('brCarnaval', [16, 70], 'Carnaval', 'Your neighbourhood samba school is rehearsing for Carnaval.', [O('parade', '🥁 Parade with them', 'Four days you won\'t forget, and feet that will.', { happiness: 6, fitness: 2 }), O('watch', '🎉 Watch from the street', 'You danced on the pavement until dawn.', { happiness: 4 })], (s, y) => cc(s) === 'BR' && y >= 1930),
];

/* ---- Third choices and local wording for the cards seen most (a survey of simulated lives) ---- */
const EXTRA = {
  measles: [O('doctor', '🩺 Send for the doctor', 'The doctor came, looked grave and said to keep you dark and cool. You recovered.', { health: -5, stress: 1 })],
  lost: [O('stall', '🧑‍🍳 Go to the nearest stallholder', 'The stallholder sat you on a crate and shouted for your parent until they came running.', { stress: 1, smarts: 1 })],
  window: [O('pay', '🪙 Leave your pocket money on their step', 'You never owned up, but you paid. It felt almost right.', { stress: 1 })],
  pet: [O('wait', '⏳ Wait until you\'re older', 'You were promised "when you\'re older". It came true, eventually.', {})],
  comingOfAge: [O('wait', '⏳ Ask to wait a year', 'You were given another year of lessons, and took them seriously.', { smarts: 1 })],
  party: [O('early', '🕙 Go, but leave early', 'You left before it got out of hand, and heard the rest on Monday.', { happiness: 2 })],
  pilgrimage: [O('send', '🙏 Send an offering with someone who is going', 'A neighbour carried your offering and your prayers. It wasn\'t the same, but it was something.', { happiness: 2 })],
  doubt: [O('read', '📖 Read and think it through alone', 'You read everything you could find, and came out believing something, if not quite the same thing.', { smarts: 2, stress: 1 })],
  congregation: [O('quiet', '🤐 Keep your head down', 'You kept to your seat and out of it.', {})],
  credit: [O('paper', '🗂️ Make sure your name is on everything from now on', 'From then on, every report went out with your name at the top.', { smarts: 1, stress: 1 })],
  overtime: [O('half', '⏱️ Offer the Saturday morning only', 'You did the morning and were home for lunch. Nobody complained much.', { stress: 2, happiness: 1 })],
  festival: [O('quiet', '🕯️ Keep it quietly at home this year', 'A smaller festival than most years, and a restful one.', { happiness: 2, stress: -2 })],
};
for (const [id, extra] of Object.entries(EXTRA)) CARDS.find((c) => c.id === id)?.options.push(...extra);

const faithOf = (s) => {
  const c = cc(s);
  if (MUSLIM.includes(c)) return 'muslim';
  if (['IN', 'NP'].includes(c)) return 'hindu';
  if (['RU', 'UA', 'BY', 'GR', 'RS', 'BG', 'RO', 'GE'].includes(c)) return 'orthodox';
  if (CATHOLIC.includes(c)) return 'catholic';
  if (c === 'IL') return 'jewish';
  if (['JP', 'CN', 'KR', 'VN', 'TH', 'TW', 'LK', 'MM', 'KH'].includes(c)) return 'eastern';
  return 'protestant';
};
/** The great festival of the year, by country. */
function festivalOf(s, y) {
  const c = cc(s);
  if (c === 'CN' || c === 'TW' || c === 'HK' || c === 'SG') return { name: 'Spring Festival', travel: c === 'CN' && y >= 1980 ? 'The Spring Festival rush: thirty hours standing on the train, and your mother\'s dumplings at the end of it.' : null };
  if (c === 'VN') return { name: 'Tết' };
  if (c === 'KR') return { name: 'Chuseok' };
  if (c === 'JP') return { name: 'Obon', travel: y >= 1960 ? 'The Obon rush on the Shinkansen and the roads, and the family graves to tend at the end of it.' : null };
  if (c === 'IL') return { name: 'Passover' };
  if (c === 'NG') return { name: 'Christmas or Sallah, as your family keeps it' };
  if (c === 'US' && y >= 1863) return { name: 'Thanksgiving' };
  const f = faithOf(s);
  if (f === 'muslim') return { name: 'Eid' };
  if (f === 'hindu') return { name: 'Diwali' };
  if (f === 'orthodox') return { name: 'Easter' };
  if (f === 'eastern') return { name: 'New Year' };
  return { name: 'Christmas' };
}
const FLAVOUR = {
  festival: (s, y) => {
    const f = festivalOf(s, y);
    return { text: `${f.name} is coming, the great festival of the year, and the family is gathering.`, options: { travel: f.travel ?? (y < 1880 ? 'Days on the road, and your mother\'s cooking at the end of them.' : null) } };
  },
  pilgrimage: (s, y) => {
    const f = faithOf(s);
    const where = f === 'muslim' ? 'the Hajj to Mecca' : f === 'hindu' ? 'the journey to bathe at Varanasi' : f === 'catholic' ? (y >= 1860 ? 'the pilgrimage to Lourdes' : 'the pilgrimage to Rome') : f === 'orthodox' ? 'the pilgrimage to the Lavra monastery in Kyiv' : cc(s) === 'JP' ? 'the eighty-eight temples of Shikoku' : f === 'eastern' ? 'the pilgrimage to the great temple' : 'a pilgrimage to the holy places';
    return { text: `You have saved for the journey of a lifetime: ${where}.` };
  },
  doubt: (s) => {
    const f = faithOf(s);
    const who = f === 'muslim' ? 'the imam' : f === 'catholic' || f === 'orthodox' ? 'the priest' : f === 'hindu' ? 'the family\'s pandit' : f === 'eastern' ? 'a monk at the temple' : f === 'jewish' ? 'the rabbi' : 'your minister';
    return { labels: { talk: `🗣️ Talk to ${who}` } };
  },
  comingOfAge: (s, y) => {
    const f = faithOf(s);
    if (f === 'jewish' || (cc(s) === 'US' && y >= 1922 && s.character.faith === 'jewish')) return { title: 'Bar or Bat Mitzvah', text: 'You\'re to read from the Torah in front of the whole congregation, and there are months of lessons first.' };
    if (f === 'catholic' || f === 'protestant' || f === 'orthodox') return { title: 'Confirmation', text: f === 'orthodox' ? 'The priest wants to see you at confession and the long services before your first adult Easter.' : 'Confirmation is coming: classes with the priest first, then the bishop\'s hand on your head.' };
    return null;
  },
};
/** A card as it reads here and now. */
function cardFor(state, card) {
  const f = FLAVOUR[card.id]?.(state, yearNow(state));
  if (!f) return { title: card.title, text: card.text, options: card.options.map(({ id, label }) => ({ id, label })) };
  return { title: f.title ?? card.title, text: f.text ?? card.text, options: card.options.map(({ id, label }) => ({ id, label: f.labels?.[id] ?? label })) };
}
/** An option's outcome text as it reads here and now. */
const outcomeFor = (state, card, o) => FLAVOUR[card.id]?.(state, yearNow(state))?.options?.[o.id] ?? o.text;
const BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

/** How often a card comes, by age: the quiet years get more. */
const rateAt = (age) => (age <= 5 ? 0.45 : age <= 12 ? 0.5 : age <= 17 ? 0.35 : age >= 71 ? 0.4 : 0.22);

export function eligibleCards(state) {
  const age = state.character.age;
  const y = yearNow(state);
  const seen = state.stages?.seen ?? {};
  return CARDS.filter((c) => age >= c.ages[0] && age <= c.ages[1] && seen[c.id] == null && (!c.when || c.when(state, y)));
}

export const LifeStagesModule = {
  id: 'stages',
  order: 40.5,
  onAgeUp(ctx) {
    const { state } = ctx;
    // Consequences coming home.
    const due = (state.stages?.later ?? []).filter((l) => state.character.age >= l.due);
    if (due.length) {
      state.stages.later = state.stages.later.filter((l) => state.character.age < l.due);
      for (const l of due) { for (const [k, v] of Object.entries(l.fx ?? {})) ctx.stat(k, v); ctx.log(l.text, '🔁', (l.fx?.happiness ?? 0) < 0 || (l.fx?.health ?? 0) < 0 ? 'warn' : 'good'); }
    }
    if (!state.character.alive || state.legal?.incarceration || state.prompts.length >= 3) return;
    const rng = sideRng(state);
    if (!rng.chance(rateAt(state.character.age))) return;
    const list = eligibleCards(state);
    if (!list.length) return;
    const card = rng.pick(list);
    state.stages ??= { seen: {} };
    state.stages.seen[card.id] = state.character.age;
    ctx.prompt({ type: 'stages.card', icon: '📖', ...cardFor(state, card), data: { id: card.id } });
  },
  actions: {},
  resolvers: {
    card(ctx, data, optionId) {
      const card = BY_ID[data.id];
      const o = card?.options.find((x) => x.id === optionId) ?? card?.options[0];
      if (!o) return undefined;
      for (const [k, v] of Object.entries(o.fx)) ctx.stat(k, v);
      // Some choices come back years later.
      if (o.later && sideRng(ctx.state, 9).chance(o.later.chance)) {
        ctx.state.stages ??= { seen: {} };
        ctx.state.stages.later = [...(ctx.state.stages.later ?? []), { due: ctx.state.character.age + o.later.years, text: o.later.text, fx: o.later.fx }];
      }
      return ctx.log(outcomeFor(ctx.state, card, o), '📖', (o.fx.happiness ?? 0) < 0 || (o.fx.health ?? 0) < -3 ? 'warn' : 'info');
    },
  },
};
