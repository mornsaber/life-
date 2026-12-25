/**
 * Working at sea, by era. Ships, flags, manning agencies, piracy and licences live in
 * career/Seafaring.js; rotations, cruise gratuities and storms in career/Transport.js; the
 * wartime sealift call-up in military/MerchantReserve.js; the trades dying out (whaling to
 * kerosene, the docks to the container) in world/History.js. This adds what the years did to
 * the people who went to sea:
 *
 *   Whaling      the lay (a share, not a wage), New Bedford's fleet and kerosene (1859), the Stone
 *                Fleet (1861), the Arctic disaster (1871), the Wanderer (1924); Svend Foyn's
 *                harpoon cannon, South Georgia (1904), the stern-slipway factory ship (Lancing,
 *                1925), Japan's Antarctic fleets (1934), the IWC moratorium (from 1986), Norway's
 *                return to minke whaling (1993) and Japan's (2019). Antarctic seasons on the
 *                factory ships are offered to Norwegian, British and Japanese seafarers.
 *   Fishing      dories on the Grand Banks, steam trawlers out of Hull and Grimsby, the Hull triple
 *                trawler tragedy (1968), the Gaul (1974), factory trawlers, 200-mile limits (1977),
 *                the Common Fisheries Policy (1983), the northern cod moratorium (July 1992).
 *   Cod Wars     1958–61, 1972–73, 1975–76: Icelandic net-cutters against British trawlers under
 *                frigate cover, and the end of Britain's distant-water fleet after 1976.
 *   The wars     unrestricted U-boat warfare (1917) and convoys; the Battle of the Atlantic,
 *                the Arctic convoys, Liberty ships, Nortraship; torpedoed (for a seafarer not
 *                already mobilised by the sealift); the 1939–45 Star and the Atlantic Star.
 *   Liners       steerage, the Titanic and SOLAS (1914), the Lusitania, the Blue Riband, the
 *                Queens as troopships, the jet's victory (1957–58), the QE2 (1969).
 *   Containers   the Ideal X (1956), the ILWU's mechanisation deal (1960), decasualisation (1967),
 *                London's docks closing; flags of convenience (Liberia, 1948) and flagging out.
 *   Cruise crews Miami's "fun ships" (1972), The Love Boat (1977), crews from the crewing
 *                nations, the Achille Lauro (1985), the MLC (2013), the Costa Concordia (2012) and
 *                the crews stranded aboard in 2020.
 *
 * state.seaEras = { seen: { id: year }, war: { ww1: n, ww2: n }, whaleSeasonAge, codWar: { phase: year } }
 */
import { Random } from '../../../core/Random.js';
import { addHonor } from '../../../core/State.js';
import { yearNow, PRESENT } from '../../world/Eras.js';
import { warIn } from '../../world/War.js';
import { leaveJob } from '../CareerEngine.js';
import { stateIdOf } from '../../life/Regions.js';

const cc = (s) => s.character.countryId ?? 'US';
const hap = (s, id) => Boolean(s.era?.events?.[id]);
const sideRng = (state) => new Random((((state.world?.seed ?? 1) * 7919) ^ (state.character.age * 613 + 0x5ea)) >>> 0);
const profOf = (s) => s.career?.job?.professionId;
const is = (...ids) => (s) => ids.includes(profOf(s));
const mm = is('merchantMarine');
const cruise = is('cruise');
const whaler = is('whaling');
const fisher = is('fishing');
const docker = is('docks');
const ships = is('merchantMarine', 'cruise');
/** Recognised as veterans (US, 1988), whatever you do now. */
function veterans1988(ctx, y, c) {
  const se = ctx.state.seaEras;
  if (c !== 'US' || y < 1988 || y > 1990 || !(se?.war?.ww2 > 0) || se.seen.veterans1988) return;
  se.seen.veterans1988 = y;
  ctx.log('Forty-three years late, the merchant mariners of the Second World War are recognised as veterans (1988). About one in twenty-six of you had died, a higher rate than any of the armed services.', '🎖️', 'milestone');
  ctx.stat('happiness', 4);
}
const tug = (s) => s.career?.job?.ship?.type === 'tug';
const COMMONWEALTH_SEA = ['GB', 'CA', 'AU', 'NZ', 'IN', 'ZA'];
const LINER_NATIONS = ['GB', 'US', 'FR', 'DE', 'IT', 'NL'];
const ATLANTIC_CA = ['CA-NL', 'CA-NS', 'CA-NB', 'CA-PE', 'CA-QC'];
/** At war in one of the world wars (History's records: they can come early, late or not at all; a record left over past the peace doesn't count). */
const inWar = (s, id) => warIn(s, cc(s))?.id === id && yearNow(s) <= (id === 'ww1' ? 1920 : 1947);

/** [id, when(state, y, c), text(state, y, c), icon, stats] — each once a life. */
export const SEA_MOMENTS = [
  // Whaling under sail.
  ['lay', (s, y) => whaler(s) && y < 1925, () => 'You signed for a "lay", a share of the voyage, not a wage: a greenhand\'s might be a 175th, the captain\'s a 15th. Voyages last three or four years, and after the outfitters\' charges for your clothes and tobacco, a greenhand can come home owing money.', '📜', {}],
  ['sleighRide', (s, y) => whaler(s) && y < 1925, () => 'The harpoon went in and the whale ran: the whaleboat towed behind it at a gallop for an hour, spray in your face, the line smoking round the loggerhead.', '🐋', { stress: 4, happiness: 2 }],
  ['tryworks', (s, y) => whaler(s) && y < 1925, () => 'Two days at the tryworks: blubber boiled down in iron pots on deck, the fire fed with scraps of the whale itself, greasy black smoke over everything you own.', '🔥', { health: -1 }],
  ['kerosene', (s, y, c) => whaler(s) && c === 'US' && y >= 1860 && y < 1880, () => 'Since Drake\'s well in Pennsylvania (1859), kerosene lights the lamps more cheaply than whale oil. Every year fewer ships sail out of New Bedford.', '🛢️', { stress: 2 }],
  ['stoneFleet', (s, y, c) => (whaler(s) || mm(s)) && c === 'US' && y >= 1861 && y <= 1862, () => 'The Navy bought old whaleships, filled them with granite and sank them across the mouth of Charleston harbour: the Stone Fleet. Confederate raiders are burning Yankee whalers at sea.', '🪨', {}],
  ['arctic1871', (s, y, c) => whaler(s) && c === 'US' && y >= 1871 && y <= 1873, () => 'September 1871: thirty-three whaleships trapped by the ice off the Alaskan coast were abandoned. All 1,219 people aboard got away in the boats to the ships still free. The fleet never recovered.', '🧊', { stress: 4 }],
  ['dundee', (s, y, c) => whaler(s) && c === 'GB' && y >= 1860 && y < 1915, () => 'The Dundee whalers go north to the Davis Strait every spring; the town\'s jute mills soften their fibre with whale oil.', '❄️', {}],
  ['harpoonGun', (s, y, c) => (whaler(s) || fisher(s) || mm(s)) && c === 'NO' && y >= 1870 && y < 1915, () => 'Svend Foyn\'s harpoon cannon, with a grenade in its head, and steam catchers fast enough to chase blue and fin whales: Norwegians hunt the whales the sailing ships could never catch.', '🎯', {}],
  ['grytviken', (s, y, c) => (whaler(s) || fisher(s) || mm(s)) && ['NO', 'GB'].includes(c) && y >= 1905 && y < 1930, () => 'South Georgia: C. A. Larsen\'s station at Grytviken (1904) and the others in the island\'s bays process whales by the thousand, with Norwegian crews under licence from the Falkland Islands government.', '🏔️', {}],
  ['wanderer', (s, y, c) => whaler(s) && c === 'US' && y >= 1924, () => 'The Wanderer, the last square-rigged whaler out of New Bedford, was wrecked off Cuttyhunk in August 1924. The trade of the Nantucket sleigh ride is all but over.', '⚓', { happiness: -3 }],
  // Factory ships and the end of whaling.
  ['slipway', (s, y, c) => (fisher(s) || mm(s)) && c === 'NO' && y >= 1926 && y < 1935, () => 'The Lancing (1925) has a slipway in her stern: a whole whale is winched up onto the deck and cut up at sea. The factory ships no longer need a shore station, or anyone\'s licence.', '🏭', {}],
  ['oilGlut', (s, y, c) => (fisher(s) || mm(s)) && c === 'NO' && y >= 1931 && y <= 1932, () => 'So many whales were taken in 1930–31 that the price of whale oil collapsed. The Norwegian fleet stayed home for a season, and Vestfold went hungry.', '📉', { stress: 4, happiness: -3 }],
  ['japanFleet', (s, y, c) => (fisher(s) || mm(s)) && c === 'JP' && y >= 1935 && y < 1942, () => 'Japanese factory fleets have gone to the Antarctic since 1934, competing with the Norwegians and the British for the same whales.', '🐋', {}],
  ['schoolLunch', (s, y, c) => (fisher(s) || mm(s)) && c === 'JP' && y >= 1947 && y < 1965, () => 'The Occupation authorities let the factory ships go south again in 1946 to feed a hungry country. Whale meat is in the school lunches.', '🍱', {}],
  ['vestfold', (s, y, c) => (fisher(s) || mm(s)) && c === 'NO' && y >= 1946 && y < 1965, () => 'In Sandefjord, Larvik and Tønsberg half the young men go south every autumn on the factory ships, and come home in May with the best pay in Norway.', '🏘️', {}],
  ['lastSeason', (s, y, c) => (fisher(s) || mm(s)) && ((c === 'NO' && y >= 1968 && y <= 1969) || (c === 'GB' && y >= 1963 && y <= 1964)), (s, y, c) => (c === 'NO' ? 'Norway sent its last factory ship to the Antarctic in 1967–68. The blue whales are gone, and so is the industry.' : 'Christian Salvesen of Leith, the last British whalers, gave up Antarctic whaling in 1963 and sold its factory ships to the Japanese.'), '🌅', { happiness: -2 }],
  ['moratorium', (s, y, c) => (fisher(s) || mm(s) || whaler(s)) && ['JP', 'NO', 'IS'].includes(c) && y >= 1982 && y < 1988, () => 'The International Whaling Commission has voted (1982) for a pause on commercial whaling from the 1985–86 seasons. "Save the Whales" boats are between the harpoons and the whales on the evening news.', '🐋', {}],
  ['research', (s, y, c) => (fisher(s) || mm(s)) && c === 'JP' && y >= 1988 && y < 2019, (s, y) => `Japan's fleet goes south under special permit as "research whaling", the meat sold afterwards.${y >= 2014 ? ' In 2014 the International Court of Justice ruled the Antarctic programme was not science.' : ''}`, '🔬', {}],
  ['japan2019', (s, y, c) => (fisher(s) || mm(s)) && c === 'JP' && y >= 2019 && y <= 2021, () => 'Japan left the IWC, and since July 2019 its whalers hunt commercially again, in its own waters only.', '🐋', {}],
  ['norway1993', (s, y, c) => (fisher(s) || mm(s)) && c === 'NO' && y >= 1993 && y <= 1996, () => 'Norway objected to the moratorium and resumed commercial minke whaling in 1993, along its own coast.', '🐋', {}],
  // Fishing.
  ['dory', (s, y, c) => fisher(s) && ['US', 'CA'].includes(c) && y < 1940, (s, y, c) => `A schooner out of ${c === 'US' ? 'Gloucester' : 'Lunenburg'} to the Grand Banks: two men to a dory, trawl lines a mile long, and the fog that comes down and loses dories for good.`, '🌫️', { stress: 3 }],
  ['gloucesterMemorial', (s, y, c) => fisher(s) && c === 'US' && y >= 1925 && y < 1930, () => 'Gloucester has put up a bronze fisherman at the wheel on the harbour front (1925), for the thousands of its men lost at sea.', '🗿', {}],
  ['steamTrawler', (s, y, c) => fisher(s) && c === 'GB' && y >= 1890 && y < 1939, () => 'A steam trawler out of Hull or Grimsby, three weeks to Iceland and the Barents Sea and back. Eighteen-hour days gutting on an open deck in the Arctic, then three days ashore.', '🐟', { stress: 3 }],
  ['tripleTragedy', (s, y, c) => fisher(s) && c === 'GB' && y >= 1968 && y <= 1969, () => 'The St Romanus, the Kingston Peridot and the Ross Cleveland, three Hull trawlers lost in three weeks in January and February 1968: fifty-eight men. Lillian Bilocca and the "headscarf revolutionaries" of Hessle Road won radio operators on every trawler and a mother ship off Iceland.', '🕯️', { happiness: -4, stress: 3 }],
  ['gaul', (s, y, c) => fisher(s) && c === 'GB' && y >= 1974 && y <= 1975, () => 'The Gaul, a Hull factory trawler, vanished off northern Norway in February 1974 with all thirty-six men. No mayday was ever heard.', '🌊', { happiness: -3 }],
  ['freezer', (s, y, c) => fisher(s) && ['GB', 'CA', 'US'].includes(c) && y >= 1956 && y < 1977, () => 'Salvesen\'s Fairtry (1954) was the first stern trawler that froze its catch at sea. Now Soviet, Spanish, Portuguese and East German factory trawlers work the Grand Banks for months at a time.', '🧊', {}],
  ['twoHundred', (s, y, c) => fisher(s) && ['CA', 'US'].includes(c) && y >= 1977 && y <= 1978, (s, y, c) => (c === 'CA' ? 'Canada has claimed a 200-mile fishing zone (January 1977). The foreign factory trawlers are gone; the banks are Canada\'s to manage.' : 'Under the Magnuson Act the United States claims a 200-mile fishing zone (1977). The foreign factory fleets have to leave.'), '🗺️', { happiness: 2 }],
  ['cfp', (s, y, c) => fisher(s) && ['GB', 'IE', 'DK', 'FR', 'NL', 'DE', 'BE'].includes(c) && y >= 1983 && y < 1990, () => 'The Common Fisheries Policy (1983) shares out the catch in quotas set in Brussels. The skippers argue about every one.', '🇪🇺', { stress: 2 }],
  ['icelandQuota', (s, y, c) => fisher(s) && c === 'IS' && y >= 1984 && y < 1995, () => 'Iceland fishes its own 200 miles now, under catch quotas (from 1984), tradable from 1990. The cod are coming back; the quota is worth more than the boat.', '🐟', {}],
  ['tags', (s, y, c) => fisher(s) && c === 'CA' && y >= 1994 && y < 1999, () => 'The cod have not come back. The Atlantic Groundfish Strategy (TAGS, 1994) pays to retire licences and retrain fishermen; many go to Alberta.', '🎓', {}],
  ['perfectStorm', (s, y, c) => fisher(s) && c === 'US' && y >= 1991 && y <= 1992, () => 'The Andrea Gail, a Gloucester swordfish boat, was lost with six men in the storm of October 1991.', '🌀', { stress: 2 }],
  ['deadliest', (s, y, c) => fisher(s) && c === 'US' && y >= 1995, () => 'The federal figures say it again: commercial fishing is the deadliest job in America, ahead of logging and flying.', '📊', {}],
  ['crabDerby', (s, y, c) => fisher(s) && c === 'US' && y >= 2005 && y <= 2007, () => 'Bering Sea crab is rationalised (2005): no more three-day derbies in January ice, but quota shares that put many boats, and their crews, out of the fishery.', '🦀', {}],
  // The wars at sea.
  ['uboat1917', (s, y) => mm(s) && inWar(s, 'ww1') && y === 1917, () => 'Germany has declared unrestricted submarine warfare. In April alone the U-boats sank nearly 900,000 tons of shipping. From May the Admiralty is sailing merchant ships in convoy.', '🎯', { stress: 6 }],
  // Approximation: Norway, neutral, lost about half its fleet and some two thousand seamen in the Great War.
  ['neutralNorway', (s, y, c) => mm(s) && c === 'NO' && hap(s, 'ww1') && !warIn(s, c) && y >= 1916 && y <= 1918, () => 'Norway is neutral, but its ships carry Britain\'s cargoes, and the U-boats sink them. About half the Norwegian fleet goes down before the war ends.', '🇳🇴', { stress: 5 }],
  ['athenia', (s, y, c) => ships(s) && ['GB', 'CA'].includes(c) && inWar(s, 'ww2') && y === 1939, () => 'The Athenia, a liner bound for Montreal, was torpedoed on the first night of the war. The convoys have begun again.', '🚢', { stress: 5 }],
  ['blackPit', (s, y, c) => mm(s) && COMMONWEALTH_SEA.includes(c) && inWar(s, 'ww2') && y >= 1940 && y <= 1943, () => 'The Battle of the Atlantic: wolf packs in the "air gap" in mid-ocean where no aircraft can reach, and a column of ships a burning tanker lights up at night. Then, in May 1943, the U-boats are beaten back.', '🌊', { stress: 6 }],
  ['murmansk', (s, y, c) => mm(s) && ['GB', 'US', 'CA'].includes(c) && inWar(s, 'ww2') && y >= 1942 && y <= 1945, () => 'The Arctic convoys to Murmansk and Archangel: ice on the rigging, the sun that never sets in summer, aircraft out of Norway. Convoy PQ 17 lost twenty-four of its thirty-five ships in July 1942.', '❄️', { stress: 6 }],
  ['liberty', (s, y, c) => mm(s) && c === 'US' && inWar(s, 'ww2') && y >= 1942, () => 'You sail in a Liberty ship: welded, built in weeks, one of 2,710 off the yards. A Navy Armed Guard crew mans the guns.', '🛠️', {}],
  ['nortraship', (s, y, c) => mm(s) && c === 'NO' && hap(s, 'ww2') && y >= 1940 && y <= 1945, () => 'Norway is occupied, but its ships at sea answer to Nortraship in London and New York, the largest shipping company in the world, sailing for the Allies. You cannot go home until the war is over.', '🇳🇴', { stress: 5, happiness: -3 }],
  ['lascar', (s, y, c) => mm(s) && ['IN', 'BD', 'PK'].includes(c) && y >= 1900 && y < 1950, () => 'You sail in a British ship on lascar articles: a fraction of a British seaman\'s wage, a smaller ration, and longer hours in the stokehold.', '⚖️', { happiness: -2 }],
  // Liners.
  ['steerage', (s, y, c) => ships(s) && LINER_NATIONS.includes(c) && y >= 1880 && y < 1925, () => 'The emigrant trade fills the liners: a thousand people in steerage below the waterline, a week to New York, and you feeding them. The US quota laws of 1921 and 1924 end it.', '🧳', {}],
  ['titanic', (s, y) => ships(s) && y >= 1912 && y <= 1914, () => 'The Titanic went down in April 1912 with more than 1,500 people, and too few lifeboats for them. The first Safety of Life at Sea convention (1914) means lifeboats for everyone aboard and a radio watch day and night.', '🧊', { stress: 3 }],
  ['lusitania', (s, y, c) => ships(s) && ['GB', 'US', 'IE'].includes(c) && y >= 1915 && y <= 1916, () => 'The Lusitania was torpedoed off the Old Head of Kinsale in May 1915: 1,198 people dead, many of them crew.', '🎯', { stress: 4 }],
  ['blackGang', (s, y, c) => ships(s) && LINER_NATIONS.includes(c) && y >= 1900 && y < 1925, () => 'Below decks on a crack liner the "black gang" of firemen and trimmers shovel coal into a hundred furnaces, four hours on, eight off. The Mauretania has held the Blue Riband since 1909.', '⚫', { health: -1 }],
  ['superliners', (s, y, c) => ships(s) && ['GB', 'FR'].includes(c) && y >= 1935 && y < 1940, (s, y, c) => (c === 'FR' ? 'The Normandie (1935): the fastest and the most beautiful ship afloat, art deco from stem to stern.' : 'The Queen Mary (1936) and the Normandie race each other for the Blue Riband.'), '🏆', { happiness: 2 }],
  ['queensTroops', (s, y, c) => ships(s) && c === 'GB' && inWar(s, 'ww2') && y >= 1942 && y <= 1945, () => 'The Queens have been stripped and painted grey: fifteen thousand GIs a crossing, too fast for any U-boat to catch.', '🪖', {}],
  ['blueRiband', (s, y, c) => ships(s) && c === 'US' && y >= 1952 && y <= 1954, () => 'The SS United States took the Blue Riband on her maiden voyage (July 1952), faster across the Atlantic than any ship before her.', '🏆', { happiness: 3 }],
  ['andreaDoria', (s, y, c) => ships(s) && ['IT', 'US', 'SE'].includes(c) && y >= 1956 && y <= 1957, () => 'The Andrea Doria sank off Nantucket in July 1956 after colliding with the Stockholm in fog. Radar did not save her.', '🌫️', { stress: 3 }],
  ['jetWins', (s, y, c) => ships(s) && LINER_NATIONS.includes(c) && y >= 1958 && y < 1970, () => 'Since 1957 more people cross the Atlantic by air than by sea. The great liners sail half empty, and are laid up, sold, or sent cruising.', '✈️', { stress: 3, happiness: -2 }],
  ['qe2', (s, y, c) => ships(s) && c === 'GB' && y >= 1969 && y <= 1971, () => 'The QE2 (1969) is built to cross in summer and cruise in winter: the last of the transatlantic liners and one of the first big cruise ships.', '🛳️', {}],
  ['seamenStrike', (s, y, c) => mm(s) && c === 'GB' && y === 1966, () => 'The National Union of Seamen\'s strike (May–July 1966) has tied up the ports for seven weeks. The Prime Minister blamed "a tightly knit group of politically motivated men".', '✊', { stress: 3 }],
  // Containers and flags.
  ['idealX', (s, y, c) => (mm(s) || docker(s)) && c === 'US' && y >= 1956 && y <= 1958, () => 'April 1956: Malcom McLean\'s Ideal X sailed from Newark to Houston with fifty-eight truck bodies on deck. The waterfront laughed.', '📦', {}],
  ['ilwu1960', (s, y, c) => docker(s) && c === 'US' && y >= 1960 && y <= 1962, () => 'The longshoremen\'s union on the West Coast has signed the Mechanization and Modernization Agreement (1960): the machines come in, and the men already on the books get a guaranteed wage and a fund for early retirement.', '🏗️', {}],
  ['devlin', (s, y, c) => docker(s) && c === 'GB' && y >= 1967 && y <= 1968, () => 'Decasualisation (September 1967): no more standing in the pen each morning to be picked for a day\'s work. Every registered docker has a permanent employer now.', '📋', { happiness: 3 }],
  ['londonDocks', (s, y, c) => (docker(s) || mm(s)) && c === 'GB' && y >= 1968 && y <= 1975, () => 'The container ships go to Tilbury and Felixstowe. London\'s upstream docks are closing one after another.', '🏚️', { stress: 3 }],
  ['boxShip', (s, y) => mm(s) && !tug(s) && y >= 1968 && y < 1986, () => 'A container ship turns round in a day; the old cargo liners lay a week in port. Shore leave in Hong Kong or Buenos Aires is a few hours at a terminal miles from town.', '📦', { happiness: -2 }],
  ['liberia', (s, y, c) => mm(s) && ['US', 'GB', 'NO', 'GR'].includes(c) && y >= 1949 && y < 1960, () => 'Liberia opened a ship register in 1948, run from New York. Owners re-flag to Panama and Liberia to escape taxes and union wages; the transport workers\' unions call them flags of convenience.', '🏴', {}],
  ['nis', (s, y, c) => mm(s) && c === 'NO' && y >= 1987 && y <= 1989, () => 'The Norwegian International Ship Register (1987) brings ships home to the Norwegian flag, crewed by Filipinos and Poles at their home-country wages.', '🇳🇴', {}],
  ['valdez', (s, y, c) => mm(s) && c === 'US' && y >= 1989 && y <= 1991, () => 'The Exxon Valdez went aground in Prince William Sound (March 1989). The Oil Pollution Act of 1990 means double hulls on every tanker in US waters.', '🛢️', { stress: 2 }],
  ['mlc', (s, y) => ships(s) && y >= 2013 && y <= 2015, () => 'The Maritime Labour Convention (2006) came into force in August 2013: written contracts, limits on hours, decent cabins and the right to be sent home, on every ship of a ratifying flag.', '📜', { happiness: 2 }],
  // Cruise crews.
  ['funShips', (s, y, c) => cruise(s) && c === 'US' && y >= 1972 && y <= 1976, () => 'Cruising out of Miami is booming. Carnival\'s first ship, the Mardi Gras, ran aground on her maiden voyage in 1972; the "fun ships" are selling out anyway.', '🎉', { happiness: 2 }],
  ['loveBoat', (s, y, c) => cruise(s) && ['US', 'GB', 'CA'].includes(c) && y >= 1977 && y <= 1986, () => 'Every passenger has watched The Love Boat. They expect the crew to be on it.', '📺', {}],
  ['crewDeck', (s, y) => cruise(s) && y >= 1985, () => 'Below the passenger decks the crew come from the Philippines, Indonesia, India and the Caribbean: ten or twelve hours a day, seven days a week, an eight-month contract, two to a windowless cabin.', '🛏️', { stress: 3 }],
  ['achilleLauro', (s, y) => ships(s) && y >= 1985 && y <= 1986, () => 'The Achille Lauro was hijacked off Egypt in October 1985 and a passenger murdered. Cruise ships have security officers now.', '🔫', { stress: 2 }],
  ['megaShips', (s, y) => cruise(s) && y >= 1999 && y < 2012, () => 'The ships keep growing: ice rinks and climbing walls, five thousand passengers, and two thousand crew to look after them.', '🛳️', {}],
  ['concordia', (s, y) => cruise(s) && y >= 2012 && y <= 2013, () => 'The Costa Concordia capsized off Giglio in January 2012, thirty-two dead, her captain ashore before the passengers. Every muster drill is taken seriously now.', '⚠️', { stress: 3 }],
  ['stranded', (s, y) => (ships(s) || fisher(s)) && y >= 2020 && y <= 2021, (s) => (cruise(s) ? 'The ships stopped sailing in March 2020, but the crews could not get home: borders closed, flights grounded, months aboard empty ships without pay.' : 'Crew changes stopped with the pandemic. Some 400,000 seafarers were stuck at sea past their contracts, some for more than a year.'), '🦠', { stress: 6, happiness: -4 }],
];

function moments(ctx, rng, y, c) {
  const { state } = ctx;
  const seen = (state.seaEras ??= { seen: {} }).seen;
  const fits = SEA_MOMENTS.filter(([id, when]) => !seen[id] && when(state, y, c));
  if (!fits.length || !rng.chance(0.55)) return;
  const [id, , text, icon, stats] = rng.pick(fits);
  seen[id] = y;
  ctx.log(text(state, y, c), icon, 'info');
  for (const [k, v] of Object.entries(stats)) ctx.stat(k, v);
}

/**
 * The yearly chance of a seafarer's ship being torpedoed, by war and flag.
 * Approximation: tuned so a British or Norwegian seafarer's odds of dying across the war come out
 * near the real one in six; Japan's merchant fleet was all but destroyed by American submarines.
 */
export function torpedoOdds(state, y, c) {
  if (!mm(state) || tug(state)) return 0;
  if (inWar(state, 'ww1') || (c === 'NO' && hap(state, 'ww1') && y >= 1915 && y <= 1918)) {
    if (y < 1915) return 0.03;
    return { GB: 0.1, NO: 0.1, FR: 0.07, IT: 0.06, US: 0.05 }[c] ?? 0.04;
  }
  if (inWar(state, 'ww2') || (c === 'NO' && hap(state, 'ww2') && y >= 1940 && y <= 1945)) {
    if (c === 'JP') return y >= 1943 ? 0.25 : 0.06;
    if (c === 'US') return y >= 1942 ? 0.07 : 0.02;
    return { GB: 0.15, NO: 0.15, CA: 0.1, AU: 0.06, NZ: 0.06, IN: 0.1, GR: 0.12, NL: 0.12 }[c] ?? 0.05;
  }
  return 0;
}
const warId = (state, y, c) => (inWar(state, 'ww1') || (c === 'NO' && y <= 1918) ? 'ww1' : 'ww2');

/** A year at sea in a world war (for the seafarer not already sailing for the sealift). */
function warYear(ctx, rng, y, c) {
  const { state } = ctx;
  const odds = torpedoOdds(state, y, c);
  if (!odds || state.merchantReserve?.mobilized) return false;
  const se = (state.seaEras ??= { seen: {} });
  const id = warId(state, y, c);
  const war = (se.war ??= {});
  war[id] = (war[id] ?? 0) + 1;
  // Approximation: the 1939–45 Star for a first year at sea in the war, the Atlantic Star for a second.
  if (id === 'ww2' && COMMONWEALTH_SEA.includes(c)) {
    if (war.ww2 === 1) addHonor(state, { id: 'sea.star3945', source: 'military', name: 'the 1939–1945 Star', icon: '⭐', prestige: 3, precedence: 50, citation: 'For service at sea in the Merchant Navy.' });
    if (war.ww2 === 2) addHonor(state, { id: 'sea.atlanticStar', source: 'military', name: 'the Atlantic Star', icon: '⭐', prestige: 4, precedence: 49, citation: 'For service in the Battle of the Atlantic.' });
  }
  if (state.prompts.some((p) => p.type?.startsWith('seaEras.')) || !rng.chance(odds)) return false;
  const ship = state.career.job.ship?.name ?? 'your ship';
  const by = c === 'JP' ? 'an American submarine' : id === 'ww1' ? 'a U-boat' : c === 'US' && y === 1942 ? 'a U-boat off the American coast' : 'a U-boat';
  ctx.prompt({
    type: 'seaEras.torpedoed', icon: '💥', title: 'Torpedoed',
    text: `Two in the morning, in convoy: a torpedo from ${by} has hit the ${ship} amidships. She is listing, the engine room is flooding, and the boats are going down the side.`,
    options: [
      { id: 'boats', label: '🛶 Into the boats', hint: 'Days adrift, maybe' },
      { id: 'help', label: '🔦 Go below for the men in the engine room', tone: 'danger', hint: 'Brave, and dangerous' },
    ],
    data: { war: id, ship },
  });
  return true;
}

/** An Antarctic season on a factory ship, for Norwegian, British and Japanese seafarers. */
function whaleSeasonOffer(ctx, rng, y, c) {
  const { state } = ctx;
  const open = (c === 'NO' && y >= 1926 && y <= 1967) || (c === 'GB' && y >= 1926 && y <= 1962) || (c === 'JP' && ((y >= 1934 && y <= 1941) || (y >= 1946 && y <= 1986)));
  if (!open || !(mm(state) || fisher(state)) || tug(state) || inWar(state, 'ww2') || inWar(state, 'ww1')) return;
  // The glut of 1931: the Norwegian fleet stayed home for the 1931–32 season.
  if (c === 'NO' && y === 1931) return;
  const se = (state.seaEras ??= { seen: {} });
  if (se.whaleSeasonAge != null && state.character.age - se.whaleSeasonAge < 3) return;
  if (state.prompts.some((p) => p.type?.startsWith('seaEras.')) || !rng.chance(0.3)) return;
  se.whaleSeasonAge = state.character.age;
  const firm = { NO: 'A Sandefjord whaling company', GB: 'Christian Salvesen of Leith', JP: rng.pick(['Taiyō Gyogyō', 'Nippon Suisan']) }[c];
  ctx.prompt({
    type: 'seaEras.whaleSeason', icon: '🐋', title: 'South for the Season',
    text: `${firm} is signing men for the Antarctic: October to April on a factory ship and her catchers, flensing on a deck slick with blood and ice, seven days a week. Wages and a bonus on every barrel of oil.`,
    options: [
      { id: 'sign', label: '🐋 Sign on for the season', hint: 'Good money; seven months away' },
      { id: 'stay', label: '🏠 Stay with your own ship' },
    ],
  });
}

/** The Cod Wars, for British trawlermen: [from, to, the limit Iceland claimed]. */
const COD_WARS = [[1958, 1961, '12-mile'], [1972, 1973, '50-mile'], [1975, 1976, '200-mile']];
function codWar(ctx, rng, y, c) {
  const { state } = ctx;
  if (c !== 'GB' || !fisher(state)) return;
  const war = COD_WARS.find(([a, b]) => y >= a && y <= b);
  const se = (state.seaEras ??= { seen: {} });
  // After the last Cod War: Britain's distant-water fleet is finished.
  if (y >= 1977 && y <= 1980 && !se.seen.distantWaterEnd && rng.chance(0.3)) {
    se.seen.distantWaterEnd = y;
    leaveJob(ctx, 'Laid off: the distant-water trawler fleet was tied up after the Cod Wars');
    ctx.log('Iceland\'s 200 miles, then Norway\'s and Canada\'s: there is nowhere left for the big trawlers to fish. The owners tied them up and scrapped them, and the crews, casual men on paper, got no redundancy pay. (It took until the 2000s for the government to pay compensation.)', '⚓', 'bad');
    ctx.stat('happiness', -8);
    return;
  }
  if (!war || (se.codWar ??= {})[war[0]] || state.prompts.some((p) => p.type?.startsWith('seaEras.')) || !rng.chance(0.5)) return;
  se.codWar[war[0]] = y;
  ctx.prompt({
    type: 'seaEras.codWar', icon: '🐟', title: 'The Cod Wars',
    text: `Off Iceland, inside the ${war[2]} limit Britain refuses to recognise. An Icelandic coastguard gunboat is closing on your trawler${war[0] >= 1972 ? ' with its net-cutters out' : ''}; a Royal Navy frigate is a few miles off.`,
    options: [
      { id: 'haul', label: '🪝 Haul in and steam away', hint: 'Lose the haul, keep the gear' },
      { id: 'fish', label: '🚢 Keep fishing under the frigate\'s cover', hint: 'A full hold, or cut warps', tone: 'danger' },
    ],
    data: { war: war[0] },
  });
}

/** The northern cod moratorium (2 July 1992): the biggest lay-off in Canadian history. */
function codCollapse(ctx, rng, y, c) {
  const { state } = ctx;
  if (c !== 'CA' || y !== 1992 || !fisher(state) || state.seaEras?.seen?.codCollapse) return false;
  const prov = stateIdOf(state);
  if (!ATLANTIC_CA.includes(prov)) return false;
  (state.seaEras ??= { seen: {} }).seen.codCollapse = y;
  // Newfoundland's groundfish was all but closed; elsewhere in Atlantic Canada the closures came piecemeal.
  if (prov !== 'CA-NL' && !rng.chance(0.4)) {
    ctx.log('The northern cod moratorium closed Newfoundland\'s fishery in July. Your own grounds are cut to a quota that barely pays for the fuel.', '🐟', 'warn');
    ctx.stat('stress', 6);
    return false;
  }
  leaveJob(ctx, 'The northern cod moratorium closed the fishery (July 1992)');
  ctx.earn(ctx.today(18000), 'Northern Cod Adjustment and Recovery Program (NCARP)');
  ctx.log('2 July 1992: the Fisheries Minister closed the northern cod fishery. Thirty thousand people out of work in a day, and five hundred years of fishing over. Ottawa pays a weekly allowance while the cod recover. They never quite do.', '🐟', 'bad');
  ctx.stat('happiness', -12);
  ctx.stat('stress', 8);
  return true;
}

/** Flagging out: British, American and Northern European owners move their ships to open registries. */
const FLAG_OUT = ['GB', 'US', 'NO', 'NL', 'DE', 'DK', 'SE'];
function flagOut(ctx, rng, y, c) {
  const { state } = ctx;
  const job = state.career.job;
  if (!FLAG_OUT.includes(c) || y < 1975 || y > 1995 || !mm(state) || tug(state) || !job.ship || job.ship.flag !== c) return;
  if (c === 'NO' && y >= 1987) return; // the Norwegian International Ship Register brought them home
  const se = (state.seaEras ??= { seen: {} });
  if (se.seen.flagOut || state.prompts.some((p) => p.type?.startsWith('seaEras.')) || !rng.chance(0.15)) return;
  se.seen.flagOut = y;
  const to = rng.pick(c === 'GB' ? ['BS', 'HK', 'LR'] : ['LR', 'PA', 'BS']);
  ctx.prompt({
    type: 'seaEras.flagOut', icon: '🏴', title: 'Flagged Out',
    text: `The owners are moving the ${job.ship.name} to the ${to === 'HK' ? 'Hong Kong' : to === 'LR' ? 'Liberian' : to === 'PA' ? 'Panamanian' : 'Bahamas'} register to cut costs. A manning agency will supply the ratings. Officers can stay on, on the agency's contract terms.`,
    options: [
      { id: 'stay', label: '📝 Sign the agency contract', hint: 'Less pay, no union agreement' },
      { id: 'ashore', label: '🏠 Take redundancy and go ashore' },
    ],
    data: { to },
  });
}

export const SeaErasModule = {
  id: 'seaEras',
  order: 52.5,

  onAgeUp(ctx) {
    const { state } = ctx;
    if (!state.character.alive || !state.era) return;
    const y = yearNow(state);
    if (y >= PRESENT) return;
    veterans1988(ctx, y, cc(state));
    if (state.legal?.incarceration || !state.career?.job) return;
    const job = state.career.job;
    if (!['merchantMarine', 'cruise', 'whaling', 'fishing', 'docks'].includes(job.professionId)) return;
    const c = cc(state);
    const rng = sideRng(state);
    if (codCollapse(ctx, rng, y, c) || warYear(ctx, rng, y, c)) return;
    codWar(ctx, rng, y, c);
    if (!state.career.job) return;
    whaleSeasonOffer(ctx, rng, y, c);
    flagOut(ctx, rng, y, c);
    moments(ctx, rng, y, c);
  },

  resolvers: {
    torpedoed(ctx, data, optionId) {
      const { state, rng } = ctx;
      const c = cc(state);
      const y = yearNow(state);
      const help = optionId === 'help';
      if (rng.chance(help ? 0.25 : 0.15)) return ctx.die(`Lost at sea when the ${data?.ship ?? 'ship'} was torpedoed`);
      ctx.stat('health', -rng.int(8, 25));
      ctx.stat('stress', 20);
      ctx.stat('happiness', -10);
      if (help) {
        const medal = c === 'US' ? 'the Merchant Marine Distinguished Service Medal' : COMMONWEALTH_SEA.includes(c) ? (data?.war === 'ww1' ? 'a commendation for gallantry at sea' : 'the King\'s Commendation for Brave Conduct') : 'a commendation for gallantry at sea';
        // The US medal dates from 1942; before that, a commendation.
        const name = c === 'US' && (data?.war === 'ww1' || y < 1942) ? 'a commendation for gallantry at sea' : medal;
        addHonor(state, { id: `sea.torpedo.${data?.war ?? 'war'}`, source: 'military', name, icon: '🎖️', prestige: 6, precedence: 35, citation: `For bringing men up from the flooded engine room of the ${data?.ship ?? 'ship'}.` });
        ctx.log(`You went down the ladder into the dark and brought two men up from the engine room before she went. You were decorated with ${name}.`, '🎖️', 'honor');
      }
      const days = rng.int(1, 14);
      // Approximation: British seamen's wages stopped the day the ship sank until the Merchant Navy Reserve Pool (1941).
      const unpaid = c === 'GB' && y < 1941 ? ' Your pay stopped the day she sank.' : '';
      return ctx.log(`${days === 1 ? 'A night' : `${days} days`} in an open boat, oil on the water, before ${rng.pick(['a corvette', 'a rescue ship', 'a destroyer', 'a fishing boat'])} picked you up. ${rng.chance(0.5) ? 'Not everyone in your boat lived to see it.' : 'Everyone in your boat made it.'} Then survivor's leave, and another ship.${unpaid}`, '🛶', 'bad');
    },

    whaleSeason(ctx, _data, optionId) {
      const { state, rng } = ctx;
      if (optionId !== 'sign') return ctx.log('You stayed with your own ship. The whalers sailed south without you.', '🏠', 'info');
      if (rng.chance(0.006)) return ctx.die('Killed on the flensing deck of a whaling factory ship');
      const pay = ctx.today(rng.int(18, 32) * 1000);
      ctx.earn(pay, 'Antarctic whaling season (wages and oil bonus)', { wage: true });
      ctx.stat('stress', 6);
      ctx.stat('health', -rng.int(0, 4));
      for (const p of state.people?.list ?? []) if (p.alive !== false && ['spouse', 'partner', 'child'].includes(p.relation)) p.relationship = Math.max(0, (p.relationship ?? 60) - rng.int(2, 6));
      return ctx.log(`Seven months in the Southern Ocean: ${rng.int(900, 2500)} whales through the factory, the stench of the cookers, Christmas among the icebergs. You came home with $${pay.toLocaleString()}.`, '🐋', 'good');
    },

    codWar(ctx, _data, optionId) {
      const { state, rng } = ctx;
      const job = state.career.job;
      if (optionId === 'haul') {
        ctx.stat('stress', 3);
        return ctx.log('You hauled in and ran for the open sea. The skipper swore all the way to Hull, but the gear was safe.', '🪝', 'info');
      }
      if (rng.chance(0.45)) {
        ctx.stat('stress', 8);
        if (job) job.performance = Math.max(0, (job.performance ?? 60) - 5);
        return ctx.log('The gunboat crossed your stern and the cutters sliced both warps: the net and the catch went to the bottom. A trip\'s earnings lost.', '✂️', 'bad');
      }
      const bonus = ctx.today(rng.int(2, 5) * 1000);
      ctx.earn(bonus, 'A full hold off Iceland', { wage: true });
      return ctx.log(`The frigate shouldered the gunboat away and you filled the hold. The share came to $${bonus.toLocaleString()}.`, '🐟', 'good');
    },

    flagOut(ctx, data, optionId) {
      const { state } = ctx;
      const job = state.career.job;
      if (!job) return undefined;
      if (optionId === 'ashore') {
        const pay = Math.round((job.salary ?? 30000) * 0.25);
        leaveJob(ctx, `Went ashore when the ${job.ship?.name ?? 'ship'} was flagged out`);
        ctx.earn(pay, 'Redundancy pay');
        return ctx.log(`You took redundancy and went ashore: $${pay.toLocaleString()}, and a career at sea behind you.`, '🏠', 'warn');
      }
      if (job.ship) job.ship.flag = data?.to ?? 'LR';
      job.salary = Math.round((job.salary ?? 0) * 0.8);
      job.unionMember = false;
      ctx.stat('happiness', -4);
      return ctx.log('You signed the agency contract: a fifth less pay, no union agreement, and a crew from four countries who share no language but English.', '📝', 'warn');
    },
  },
};
