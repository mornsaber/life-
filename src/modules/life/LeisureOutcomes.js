/**
 * How a night out or a day away went (life/LeisureOfTheDay.js): a good, an ordinary and a poor
 * evening for each pastime, in the words of its decade. The pastime's own line of its day is the
 * first ordinary wording (vars.base). The tier comes from a hash of the life and the year, not a
 * random draw, and core/Variants.js keeps the same wording from coming twice running.
 *
 *   The pictures   nickelodeon and silent features with a pianist (to 1927), the talkies and the
 *                  picture palace (1927–50), the queues of the war years, CinemaScope (1953), the
 *                  fleapit and the double bill (1960s–70s), the blockbuster (1975), the multiplex
 *                  (Britain from 1985, America earlier), 3-D again (2009) and the reclining seat.
 *   The theatre    melodrama in the gods, the actor-managers, the West End and Broadway, the
 *                  kitchen-sink play (1956), the long-running musical (1980s on).
 *   The concert    the symphony and the promenade concert (the Proms, 1895), the big band, rock,
 *                  the stadium show (1965 on), the festival field.
 */
const cc = (s) => s.character?.countryId ?? 'US';
const age = (s) => s.character?.age ?? 30;
const E = (from, until, lines, extra = {}) => lines.map((t) => ({ t, from, until, ...extra }));
const base = (v) => v.base;
const BRIT = ['GB', 'IE', 'AU', 'NZ'];

export const LEISURE_OUTCOMES = {
  coffeeHouse: {
    good: ['A long evening of argument at the coffee house, and you won it.', 'You read every newspaper in the house and heard the news from the ports before anyone.', 'A stranger at your table turned out to know everyone worth knowing.', 'Coffee, a pipe, and a pamphlet that set the whole room talking.'],
    neutral: [base, 'A dish of coffee and the London papers, read slowly.', 'An evening at the coffee house, listening more than talking.', 'The same faces, the same arguments, and a good fire.'],
    bad: ['The coffee was burnt and the talk was all of the corn laws.', 'A bore cornered you by the fire for the whole evening.', 'Somebody took the newspaper you were waiting for and never gave it back.', 'Smoke so thick you went home with your eyes watering.'],
  },
  theatre: {
    good: ['The house rose at the end, and you were on your feet with them.', 'A play you talked about for weeks afterwards.', 'The best seats you could afford, and worth every penny.', 'A performance people will say they saw.',
      ...E(null, 1900, ['A famous tragedian as Hamlet, and the gallery silent for once.', 'A Christmas pantomime with a transformation scene that took your breath away.']),
      ...E(1900, 1956, ['A first night in the West End: evening dress in the stalls and the critics scribbling.'], { in: BRIT }),
      ...E(1900, 9999, ['A Broadway opening, and the whole audience humming the tunes on the way out.'], { in: ['US'] }),
      ...E(1956, 1980, ['An angry new play that half the audience walked out of; you stayed and loved it.']),
      ...E(1980, 9999, ['A long-running musical, a chandelier and a lump in your throat.']),
      ...E(null, 9999, ['A kabuki programme from noon to night: bento in the interval and shouts of "Matsumoto-ya!" from the gods.'], { in: ['JP'] })],
    neutral: [base, 'A decent play, decently done.', 'A play you enjoyed and had mostly forgotten by Sunday.', 'An evening at the theatre with an interval drink.',
      ...E(null, 1900, ['Melodrama from the pit: a villain, a heroine, and a fight with real swords.'])],
    bad: ['A dull play and a long second act.', 'A pillar between you and half the stage.', 'The lead was off ill and the understudy forgot his lines.', 'The people behind you talked through the whole thing.',
      ...E(null, 1900, ['Up in the gods it was hot as an oven, and you could barely hear a word.'])],
  },
  musicHall: {
    good: ['A comic who had you crying with laughter.', 'You learned the chorus of the new song and sang it all week.', 'A bill with not a dud turn on it.', 'The star turn came on last and brought the house down.'],
    neutral: [base, 'An evening at the halls, a glass in your hand.', 'A few good turns and a few you talked through.', 'The usual songs, the usual jokes, a good night.'],
    bad: ['A comic who died on his feet, and a dog act that ran off.', 'The gallery threw things at a singer, and some of it landed on you.', 'Too much smoke, too much ale, and a headache in the morning.', 'A thin bill: you had seen every turn before.'],
  },
  pictures: {
    good: ['A picture that stayed with you for weeks.', 'The whole house laughed and you laughed with it.', 'You came out blinking into the street, still half in the film.', 'Two hours somewhere else entirely.',
      ...E(1910, 1927, ['A Chaplin two-reeler, and the hall roaring.', 'A great silent epic, the orchestra going full tilt for the chariot race.']),
      ...E(1927, 1950, ['The talkies in a picture palace with a Wurlitzer organ rising out of the floor.', 'A swashbuckler in Technicolor, and you walked home swinging an imaginary sword.']),
      ...E(1953, 1975, ['A CinemaScope epic on a screen as wide as the street.']),
      ...E(1975, 9999, ['The summer blockbuster, opening night, and a queue round the block for it.']),
      ...E(1985, 9999, ['The biggest screen at the multiplex, and a sound system that shook the seats.']),
      ...E(2009, 9999, ['A 3-D film in a reclining seat, and for once it was worth the glasses.']),
      ...E(1950, 9999, ['A Hindi film of three hours, songs and all; the hall whistled at every entrance.'], { in: ['IN'] })],
    neutral: [base, 'A film, a bag of sweets and the walk home.', 'A decent picture; you\'d forgotten the plot by the weekend.', 'A film you went to because it was what was on.',
      ...E(1927, 1960, ['The newsreel, a cartoon and the big picture.']),
      ...E(1960, 1985, ['A double bill at the local fleapit.']),
      ...E(1985, 9999, ['A film at the multiplex and too much popcorn.'])],
    bad: ['A dud picture and a sticky floor.', 'A tall hat in front of you the whole film.', 'You fell asleep in the second half.', 'The projector broke down twice, and the audience stamped their feet.',
      ...E(1910, 1960, ['So much smoke in the hall you could barely see the screen.']),
      ...E(1985, 9999, ['Twenty minutes of adverts, a dull film and a ticket price you resented.'])],
  },
  danceHall: {
    good: ['You danced every dance and walked home on air.', 'Someone asked you for the last waltz.', 'A band that could really swing, and a floor packed to the walls.', 'You learned the new step and danced it all night.',
      ...E(1940, 1946, ['A dance packed with servicemen on leave, and the band playing until they were told to stop.'])],
    neutral: [base, 'A few dances and a lemonade on the balcony.', 'A Saturday at the Palais: the band, the crush, the bus home.', 'You danced a little and watched a lot.'],
    bad: ['You stood by the wall all night and nobody asked.', 'A partner who trod on your feet for the whole quickstep.', 'A fight broke out by the bar and the dance was stopped.', 'New shoes, and blisters by the interval.'],
  },
  speakeasy: {
    good: ['A cornet player who could make the room go quiet, and gin that tasted almost like gin.', 'You danced the Charleston till the small hours, and nobody raided anything.', 'You knew the password, you knew the band, and you knew half the room.', 'A night people talk about: a famous singer dropped in and sang three numbers.'],
    neutral: [base, 'A couple of drinks in teacups behind a barber\'s shop.', 'Smoke, a small band and a lookout at the door.', 'Bathtub gin, mixed with enough ginger ale to hide the taste.'],
    bad: ['Gin that tasted of the bathtub it was made in, and a head like a drum the next day.', 'A cover charge, watered drinks and a band that couldn\'t keep time.', 'A man at the bar picked a fight, and you left early.', 'The door was shut that night: someone said the Prohibition agents were watching it.'],
  },
  driveIn: {
    good: ['A double feature under the stars, and nobody watched much of the second one.', 'A monster picture, a bag of popcorn and the whole family in the front seat.', 'Warm night, good picture, and the speaker worked for once.', 'You honked with everyone else when the hero turned up.'],
    neutral: [base, 'A picture through the windscreen and hot dogs from the snack bar.', 'The second feature was better than the first.', 'A drive-in on a Saturday, the kids asleep in the back by the end.'],
    bad: ['Rain all night, and the wipers going through the whole picture.', 'The speaker crackled so badly you guessed the dialogue.', 'Mosquitoes, a dull film and a flat battery afterwards.', 'You drove off with the speaker still on the window.'],
  },
  television: {
    good: ['A night in with something good on, and nobody fighting over the channel.', 'A programme that the whole country talked about the next day.', 'Your feet up, a cup of tea, and the best thing on all year.', 'A night of laughter in front of the set.',
      ...E(1950, 1970, ['The neighbours crowded in to watch on your set: a great night.'])],
    neutral: [base, 'An evening in front of the box.', 'The news, a quiz and an early night.', 'A night in, flicking through what was on.',
      ...E(2005, 9999, ['A few episodes of a box set, and one more than you meant.'])],
    bad: ['Nothing worth watching on any channel.', 'An evening of repeats, and a row over the channel.', 'You meant to watch one thing and lost the whole evening.', 'You fell asleep in the chair before the end.',
      ...E(1950, 1990, ['The picture kept rolling and the aerial needed fixing.'])],
  },
  bingo: {
    good: ['A full house on the last game, and a few pounds in your purse.', 'You won a line, then a house, and the whole table cheered.', 'A lucky night: two wins and a free drink.', 'The jackpot game, and you were one number off before you were on.'],
    neutral: [base, 'Bingo with the girls from up the road, and the bus home.', 'A few cards, no wins, a good gossip.', 'Eyes down for a quiet night at the bingo.'],
    bad: ['Waiting on one number all night, and someone else shouted.', 'Not a single line, and the tea was stewed.', 'You dabbed the wrong number and lost the line.', 'A smoky hall, a loud caller and nothing to show for it.'],
  },
  disco: {
    good: ['The DJ played your song and you owned the floor.', 'You danced till the lights came up and walked home in the dawn.', 'A night under the glitterball you will remember all your life.', 'Your outfit was the best in the room, and people said so.'],
    neutral: [base, 'A few hours on a crowded dancefloor.', 'Loud music, warm drinks and a long queue for the cloakroom.', 'A night at the disco, and a taxi home.'],
    bad: ['A bouncer turned you away for your shoes.', 'Two hours queuing, one on the dancefloor.', 'A spilled drink down your new shirt in the first ten minutes.', 'The music was too loud to talk and too dull to dance.'],
  },
  arcade: {
    good: ['Your initials at the top of the high-score table, three times.', 'One coin lasted an hour, and a crowd gathered to watch.', 'You finally beat the last level.', 'A win on the claw machine and a high score on the racer.'],
    neutral: [base, 'A pocketful of coins and an hour at the machines.', 'A few games and a can of pop.', 'You watched the good players more than you played.'],
    bad: ['The machine ate your coins.', 'Out on the first level, again and again.', 'An older boy took over your game.', 'All your money gone in twenty minutes.'],
  },
  bowling: {
    good: ['A strike in the tenth frame and your best score ever.', 'Three strikes in a row, and the lane next door applauded.', 'You won the family game for the first time.', 'A league night, and your team took the trophy.'],
    neutral: [base, 'A couple of games and a milkshake.', 'Bowling with friends: some strikes, more gutter balls.', 'An evening at the lanes in borrowed shoes.'],
    bad: ['Gutter balls all night.', 'You dropped a ball on your toe.', 'A long wait for a lane, and a short game when you got one.', 'Shoes that pinched, and a score you kept quiet about.'],
  },
  karaoke: {
    good: ['You nailed the high note and the room went wild.', 'A duet that brought the house down.', 'Your song scored ninety-eight on the machine.', 'A night of singing until your voice gave out, and not one regret.'],
    neutral: [base, 'A few songs, a few drinks, a good night.', 'You sang one, cheered for the rest.', 'A long night of other people\'s ballads.'],
    bad: ['You forgot the words in the second verse.', 'Your boss sang for an hour and you had to clap.', 'Your song came up just as everyone went to the bar.', 'A song far too high for you, and a recording someone kept.'],
  },
  internetCafe: {
    good: ['An hour online and a long email from home.', 'You won every round with your friends and ate cup noodles at the keyboard.', 'A whole new world to look at, for the price of an hour.', 'You found the answer you\'d been looking for all week.'],
    neutral: [base, 'An hour at a sticky keyboard, checking your email.', 'A slow connection and a few pages printed.', 'An hour online, and the clock ticking.'],
    bad: ['The connection dropped and you lost the email you were writing.', 'A computer that froze twice, and they charged you for the whole hour.', 'All the machines were taken by teenagers playing games.', 'A virus on the machine, and a long hour of nothing.'],
  },
  terraces: {
    good: ['A last-minute winner, and ten thousand people hugging strangers.', 'A thumping win, and you sang all the way home.', 'You saw a goal people will talk about for years.', 'Your team won the derby and you could not speak the next day.'],
    neutral: [base, 'A dull draw, a pie and a long walk home.', 'A match, a scarf and the usual moaning about the manager.', 'A game you went to because you always go.',
      ...E(1880, 1990, ['A Saturday on the terraces, rain dripping off your cap.'])],
    bad: ['A miserable defeat in the rain.', 'Three-nil down at half-time and it got worse.', 'You couldn\'t see a thing over the crowd.', 'A long trip for a goalless draw.',
      ...E(1880, 1990, ['A crush on the terraces so tight your feet left the ground.'])],
  },
  seaside: {
    good: ['Sun all day, a swim, and an ice cream on the pier.', 'A perfect day by the sea, and you slept the whole way home.', 'You walked the length of the beach and back, and found a perfect shell.', 'Sandcastles, a donkey ride and nobody got lost.'],
    neutral: [base, 'A day by the sea: a breeze, a paddle, and sand in everything.', 'A walk on the front and fish and chips.', 'A day at the seaside, mostly spent finding somewhere to sit.'],
    bad: ['It rained, and you sat in a shelter on the front.', 'Sunburn, and a seagull took your lunch.', 'The crowds were so thick you barely saw the sea.', 'A long journey there, a cold wind, and a long journey back.'],
  },
  holidayCamp: {
    good: ['You won the knobbly-knees contest and the Redcoats made a fuss of you.', 'A week of sunshine, the pool, and dances every night.', 'The children ran wild all week and so did you.', 'A talent-show prize and a photo on the board.'],
    neutral: [base, 'A week in a chalet, the tannoy waking you at seven.', 'Bingo, the pool, a sing-song: the usual week at the camp.', 'A holiday camp week: good food, damp sheets.'],
    bad: ['It rained for the whole week and the chalet leaked.', 'The tannoy at seven, the tannoy at eight, the tannoy at nine.', 'A queue for everything, even the sea.', 'The children caught something in the pool.'],
  },
  package: {
    good: ['A fortnight of sun, and you came home the colour of a conker.', 'A lovely hotel, a pool and a paperback a day.', 'You learned to say thank you in a new language and used it all week.', 'A week of sunshine, good food and not one thing to do.'],
    neutral: [base, 'A week in the sun, a pool, and a sunburn on the second day.', 'A package week: the hotel was fine and the beach busy.', 'Sun, sea and the food was as foreign as you dared.'],
    bad: ['The hotel was half-built and the pool was empty.', 'A stomach bug for three days of seven.', 'A twelve-hour delay on the way home.', 'Sunburn on the first day and a week in the shade.'],
  },
  grandTour: {
    good: ['Your tutor despaired of you, but Rome changed you for ever.', 'A Venetian carnival, a Florentine gallery, and Latin that finally made sense.', 'You came home with crates of prints, a passable Italian and a taste for opera.', 'Introduced at a Paris salon and remembered there.'],
    neutral: [base, 'A year abroad with a tutor: ruins, galleries and too many dinners.', 'The Alps by mule and Italy by carriage.', 'Paris, Rome, Naples: you saw what one is meant to see.'],
    bad: ['A fever in Rome laid you up for a month.', 'You lost heavily at cards in Paris.', 'The tutor and you quarrelled from Calais to Naples.', 'Bandits in the Apennines took your purse, though not your life.'],
  },
  spa: {
    good: ['A month of the cure, and your joints thanked you.', 'The waters, the promenade and a very useful acquaintance.', 'You came home rested and talked about the waters for a year.', 'Every glass foul and every morning brighter.'],
    neutral: [base, 'A glass of the waters, a turn on the promenade, a concert in the evening.', 'A fortnight\'s cure, a little better for it.', 'The pump room, the bathhouse, the gossip.'],
    bad: ['The water was foul and the company worse.', 'It rained the whole season and you had a cold throughout.', 'A doctor at the spa who charged for every glass.', 'You came for your liver and went home with your purse lighter and liver no better.'],
  },
  hillStation: {
    good: ['Cool air at last, and a dance at the club every week.', 'Amateur theatricals, and you were the star of them.', 'The view of the snows at dawn, and a summer of picnics.', 'You came down from the hills with your health restored.'],
    neutral: [base, 'The hills for the hot weather: tennis, calls and cool nights.', 'A cottage in the hills, the monsoon mist on the windows.', 'The long journey up by toy train, and the same faces as last year.'],
    bad: ['The monsoon set in early and you were shut up indoors for weeks.', 'Endless calls and gossip, and you longed for the plains.', 'A fever in the hills that took a month to shake.', 'A landslide closed the road up for a week.'],
  },
  cruise: {
    good: ['A cabin with a view, a captain\'s dinner and calm seas the whole way.', 'A port every morning, and you loved every one of them.', 'You danced on deck under the stars.', 'The best rest you\'d had in years.',
      ...E(1900, 1940, ['First class on a great liner: dressing for dinner, and a band every night.'])],
    neutral: [base, 'A cruise: a lot of food, a lot of sea.', 'The ports were busy and the ship comfortable.', 'A week of buffets and deckchairs.'],
    bad: ['Seasick for the first four days.', 'A storm kept you in your cabin for half the trip.', 'A bug went round the ship and you caught it.', 'Every port crammed, every excursion a queue.'],
  },
  ski: {
    good: ['Fresh snow every morning and your best runs ever.', 'You got down the black run without falling once.', 'A week of blue skies and powder, and a glow on your cheeks.', 'You finally learned to turn properly.'],
    neutral: [base, 'A week on the slopes: some good runs, some falls.', 'Cold, bright days and tired legs.', 'A week of skiing and a lot of hot chocolate.'],
    bad: ['Fog for three days, and ice the rest.', 'You spent more time on your backside than your skis.', 'The snow was thin and the runs were rock and ice.', 'A cold that kept you in the hut for two days.'],
  },
  concert: {
    good: ['A performance that made the hair on your arms stand up.', 'The best seats, and the best concert of your life.', 'They played your favourite last, and the crowd sang every word.', 'An evening of music you will never forget.',
      ...E(null, 1900, ['A new symphony, and the hall on its feet at the end.']),
      ...E(1895, 9999, ['A night at the Proms: standing in the arena and singing with everyone at the end.'], { in: ['GB'] }),
      ...E(1935, 1960, ['A big band that swung so hard the floor shook.']),
      ...E(1965, 9999, ['A stadium show, a sea of lighters and an encore you will never forget.'])],
    neutral: [base, 'A concert: good music, hard seats.', 'An evening of music, and a long queue for the cloakroom.', 'A good concert; you\'d heard them better on record.'],
    bad: ['The sound was terrible from where you sat.', 'The star was late, then short, then gone.', 'A tall man in front of you all night.', 'An hour in the crush getting out afterwards.'],
  },
  records: {
    good: ['A rare record you had wanted for years, at the back of the rack.', 'The new album, the day it came out, and you played it until it wore out.', 'The man behind the counter played you something that changed your taste.', 'You came out with three records and no regrets.'],
    neutral: [base, 'An hour flicking through the racks.', 'A single, and a chat about the charts.', 'You browsed for an hour and bought one thing.'],
    bad: ['Sold out of the one you wanted.', 'You got it home and it skipped.', 'Too dear, so you came home with nothing.', 'You bought it on impulse and hated it by the weekend.'],
  },
  roadTrip: {
    good: ['Open road, big skies and a diner with the best pie you ever ate.', 'A road trip with the windows down and the whole country to see.', 'You saw the canyon at sunset and nobody said a word.', 'Two weeks on the road and not one argument.'],
    neutral: [base, 'A road trip: a lot of driving, a few sights.', 'Motels, diners and a map that was out of date.', 'A long drive there and a long drive back.'],
    bad: ['A breakdown in the middle of nowhere, and three days waiting for a part.', 'A flat tyre and a long walk to the next town.', 'Rain for a thousand miles.', 'The children asked "are we there yet" across three states.'],
  },
};

/** The tier of a night out: from the life, the pastime and the year, not the random stream. */
export function leisureTier(state, id, year) {
  let h = 2166136261; const s = `${id}|${year}|${state.character?.birthYear ?? 0}|${age(state)}|${cc(state)}`;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  const r = (h >>> 0) % 100;
  return r < 35 ? 'good' : r < 80 ? 'neutral' : 'bad';
}
