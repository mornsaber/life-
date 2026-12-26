/**
 * Youth subcultures of their day: the tribe you join at fifteen and wear for a few years: the
 * clothes, the music, the places, what your parents say, the attention of the police, and how it
 * looks from fifty.
 *
 *   Flappers       1920–30, young women in America, Britain, the Dominions, France, Germany.
 *   Swing kids     the Swingjugend, Germany 1937–44 (Hamburg first): banned swing, long hair and
 *                  English clothes; Himmler ordered the leaders into camps in January 1942, and boys
 *                  went to the Moringen youth camp.
 *   Zoot suiters   America 1940–46; the War Production Board's 1942 cloth rules made the suit an
 *                  outlaw garment, and in June 1943 servicemen hunted zoot suiters through Los Angeles.
 *   Stilyagi       the Soviet "style-hunters" 1949–62 (Krokodil coined the word in 1949): Gorky Street's
 *                  "Broadway", jazz on X-ray film, Komsomol patrols with scissors; the Moscow Youth
 *                  Festival of 1957. Poland's bikiniarze, Hungary's jampecek, the Czech páskové.
 *   Teddy boys     Britain 1953–62: the Edwardian drape, drainpipes and brothel creepers; Rock Around
 *                  the Clock (1956) and the slashed cinema seats.
 *   Beatniks       America 1955–65: North Beach and the Village, the Howl trial (1957).
 *   Mods, rockers  Britain 1959–68: scooters against motorbikes, and the bank holidays of 1964 at
 *                  Clacton, Margate and Brighton.
 *   Hippies        1965–75: the Haight and the Summer of Love (1967), Woodstock (1969), the Isle of
 *                  Wight (1970). LSD was outlawed in California in October 1966, federally in 1968.
 *   Skinheads      Britain from 1968 (ska, reggae, Dr. Martens), elsewhere from 1980.
 *   Punks          Britain and America from 1976; the Jubilee boat (1977); in East Germany the Stasi.
 *   Goths          Britain from 1980 (the Batcave, 1982); Leipzig's Wave-Gotik-Treffen from 1992.
 *   Hip hop        the Bronx from 1973 (1520 Sedgwick Avenue, August 1973); the world from the 1980s.
 *   Rave           Britain from 1988 (acid house, the Second Summer of Love); Castlemorton (1992) and
 *                  the Criminal Justice and Public Order Act 1994. Berlin's techno after 1990.
 *   Grunge         Seattle 1989–97; Kurt Cobain's death in April 1994.
 *   Emo            2002–12; in Mexico the attacks on emos in Querétaro (March 2008).
 *   K-pop fandom   Korea from 1996 (fan clubs with their own colours), Asia from 2000, the world from 2012.
 *
 * state.scene = { id, since, year, ties, nights, busted, history: [{ id, from, to }], recalled }
 */
import { Random } from '../../core/Random.js';
import { addRecord } from '../../core/State.js';
import { yearNow, cityStateOfDay } from '../world/Eras.js';
import { prohibitionHere } from '../legal/LawOfTheDay.js';
import { parentsOf, clampRel } from '../people/People.js';

const cc = (state) => state.character.countryId ?? 'US';
const SOVIET = ['RU', 'UA', 'BY', 'GE', 'AM', 'EE', 'LV', 'LT'];
const ANGLO = ['GB', 'IE', 'US', 'CA', 'AU', 'NZ'];
const WEST_EU = ['DE', 'NL', 'BE', 'FR', 'DK', 'SE', 'NO', 'FI', 'IT', 'ES', 'AT', 'CH'];
const eastGermany = (state) => cityStateOfDay(state, state.character.regionId)?.kind === 'eastbloc' && cc(state) === 'DE';
const from = (table) => (state) => { const y = yearNow(state); const c = cc(state); if (c === 'KP') return false; return Object.entries(table).some(([yr, list]) => y >= Number(yr) && (list === '*' || list.includes(c))); };

/**
 * id: { label, icon, from, until, where, women?, minAge?, kit (today's $), night (today's $),
 *       look, sound, haunt, parents, police: [p, text, record?], fades, later, moments? }
 * Text functions take (state, year).
 */
export const SCENES = {
  flapper: {
    label: 'Bob your hair: a flapper', icon: '💃', from: 1920, until: 1931, women: true, where: (s) => [...ANGLO, 'FR', 'DE'].includes(cc(s)), kit: 400, night: 60,
    look: 'bobbed hair, a knee-length drop-waist dress, rolled stockings and rouge',
    sound: 'hot jazz and the Charleston',
    haunt: (s) => (prohibitionHere(s) ? 'a speakeasy with a password at the door' : cc(s) === 'DE' ? 'a Berlin dance cabaret' : cc(s) === 'FR' ? 'a Montparnasse dance club' : 'the Palais de Danse'),
    parents: 'Your mother says no decent girl bobs her hair, and your father will not look at your knees.',
    police: [0.06, (s) => (prohibitionHere(s) ? 'The speakeasy was raided. You gave a false name to the sergeant and walked home in your dancing shoes.' : 'A policeman warned you about smoking in the street.')],
    fades: 'The hems came down after the Crash, and you married. Your daughter thinks the photographs are a costume party.',
    later: 'Somebody on the television called the twenties "roaring". You remember them mostly as very loud and very short.',
  },
  swingKids: {
    label: 'Join the Swingjugend', icon: '🎷', from: 1937, until: 1945, where: (s) => cc(s) === 'DE', kit: 300, night: 30,
    look: 'hair worn long over the collar, a checked English jacket, a rolled umbrella in all weathers',
    sound: 'banned American swing on smuggled records, and the BBC',
    haunt: 'a Hamburg café where the band plays Benny Goodman until someone watches the door',
    parents: 'Your father says the Hitler Youth will make a man of you, and you are making the family conspicuous.',
    police: [0.16, 'The Gestapo raided the dance and took names. Your head was shaved at the station, and the school was told.'],
    fades: 'The war took the scene: the boys were called up, the clubs closed, some friends never came back from the camps.',
    later: 'A film was made about people like you. You thought it got the clothes right.',
    moments: [{ year: 1942, title: 'Himmler\'s order', text: 'Word is that Himmler has ordered the swing leaders sent to the camps. The dance is on Saturday as usual.', go: 'You went. You danced. The Gestapo were across the street taking photographs.', risk: [0.3, 'Two days later the Gestapo came for you at home. Weeks in a cell, and a warning that next time it would be Moringen.', { stress: 15, health: -5 }], stay: 'You stayed home and put the records under the floorboards.' }],
  },
  zoot: {
    label: 'Wear the zoot suit', icon: '🎩', from: 1940, until: 1947, where: (s) => cc(s) === 'US', kit: 1200, night: 40,
    // The suit took yards of cloth the War Production Board rationed from March 1942.
    look: 'a long drape coat with wide shoulders, high-waisted pegged trousers, a watch chain to the knee and a wide hat',
    sound: 'swing and jump blues; the Lindy Hop in the ballroom',
    haunt: 'the Avalon Ballroom, or the Savoy if you are in Harlem',
    parents: 'Your mother says the suit makes you look like a gangster, and the neighbours say worse.',
    police: [0.1, 'The police stopped you on the corner because of the suit, searched you and let you go.'],
    fades: 'You came home from the service and wore a plain suit to work like everyone. The zoot hung in the closet for years.',
    later: 'Zoot Suit, the play, came to the theatre. Your grandchildren asked if it was really like that. It was.',
    moments: [{ year: 1943, title: 'The riots in Los Angeles', text: 'In Los Angeles sailors and soldiers are pulling young men out of cinemas and stripping them of their suits; the police are arresting the victims. The city council is talking of banning the suit.', go: 'You kept wearing it. It was yours.', risk: [0.25, 'A gang of servicemen caught you on the street, tore the suit off you and beat you. The police took you in, not them.', { health: -10, stress: 12 }], stay: 'You put the suit away until things cooled down.', goLabel: '🎩 Keep wearing the suit', stayLabel: '👔 Put it away for now' }],
  },
  stilyagi: {
    label: (s) => ({ PL: 'Become a bikiniarz', HU: 'Become a jampec', CZ: 'Become a pásek' })[cc(s)] ?? 'Become a stilyaga', icon: '🕺', from: 1949, until: 1963, where: (s) => [...SOVIET, 'PL', 'HU', 'CZ'].includes(cc(s)), kit: 500, night: 20,
    look: 'narrow trousers, a loud tie, a quiff with brilliantine and thick-soled shoes',
    sound: 'jazz and boogie-woogie, on "bones": records cut on old X-ray film',
    haunt: (s) => (cc(s) === 'PL' ? 'a jazz cellar in Kraków' : cc(s) === 'RU' ? 'the "Broadway": Gorky Street on a Saturday night' : 'the main street on Saturday night, and a flat with a gramophone'),
    parents: 'Your father says you are making a monkey of yourself before the West, and asks what the Komsomol will say.',
    police: [0.14, 'A Komsomol patrol caught you on the street, cut your trousers up the seam and your quiff off, and wrote to your institute.'],
    fades: 'The Thaw made jazz respectable, and the scene dissolved into ordinary life. You kept one bone record in a drawer.',
    later: 'A musical film was made about the stilyagi. Young people now dress the way you got your trousers cut for.',
    moments: [{ year: 1957, where: (s) => SOVIET.includes(cc(s)), title: 'The Youth Festival', text: 'The World Festival of Youth and Students is coming to Moscow: thirty thousand foreigners, jazz bands and jeans.', go: 'You went to Moscow, traded badges, heard real jazz and talked to a girl from Paris. Nothing was quite the same afterwards.', stats: { happiness: 10, smarts: 2 }, stay: 'You stayed home and heard about it for years.', goLabel: '🌍 Get to the festival' }],
  },
  teddy: {
    label: 'Be a Teddy boy (or girl)', icon: '🧥', from: 1953, until: 1963, where: (s) => cc(s) === 'GB', kit: 900, night: 25,
    look: 'an Edwardian drape jacket with a velvet collar, drainpipe trousers, brothel creepers and a DA quiff (a hire-purchase suit, weeks of wages)',
    sound: 'skiffle, then rock \'n\' roll',
    haunt: 'the coffee bar with a jukebox, and the Palais on a Saturday',
    parents: 'Your dad says you look like a spiv, and your mum will not walk down the high street with you.',
    police: [0.1, 'There was a fight outside the dance hall. The police took everyone in a drape coat, you included.', 'Breach of the peace'],
    fades: 'National Service, then marriage, then a mortgage. The drape went to a jumble sale.',
    later: 'There were Teddy boy revival nights in the seventies, and the drape came out of the loft one more time.',
    moments: [{ year: 1956, title: 'Rock Around the Clock', text: 'Rock Around the Clock is showing at the Gaumont, and the papers say the Teds are tearing up the seats.', go: 'You jived in the aisles while the manager shouted. Some lads slashed the seats.', risk: [0.2, 'The police cleared the cinema and you were fined in the magistrates\' court.', { stress: 4 }, 'Insulting behaviour'], stats: { happiness: 8 }, stay: 'You went on a quieter night and actually heard the film.', goLabel: '🎞️ Go on the first night' }],
  },
  beatnik: {
    label: 'Fall in with the Beats', icon: '📜', from: 1955, until: 1966, where: (s) => cc(s) === 'US', kit: 150, night: 15,
    look: 'a black turtleneck, a beret, sunglasses after dark and a goatee if you can grow one',
    sound: 'bebop, bongos, and poetry read aloud over cool jazz',
    haunt: 'a coffeehouse in North Beach or Greenwich Village',
    parents: 'Your parents think the Beats are Communists, or worse, and want to know what you are doing with your education.',
    police: [0.06, 'The police raided the coffeehouse for a cabaret licence it didn\'t have, and noted your name.'],
    fades: 'You drifted out of the coffeehouses, but kept the books. On the Road is still on the shelf, spine broken.',
    later: 'The Beats are taught in colleges now. You were there when they were a scandal.',
    moments: [{ year: 1957, title: 'The Howl trial', text: 'The police have seized Howl and the bookseller is on trial for obscenity.', go: 'You sat in the courtroom gallery every day. The judge found the poem was not obscene; North Beach was packed with tourists by Christmas.', stats: { smarts: 3, happiness: 4 }, stay: 'You read about it in the paper.', goLabel: '⚖️ Go to the trial' }],
  },
  mod: {
    label: 'Be a mod', icon: '🛵', from: 1959, until: 1969, where: (s) => cc(s) === 'GB', kit: 3500, night: 25,
    look: 'a tailored mohair suit, a parka over it, and a Vespa or Lambretta with too many mirrors',
    sound: 'modern jazz, then soul, R&B and the Who',
    haunt: 'the Scene Club in Ham Yard, or an all-nighter at the Flamingo',
    parents: 'Your mum likes how smart you are; your dad wants to know what the pills are.',
    police: [0.09, 'The police stopped the scooter and found purple hearts in your parka. A fine in the magistrates\' court.', (s, y) => (y >= 1965 ? 'Possession of drugs (Drugs (Prevention of Misuse) Act 1964)' : null)],
    fades: 'You sold the scooter for a deposit on a flat. The parka lasted longer.',
    later: 'Quadrophenia came out in 1979, and a new lot of kids on scooters looked just like you did.',
    moments: [{ year: 1964, title: 'Whitsun bank holiday', text: 'Everyone is going down to the coast for the bank holiday: Margate, Brighton. The rockers will be there too.', go: 'Thousands of mods on the seafront, deckchairs flying, and the rockers chased along the beach. It made every front page.', risk: [0.3, 'The police picked you out of the crowd. The magistrate called you a "Sawdust Caesar" and fined you.', { stress: 6 }, 'Threatening behaviour'], stats: { happiness: 9 }, stay: 'You stayed home and watched it on the news.', goLabel: '🛵 Ride down to the coast' }],
  },
  rocker: {
    label: 'Be a rocker', icon: '🏍️', from: 1958, until: 1969, where: (s) => cc(s) === 'GB', kit: 3000, night: 20,
    look: 'a studded leather jacket, jeans, engineer boots and greased hair; a Triumph or a BSA with clip-ons',
    sound: 'Gene Vincent, Eddie Cochran and the jukebox',
    haunt: 'the Ace Cafe on the North Circular: put a record on and race to the roundabout and back before it ends',
    parents: 'Your mother has stopped asking where you go on the bike. She waits up.',
    police: [0.1, 'The police clocked you at a ton on the bypass. A fine and endorsement.'],
    fades: 'The bike went when the first baby came. The leather jacket still fits, nearly.',
    later: 'The Ace Cafe reopened, and on reunion days the car park fills with grey-haired men on old Triumphs.',
    moments: [{ year: 1964, title: 'Whitsun bank holiday', text: 'The mods are going down to Brighton for the bank holiday. A run to the coast is planned.', go: 'A day of running battles on the seafront, outnumbered by mods. The papers called it a war.', risk: [0.3, 'You were arrested on the beach and fined in the magistrates\' court the next morning.', { stress: 6 }, 'Threatening behaviour'], stats: { happiness: 6 }, stay: 'You rode out to the Ace instead.', goLabel: '🏍️ Ride down to Brighton' }],
  },
  hippie: {
    label: 'Turn on, tune in: a hippie', icon: '☮️', from: 1965, until: 1976, where: (s) => [...ANGLO, 'NL', 'DE', 'DK', 'SE', 'FR'].includes(cc(s)) && !eastGermany(s), kit: 200, night: 20,
    look: 'long hair, beads, bell-bottoms, a tie-dye shirt and bare feet where possible',
    sound: (s, y) => (y < 1967 ? 'the Byrds, the Grateful Dead and Jefferson Airplane' : y < 1968 ? 'Sgt. Pepper, and the Grateful Dead in the park' : 'Hendrix, Joplin, and a festival field'),
    haunt: (s) => (cc(s) === 'US' ? 'the Haight-Ashbury, or a commune in the hills' : cc(s) === 'GB' ? 'the UFO club, and a squat in Notting Hill' : cc(s) === 'NL' ? 'the Paradiso in Amsterdam' : 'a communal flat, and the park on Sunday'),
    parents: (s) => `Your parents ask whether you are on drugs${cc(s) === 'US' ? ' and why you aren\'t worried about the draft' : ''}. They mean well. You call them square.`,
    police: [0.1, (s, y) => (y >= 1967 ? 'The drug squad raided the house. They found cannabis.' : 'The police moved you all on from the park for "loitering".'), (s, y) => (y >= 1967 ? 'Possession of cannabis' : null)],
    fades: 'You cut your hair for a job interview, and it was easier than you expected. You still vote the way you did then.',
    later: 'The fiftieth anniversary of the Summer of Love was on the news. Your grandchild asked if you were "actually a hippie".',
    moments: [
      { year: 1967, where: (s) => cc(s) === 'US', title: 'The Summer of Love', text: 'A hundred thousand young people are heading for the Haight-Ashbury this summer.', go: 'You hitched to San Francisco with flowers in your hair, slept on a floor with nine strangers, and never forgot it.', stats: { happiness: 12, health: -2 }, stay: 'You stayed home and played the records.', goLabel: '🌸 Go to San Francisco' },
      { year: 1969, where: (s) => cc(s) === 'US', title: 'Woodstock', text: 'A festival on a dairy farm in Bethel, New York: three days of peace and music.', go: 'Half a million people, rain, mud, no food and Hendrix at dawn on the Monday. You were there.', stats: { happiness: 12, health: -3 }, stay: 'You heard about it from someone who went, and later from everyone who said they went.', goLabel: '🎸 Go to Woodstock' },
      { year: 1970, where: (s) => cc(s) === 'GB', title: 'The Isle of Wight', text: 'Hendrix, the Doors and the Who on the Isle of Wight; six hundred thousand are expected.', go: 'You camped on Desolation Hill and heard Hendrix play one of his last shows.', stats: { happiness: 11 }, stay: 'You stayed home.', goLabel: '🎸 Take the ferry over' },
    ],
  },
  skinhead: {
    label: 'Shave your head: a skinhead', icon: '🥾', from: 1968, until: 9999, where: from({ 1968: ['GB'], 1980: ['DE', 'NL', 'US', 'AU', 'FR', 'IE'] }), kit: 250, night: 20,
    look: 'a crop, Ben Sherman shirt, braces, turned-up Levi\'s and cherry-red Dr. Martens',
    sound: (s, y) => (y < 1975 ? 'ska, rocksteady and reggae from Jamaica' : 'Oi! and 2 Tone, and an argument about which side you are on'),
    haunt: 'the football terraces, and a pub where the jukebox has Desmond Dekker',
    parents: 'Your mum cried when she saw your head. Your dad, who was in the army, said at least it was tidy.',
    police: [0.12, 'A fight at the football. The police pulled you out of the crowd.', 'Affray'],
    fades: 'You let the hair grow out. You are careful now who you tell; people assume the worst about skinheads.',
    later: 'You still have the boots. The ska records sound better than ever.',
  },
  punk: {
    label: 'Go punk', icon: '🤘', from: 1976, until: 9999, where: from({ 1976: ['GB', 'US'], 1977: ['IE', 'CA', 'AU', 'NZ', 'DE', 'NL', 'FR', 'SE', 'DK', 'NO', 'FI', 'BE', 'ES', 'IT', 'CH', 'AT'], 1979: ['PL', 'CZ', 'HU', 'JP', 'BR', 'AR', 'MX'], 1986: ['RU'] }), kit: 150, night: 15,
    look: 'ripped clothes, safety pins, a leather jacket you painted yourself, and a mohican if you dare',
    sound: (s, y) => (y < 1980 ? 'the Sex Pistols, the Clash and the Ramones, three chords and fast' : 'hardcore, and bands from the next town on a cassette'),
    haunt: (s) => (eastGermany(s) ? 'a church hall where a parson lets the bands play' : cc(s) === 'US' ? 'CBGB, or a basement show' : cc(s) === 'GB' ? 'the Roxy, or the back room of a pub' : 'a squat with a stage made of pallets'),
    parents: 'Your parents won\'t let you sit at the table looking like that. Your gran asked if the safety pin hurt.',
    police: [0.12, (s) => (eastGermany(s) ? 'The Stasi picked you up outside the church, questioned you for a day and took your identity card.' : 'The police raided the gig. You were searched and moved on.')],
    fades: 'You got a job, a flat and a cat. You still won\'t wear a tie, and you still know all the words.',
    later: 'Punk is in museums now. The bands you saw for a pound sell out arenas for their reunion tours.',
    moments: [{ year: 1977, where: (s) => cc(s) === 'GB', title: 'Jubilee', text: 'The Sex Pistols are playing "God Save the Queen" on a boat down the Thames on Jubilee week.', go: 'You blagged your way onto the riverbank party. The police boarded the boat when it docked and arrests followed.', risk: [0.25, 'You were arrested on the embankment.', { stress: 5 }, 'Obstructing police'], stats: { happiness: 9 }, stay: 'You stayed home; the record was number two (everyone said it was really number one).', goLabel: '🚤 Get down to the river' }],
  },
  goth: {
    label: 'Turn goth', icon: '🦇', from: 1980, until: 9999, where: from({ 1980: ['GB'], 1983: ['US', 'DE', 'NL', 'FR', 'AU', 'CA', 'IE', 'PL', 'IT', 'ES', 'MX', 'BR'] }), kit: 300, night: 20,
    look: 'black everything, backcombed hair, white face powder, eyeliner and silver crosses',
    sound: (s, y) => (y < 1990 ? 'Siouxsie, the Cure, Bauhaus and the Sisters of Mercy' : 'darkwave, industrial and the old records'),
    haunt: (s, y) => (cc(s) === 'GB' && y < 1986 ? 'the Batcave in Soho' : cc(s) === 'DE' && y >= 1992 ? 'Leipzig at Whitsun, for the Wave-Gotik-Treffen' : 'a club night on a Wednesday with dry ice'),
    parents: 'Your parents ask if you are depressed. You are not depressed. You are a goth.',
    police: [0.03, 'Some lads followed you home shouting. The police took a statement and nothing happened.'],
    fades: 'The make-up went first, the black clothes never. Most of your wardrobe is still black.',
    later: 'Your children borrowed your old records, ironically at first.',
  },
  hiphop: {
    label: 'Get into hip hop', icon: '🎤', from: 1973, until: 9999, where: from({ 1973: ['US'], 1983: ['GB', 'FR', 'DE', 'JP', 'NL', 'CA'], 1992: '*' }), kit: 200, night: 15,
    look: (s, y) => (y < 1985 ? 'Pumas or shell-toe Adidas, a tracksuit and a Kangol' : y < 2000 ? 'baggy jeans, a puffer jacket and Timberlands' : 'box-fresh trainers and whatever the rapper wore last week'),
    sound: (s, y) => (y < 1979 ? 'a DJ cutting two copies of the break, and MCs on the mic' : y < 1990 ? 'Run-DMC, Grandmaster Flash and the boombox' : 'rap from everywhere, in your own language too'),
    haunt: (s, y) => (cc(s) === 'US' && y < 1980 ? 'a block party in the Bronx, power from a streetlight' : 'a jam where the b-boys battle in a circle'),
    parents: 'Your parents say it isn\'t music, it\'s talking over other people\'s records.',
    police: [0.1, (s, y) => (cc(s) === 'US' && y < 1990 ? 'Transit police caught you writing on a subway car in the yard.' : 'The police broke up the jam and took the decks.'), 'Criminal mischief (graffiti)'],
    fades: 'You stopped battling when your knees went, but the records are all still in crates.',
    later: 'Hip hop became the most popular music on earth. You knew it would.',
  },
  rave: {
    label: 'Go raving', icon: '🪩', from: 1988, until: 9999, where: (s) => from({ 1988: ['GB'], 1989: ['DE', 'NL', 'BE', 'ES', 'IE'], 1991: ['US', 'AU', 'CA', 'FR', 'IT', 'NZ'] })(s) && !eastGermany(s), kit: 120, night: 50,
    look: (s, y) => (y < 1992 ? 'smiley T-shirts, baggy dungarees and a whistle' : 'trainers, a bottle of water and whatever keeps you cool'),
    sound: (s, y) => (y < 1991 ? 'acid house: the squelch of a Roland 303' : cc(s) === 'DE' ? 'Berlin techno in a disused power station' : 'hardcore, jungle, then trance'),
    haunt: (s, y) => (cc(s) === 'GB' && y < 1994 ? 'a field off the M25, found by ringing a number from a phone box' : cc(s) === 'DE' ? 'a Berlin club in a bunker' : 'a warehouse till the sun comes up'),
    parents: 'Your parents read about ecstasy in the paper and want to know where you go on Saturday nights.',
    police: [0.12, (s, y) => (cc(s) === 'GB' && y >= 1995 ? 'Under the Criminal Justice Act the police turned the convoy back at a roadblock and arrested anyone who argued.' : 'The police raided the party and searched everyone at the gate.'), 'Possession of drugs'],
    fades: 'You stopped going out on Fridays when the babies came. You still dance in the kitchen.',
    later: 'The raves of your youth are history now. Some of the DJs are on the honours list.',
    moments: [
      { year: 1992, where: (s) => cc(s) === 'GB', title: 'Castlemorton', text: 'The travellers and the sound systems are gathering on Castlemorton Common for the May bank holiday.', go: 'Twenty thousand people on a common in the Malverns for a week. It was a free party, and the government took it personally.', stats: { happiness: 10, health: -3 }, stay: 'You stayed home.', goLabel: '🚐 Drive to the common' },
      { year: 1994, where: (s) => cc(s) === 'GB', title: 'The Criminal Justice Bill', text: 'The Criminal Justice and Public Order Bill will let the police stop outdoor parties playing music "wholly or predominantly characterised by the emission of a succession of repetitive beats". There\'s a march in London.', go: 'You marched with the Kill the Bill crowd to Hyde Park. The Bill became law in November anyway.', stats: { happiness: 3 }, stay: 'You went to a licensed club instead.', goLabel: '✊ March against the Bill' },
    ],
  },
  grunge: {
    label: 'Go grunge', icon: '🎸', from: 1989, until: 1998, where: (s) => from({ 1989: ['US', 'CA'], 1991: ['GB', 'AU', 'NZ', 'DE', 'IE', 'NL', 'SE'] })(s) && !eastGermany(s), kit: 80, night: 20,
    look: 'a flannel shirt over a thrift-store T-shirt, ripped jeans and unwashed hair',
    sound: 'Nirvana, Pearl Jam, Soundgarden and the Sub Pop sampler',
    haunt: (s) => (cc(s) === 'US' ? 'an all-ages show in a Seattle-sounding club in your own town' : 'the student union, and the indie disco'),
    parents: 'Your parents can\'t tell whether you are rebelling or just never do the laundry.',
    police: [0.04, 'The police broke up a party in someone\'s parents\' basement.'],
    fades: 'Grunge died with Kurt, really. You put the flannel away. It came back into fashion without you.',
    later: 'Nevermind is a classic now. You heard it in a supermarket.',
    moments: [{ year: 1994, title: 'Kurt Cobain', text: 'Kurt Cobain is dead, at twenty-seven.', go: 'You went to the vigil with friends and played the records all night.', stats: { happiness: -4 }, stay: 'You sat in your room with the curtains shut.', goLabel: '🕯️ Go to the vigil' }],
  },
  emo: {
    label: 'Go emo', icon: '🖤', from: 2002, until: 2013, where: (s) => [...ANGLO, 'DE', 'MX', 'BR', 'AR', 'CL', 'RU'].includes(cc(s)), kit: 150, night: 15, minAge: 12,
    look: 'a side fringe over one eye, skinny jeans, a band T-shirt and black nail varnish',
    sound: 'My Chemical Romance, Fall Out Boy and lyrics you wrote on your arm',
    haunt: (s) => (cc(s) === 'MX' ? 'the Glorieta de Insurgentes in Mexico City' : 'MySpace, and an all-ages gig at the local venue'),
    parents: (s) => (cc(s) === 'RU' ? 'Your parents saw on the news that the Duma wants to regulate emo, and ask if you are all right.' : 'Your parents worry. Your teachers worry. You roll your eyes.'),
    police: [0.03, 'Some older kids picked on you at the bus stop; the police shrugged.'],
    fades: 'The fringe grew out. You admit, sometimes, that you still listen to it.',
    later: 'Emo nights are a thing now: thirty-somethings singing every word. You go.',
    moments: [{ year: 2008, where: (s) => cc(s) === 'MX', title: 'The attacks in Querétaro', text: 'Gangs of other youths are attacking emos in Querétaro and in Mexico City.', go: 'You marched with the emos in Mexico City for the right to be left alone.', risk: [0.2, 'You were caught by a crowd near the Glorieta and beaten.', { health: -8, stress: 8 }], stay: 'You kept your head down for a while and wore ordinary clothes to school.', goLabel: '✊ March with the others' }],
  },
  kpop: {
    label: 'Join a K-pop fandom', icon: '🎶', from: 1996, until: 9999, where: from({ 1996: ['KR'], 2000: ['JP', 'CN', 'TW', 'PH', 'TH', 'ID', 'VN', 'MY', 'SG', 'HK'], 2012: '*' }), kit: 150, night: 80, minAge: 11,
    look: (s, y) => (y < 2005 ? 'the fan club\'s colour: a raincoat and a balloon' : 'the official lightstick, photocards and a fan-made banner'),
    sound: 'the idol group, the fan chant and every comeback single',
    haunt: (s, y) => (y < 2010 ? 'outside the broadcaster on music-show day' : 'streaming parties online, and the concert when the tour comes'),
    parents: 'Your parents think you spend too much on albums for the photocards. You do.',
    police: [0.01, 'You queued so long for tickets the police moved the line on.'],
    fades: 'You aged out, as fans do, but the group\'s anniversary still brings a message from the old fan-club friends.',
    later: 'Your group did their reunion show. You cried in the stadium with ten thousand other grown-ups.',
  },
};

const rngOf = (state, salt = 0) => new Random((((state.world?.seed ?? 1) * 6761) ^ (state.character.age * 2203 + 0x5c3e + salt)) >>> 0);
const txt = (v, state) => (typeof v === 'function' ? v(state, yearNow(state)) : v);
export const sceneOf = (state) => state.scene ?? null;
export const sceneText = (state, v) => txt(v, state);
export const sceneLabel = (state, id) => txt(SCENES[id].label, state);

/** The scenes you could join here, now, at your age. */
export function scenesOpen(state) {
  const age = state.character.age;
  const y = yearNow(state);
  return Object.entries(SCENES).filter(([, d]) => y >= d.from && y < d.until && age >= (d.minAge ?? 13) && age <= 25 && d.where(state) && (!d.women || state.character.gender === 'female')).map(([id]) => id);
}
/** A charge that sticks, at 17 and over (younger ones went home with a warning): a fine and a record. */
const busted = (ctx, def, rec) => {
  const { state } = ctx;
  const name = txt(rec, state);
  if (!name || state.character.age < 17) return;
  addRecord(state, { offenseId: 'subculture', name, severity: 'misdemeanor', age: state.character.age, sentence: 'Fine' });
  ctx.spend(ctx.today(250), `Court fine: ${name.toLowerCase()}`, { allowDebt: true });
};

function leave(ctx, why) {
  const { state } = ctx;
  const s = state.scene;
  const def = SCENES[s?.id];
  if (!def) return;
  (s.history ??= []).push({ id: s.id, from: s.year, to: yearNow(state) });
  ctx.log(why ?? def.fades, def.icon, 'info');
  s.id = null;
}

function tick(ctx) {
  const { state } = ctx;
  const s = state.scene;
  const y = yearNow(state);
  // Nostalgia, once, in middle age.
  if (s && !s.id && s.history?.length && !s.recalled && state.character.age >= 45 && state.character.age <= 65 && rngOf(state, 3).chance(0.12)) {
    s.recalled = true;
    return ctx.log(SCENES[s.history[0].id]?.later ?? 'You saw an old photograph of yourself at sixteen and laughed out loud.', '📷', 'info');
  }
  const def = SCENES[s?.id];
  if (!def) return;
  const rng = rngOf(state, 1);
  const years = y - s.year;
  s.ties = Math.min(100, (s.ties ?? 30) + 8);
  ctx.stat('happiness', 2);
  // The scene's year: the police, the historic moment, or growing out of it.
  const m = (def.moments ?? []).find((x) => x.year === y && (!x.where || x.where(state)));
  if (m && !state.prompts.some((p) => p.type === 'subculture.moment')) {
    ctx.prompt({ type: 'subculture.moment', icon: def.icon, title: m.title, text: m.text, data: { id: s.id, year: y }, options: [
      { id: 'go', label: m.goLabel ?? '✅ Be there', hint: m.risk ? 'Risky' : 'Once in a lifetime' },
      { id: 'stay', label: m.stayLabel ?? '🏠 Stay home' },
    ] });
  } else if (y >= def.until) {
    return leave(ctx, `The scene was over: ${def.fades}`);
  } else if (rng.chance(def.police[0])) {
    ctx.stat('stress', 5);
    s.busted = (s.busted ?? 0) + 1;
    ctx.log(txt(def.police[1], state), '🚓', 'warn');
    busted(ctx, def, def.police[2]);
    for (const p of parentsOf(state).filter((x) => x.alive)) p.relationship = clampRel((p.relationship ?? 60) - 3);
  }
  // Most grow out of it in their twenties; a few never do.
  if (state.character.age >= 23 && years >= 2 && rng.chance(Math.min(0.6, 0.08 * (state.character.age - 21)))) leave(ctx);
}

export const SubcultureActions = {
  join(ctx, id) {
    const { state } = ctx;
    const def = SCENES[id];
    if (!def || !scenesOpen(state).includes(id)) return ctx.toast('Not here, not now', 'warn');
    if (state.scene?.id === id) return;
    if (state.scene?.id) leave(ctx, `You left the ${SCENES[state.scene.id].icon} scene behind.`);
    if (!ctx.spend(ctx.today(def.kit), 'Clothes and kit for the scene', { allowDebt: def.kit <= 300 })) return ctx.toast(`The look costs $${ctx.today(def.kit).toLocaleString()}`, 'warn');
    state.scene = { ...(state.scene ?? {}), id, since: state.character.age, year: yearNow(state), ties: 30, busted: 0 };
    ctx.stat('happiness', 6);
    ctx.stat('looks', 2);
    ctx.log(`${def.icon} You found your people: ${txt(def.look, state)}; ${txt(def.sound, state)}.`, def.icon, 'milestone');
    const parents = parentsOf(state).filter((p) => p.alive);
    if (parents.length && state.character.age < 25) {
      ctx.log(txt(def.parents, state), '👪', 'info');
      for (const p of parents) p.relationship = clampRel((p.relationship ?? 60) - 6);
    }
  },
  night(ctx) {
    const { state } = ctx;
    const def = SCENES[state.scene?.id];
    if (!def) return;
    if (state.yearly['scene.night']) return ctx.toast('Once a year', 'warn');
    if (!ctx.spend(ctx.today(def.night), 'A night out with the scene', { allowDebt: true })) return;
    state.yearly['scene.night'] = 1;
    state.scene.nights = (state.scene.nights ?? 0) + 1;
    ctx.stat('happiness', 6);
    ctx.stat('stress', -4);
    ctx.log(`A night at ${txt(def.haunt, state)}, to ${txt(def.sound, state)}.`, def.icon, 'good');
    if (rngOf(state, 7).chance(def.police[0] / 2)) { ctx.log(txt(def.police[1], state), '🚓', 'warn'); busted(ctx, def, def.police[2]); }
  },
  leave(ctx) { leave(ctx, `You grew out of it. ${SCENES[ctx.state.scene?.id]?.fades ?? ''}`); },
};

export const SubcultureModule = {
  id: 'subculture',
  order: 13.7,
  onAgeUp: tick,
  actions: SubcultureActions,
  resolvers: {
    moment(ctx, data, optionId) {
      const { state } = ctx;
      const m = (SCENES[data.id]?.moments ?? []).find((x) => x.year === data.year);
      if (!m) return;
      if (optionId !== 'go') return ctx.log(m.stay, SCENES[data.id].icon, 'info');
      for (const [k, v] of Object.entries(m.stats ?? {})) ctx.stat(k, v);
      ctx.log(m.go, SCENES[data.id].icon, 'milestone');
      if (m.risk && rngOf(state, 11).chance(m.risk[0])) {
        for (const [k, v] of Object.entries(m.risk[2] ?? {})) ctx.stat(k, v);
        ctx.log(m.risk[1], '🚓', 'bad');
        busted(ctx, SCENES[data.id], m.risk[3]);
      }
    },
  },
};
