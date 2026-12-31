/**
 * More revolutions lived from inside (merged into RevolutionArcs.ARCS, same shape and engine):
 *
 *   1871   the Paris Commune: the cannon of Montmartre, the Bloody Week, the courts-martial and
 *          New Caledonia, the amnesty of 1880.
 *   1905   Russia: Bloody Sunday, the Potemkin at Odessa, the October strike and the pogroms, the
 *          Moscow rising at Presnya, Stolypin's field courts-martial.
 *   1910   Mexico: the Plan of San Luis, the Tragic Ten Days, Villa and Zapata in the capital.
 *   1911   China: Wuchang, the abdication and the queues, the Second Revolution.
 *   1918   Germany: November, Spartacus week in Berlin, the Bavarian Soviet Republic; Hungary:
 *          the Aster Revolution, the Republic of Councils, the White Terror.
 *   1952   Bolivia: the Ninth of April, and the land reform signed at Ucureña.
 *   1956   Hungary: 23 October, the free days, 4 November, Kádár's reprisals.
 *   1968   Czechoslovakia: the Two Thousand Words, 21 August, Jan Palach, the screenings.
 *   1991   the August coup and the end of the Soviet Union.
 *   2011   Tunisia, Egypt, Libya, Syria.
 *   2014   Ukraine: the Maidan, Instytutska Street, Crimea and the Donbas.
 *   and Russia's civil war after 1917 (RU_CIVIL_WAR, appended to ru1917).
 *
 * Already lived elsewhere and so not here: 1848 and 1917/1949/1959/1979 (RevolutionArcs.js),
 * 1989 in Poland, East Germany, Czechoslovakia and Romania (civic/ProtestMovements.js), the
 * Carnation Revolution (world/CoupDays.js pt1974 with RegionalEpisodes pt.carnation), EDSA
 * (RegionalEpisodes ph.edsa), May '68 (WorldEpisodes mai68), leaving Syria (sy.refuge).
 *
 * An option: O(id, label, hint, side, danger, log, fleeTo, more) where more may hold
 * { kind: 'help'|'inform', pay, cost, earn, stats, fame, fired, arrest, arrestLog, persecuted, if }.
 * A phase may have if(state, record) (only for Munich, Odessa…) and text as a function of state.
 */
import { netWorth } from '../../core/State.js';

const O = (id, label, hint, side, danger, log, fleeTo, more = {}) => ({ id, label, hint, side, danger, log, fleeTo, ...more });
const HOME = (log, label = '🏠 Keep the family safe indoors', hint = 'Wait to see who wins') => O('home', label, hint, 'none', 0.02, log);
const HELP = (label, hint, log, danger = 0.04, more = {}) => O('help', label, hint, 'none', danger, log, undefined, { kind: 'help', icon: '🤲', ...more });
const INFORM = (label, hint, log, pay = 150, more = {}) => O('inform', label, hint, 'none', 0, log, undefined, { kind: 'inform', icon: '👁️', pay, ...more });
const hap = (s, id) => Boolean(s.era?.events?.[id]);
const region = (...ids) => (s) => ids.includes(s.character.regionId);
const male = (s) => s.character.gender === 'male';
const inUniform = (s) => Boolean(s.military?.service);
const rich = (s) => netWorth(s) > 200000;
const sided = (side) => (s, r) => r?.side === side;
/** The Soviet order the uprisings of 1956 and 1968 rose against, in this world. */
const sovietBloc = (s) => hap(s, 'russianRevolution') && !s.era?.events?.ww2?.axisWon && !hap(s, 'sovietCollapse');
/** Germany and Hungary's revolutions came out of losing the Great War. */
const lostGreatWar = (s) => hap(s, 'ww1') && s.era.events.ww1.outcome !== 'central';
const BAVARIA = ['munich', 'passau', 'garmisch', 'grafenwoehr'];

export const MORE_ARCS = {
  fr1871: {
    where: ['FR'], year: 1871, minAge: 15, icon: '🚩', needs: (s) => hap(s, 'francoPrussianWar') && s.character.regionId === 'paris',
    // Approximation: the Communes of Lyon, Marseille and Saint-Étienne (a few days each) are left out.
    phases: [
      { at: 0, title: 'The Eighteenth of March', text: 'Before dawn Thiers sent troops up to Montmartre to take the National Guard\'s cannon. The women of the quarter got there first; the soldiers would not fire on them, and two generals were shot. The government has fled to Versailles, and Paris has elected a Commune.', options: [
        O('federe', '🚩 Turn out with the National Guard for the Commune', 'Thirty sous a day, and Versailles is arming', 'communard', 0.06, 'You pinned on the red rosette and drilled with your battalion. The Commune separated Church and State and ended night work in the bakeries.'),
        HELP('🍞 Share what you have with the family next door', 'The siege winter is barely over', 'The neighbours\' children ate at your table that spring.', 0),
        O('versailles', '🚂 Leave for Versailles with the "party of order"', 'The western quarters are emptying', 'versaillais', 0, 'You left for Versailles with the government\'s people, and watched Paris from the hill at Saint-Cloud.'),
        HOME('You kept your head down and your shutters closed.'),
      ] },
      { at: 0, title: 'The Bloody Week', text: 'The Versailles army has come in through an unguarded gate at Point-du-Jour, and is fighting east barricade by barricade. The Tuileries and the Hôtel de Ville are burning; prisoners are being shot against walls; the last fédérés are dying among the tombs of Père-Lachaise.', options: [
        O('barricade', '🧱 Hold a barricade in the east', 'No quarter', 'communard', 0.35, 'You held a barricade in Belleville until the last morning. Perhaps ten thousand died that week, most of them shot after the fighting.'),
        HELP('🕯️ Hide a wounded fédéré in your cellar', 'Shot with him if they find him', 'You kept a wounded boy from the barricades in your cellar for a fortnight, and walked him out of the city in a borrowed coat.', 0.1),
        INFORM('✉️ Write to the army about a neighbour', 'Versailles received hundreds of thousands of letters', 'You wrote a letter naming a neighbour who had worn the red sash. The soldiers came for him the next day.', 60),
        HOME('You lay on the floor while the shells went over, and did not look out.'),
      ] },
    ],
    reckon: { communard: { at: 0, title: 'The Courts-Martial', text: 'Forty thousand prisoners are in the camps at Satory and the hulks at Brest. The councils of war are sentencing Communards to death, to the penal colony, or to transportation to New Caledonia.', options: [
      O('london', '🇬🇧 Escape to London', 'The Communard exiles of Soho', 'communard', 0.03, 'You got out on false papers to London, where the exiles argued in Soho and Marx wrote about you.', 'GB'),
      O('geneva', '🇨🇭 Over the border to Switzerland', 'Geneva will take you', 'communard', 0.03, 'You crossed into Switzerland, and waited there for an amnesty.', 'CH'),
      O('stay', '🧱 Stay, and hope they never find your name', 'Satory, then the Pacific', 'communard', 0, 'You stayed in Paris under another name.', undefined, { arrest: 0.4, arrestLog: 'A neighbour\'s letter gave you away. The council of war sentenced you to transportation.', arrestContext: 'the Commune' }),
    ] } },
    informers: { at: 9, persecuted: true, log: 'The amnesty of 1880 has brought the Communards home from New Caledonia and London. The quarter knows now who wrote to Versailles, and nobody will drink with you.' },
  },

  ru1905: {
    where: ['RU', 'UA'], year: 1905, minAge: 15, icon: '❄️', needs: (s) => !hap(s, 'russianRevolution'),
    phases: [
      { at: 0, title: 'Bloody Sunday', text: 'January: Father Gapon is leading the workers of St Petersburg to the Winter Palace with icons, the Tsar\'s portrait and a petition for an eight-hour day. The Guards are drawn up across the squares.', options: [
        O('march', '✝️ Walk with Father Gapon', 'The Guards will fire', 'revolution', 0.15, 'You walked with the icons into the volleys. Hundreds fell in the snow; the people\'s faith in the Tsar died with them.'),
        HELP('🩹 Carry the wounded into the courtyards', 'The Cossacks are riding down the side streets', 'You dragged a stranger with a bullet in his leg into a courtyard, and carried him home on a door.'),
        INFORM('👁️ Tell the factory\'s Okhrana man who organised the strike', 'He pays in roubles', 'You gave the gendarme the names of the strike committee.', 120),
        HOME('You kept working. The foreman wrote down who didn\'t.', '🏠 Stay at the bench', 'The foreman is taking names'),
      ] },
      { at: 0, title: 'The Potemkin', if: region('odesa', 'sevastopol'), text: 'June: the sailors of the battleship Potemkin have mutinied over maggoty meat, thrown their officers overboard and steamed into Odessa harbour, where the dead sailor Vakulenchuk lies on the quay. The city has come down to the port to see — and at night the troops fired into the crowds and the harbour burned.', options: [
        // Approximation: the massacre on the Odessa Steps is Eisenstein's (1925); the real killing was in the port.
        O('ship', '🚢 Row food out to the battleship', 'Under the Cossacks\' eyes', 'revolution', 0.12, 'You rowed bread and water out to the Potemkin. After eleven days she sailed to Romania and surrendered.'),
        HELP('🕯️ Hide a striker from the patrols', 'The port is under martial law', 'A dockworker slept behind your stove for a week until the patrols moved on.'),
        HOME('You kept away from the port.'),
      ] },
      { at: 0, title: 'The October Strike', text: 'A general strike has stopped the railways, the telegraph and the factories from Warsaw to Vladivostok, and there is a Soviet of Workers\' Deputies in St Petersburg. On 17 October the Tsar signed a manifesto promising a Duma and civil liberties — and that same week the Black Hundreds are beating Jews to death in pogroms in Odessa and hundreds of towns.', options: [
        O('strike', '✊ Strike, and elect a deputy to the soviet', 'The police are taking photographs', 'revolution', 0.06, 'You struck with the whole Empire. For a few weeks the newspapers printed what they liked.'),
        HELP('🚪 Hide your Jewish neighbours from the mob', 'The police are watching the pogrom, not stopping it', 'You took the family across the landing into your rooms and put an icon in the window. The mob passed your door.', 0.08),
        O('manifesto', '📜 Take the Manifesto and go back to work', 'The Octobrists: enough reform', 'octobrist', 0, 'You took the Tsar at his word and went back to work.'),
      ] },
      { at: 0, title: 'Presnya', if: region('moscow'), text: 'December: the Moscow Soviet has called an armed rising. The workers of the Presnya district are behind barricades of sleighs and tramcars; the Semyonovsky Guards have come down from St Petersburg by train with artillery.', options: [
        O('fight', '🧱 Fight at the Presnya barricades', 'Artillery, then the firing squads', 'revolution', 0.3, 'You fought at Presnya for nine days. The Guards shelled the mill district and shot the men they took.'),
        HELP('🍲 Feed the fighters and hide one when it ends', 'House searches', 'You fed the barricade from your kitchen, and when it fell you hid a boy from the Prokhorov mill under the floor.', 0.08),
        HOME('You stayed in while the guns fired on Presnya.'),
      ] },
    ],
    reckon: { revolution: { at: 1, title: 'Stolypin\'s Necktie', text: 'Field courts-martial are hanging revolutionaries within days of arrest — the noose has a name now, after the Prime Minister — and punitive trains are moving down the railways. Hundreds of thousands are leaving the Empire every year.', options: [
      O('america', '🇺🇸 Take ship for America', 'Through Hamburg or Libau', 'revolution', 0, 'You crossed the frontier at night and took ship from Hamburg for New York.', 'US'),
      O('swiss', '🇨🇭 Go abroad with the émigrés', 'Geneva, Zurich, Paris: the cafés and the quarrels', 'revolution', 0, 'You went abroad to the émigré colony in Switzerland, to argue and wait.', 'CH'),
      O('underground', '🕵️ Stay in the underground', 'Exile to Siberia if they catch you', 'revolution', 0.05, 'You stayed underground, with false papers and a different flat every month.', undefined, { arrest: 0.3, arrestLog: 'The Okhrana took you in a raid on a printing press.', arrestContext: 'revolutionary activity' }),
      O('quit', '🤐 Give it up', 'Work, family, the Duma', 'revolution', 0, 'You gave it up, and kept your head down for the next twelve years.'),
    ] } },
    informers: { at: 12, persecuted: true, log: 'After the Tsar fell the Okhrana\'s files were thrown open, and the papers are printing the names of its informers. Yours is among them.' },
  },

  mx1910: {
    where: ['MX'], year: 1910, minAge: 15, icon: '🐎',
    // Approximation: the revolution's many fronts are folded into three beats (1910, 1913, 1914).
    phases: [
      { at: 0, title: 'The Plan of San Luis', text: 'Díaz has had himself re-elected an eighth time and jailed his rival. From San Antonio, Francisco Madero has called the country to rise on 20 November; in Chihuahua Pascual Orozco and Pancho Villa have answered, and in Morelos Zapata\'s villagers want their land back from the sugar haciendas.', options: [
        O('maderista', '🐎 Ride with the maderistas', 'The rurales and the federales', 'revolution', 0.15, 'You took a rifle and a horse and rode with the rebels. In May Díaz sailed for Paris.'),
        HELP('🌽 Hide a rebel from the rurales', 'They hang people from telegraph poles', 'A wounded rebel lay in your corn store for a week. Nobody in the village said a word.'),
        INFORM('👁️ Tell the jefe político who has gone to the hills', 'The Porfirian order pays', 'You gave the jefe político the names of the men who had gone to the hills.', 100),
        HOME('You kept your head down and worked the land.'),
      ] },
      { at: 3, title: 'The Tragic Ten Days', text: 'February 1913: ten days of cannon fire in the centre of Mexico City, and then General Huerta has had President Madero arrested and shot "while trying to escape". Carranza and Villa are up in the north, Zapata in the south, and Huerta\'s press gangs are taking men off the streets for the army.', options: [
        O('villa', '🚂 Go north to Villa\'s División del Norte', 'The great battles on the railways', 'revolution', 0.25, 'You rode with the División del Norte, on the trains and the horses, at Torreón and Zacatecas.'),
        O('zapata', '🌽 Join Zapata\'s Liberation Army of the South', '"Land and liberty"', 'revolution', 0.2, 'You fought with the Zapatistas for the land the haciendas had taken.'),
        O('leva', '🪖 Take Huerta\'s pay before the leva takes you', 'The Federal Army', 'federal', 0.15, 'You put on the federal uniform. In 1914 the army you served dissolved under you.', undefined, { if: male }),
        O('north', '🚂 Go north, across the border', 'El Paso and San Antonio are filling up', 'none', 0, 'You crossed into Texas with thousands of others to wait out the war.', 'US'),
        HOME('Armies came and went through the village, each taking the horses. You kept the family alive.'),
      ] },
      { at: 4, title: 'The Convention', text: 'December 1914: Villa and Zapata have ridden into Mexico City together, and sat in the presidential chair for the photographers. Carranza holds Veracruz. Every army takes the horses, the maize and the young men, and the paper money of each is worthless to the next.', options: [
        HELP('🌽 Hide a neighbour\'s son from the press gang', 'Whoever holds the town', 'You hid the neighbour\'s boy in the bread oven when the soldiers came. He is alive because of you.', 0.06),
        O('north', '🚂 Take the family north to Texas', 'The border is open', 'none', 0, 'You took the family north to Texas.', 'US'),
        HOME('You buried the silver and the seed corn and waited for 1915, the year of hunger.'),
      ] },
    ],
    reckon: { federal: { at: 4, log: 'Huerta has fled and the Federal Army has been disbanded at Teoloyucan. You took off the uniform and went home, and did not talk about where you had served.' } },
  },

  cn1911: {
    where: ['CN'], event: 'xinhai', minAge: 15, icon: '🏯',
    phases: [
      { at: 0, title: 'Wuchang', text: 'A bomb went off by accident in a revolutionaries\' hideout in the Russian concession at Hankou, the plotters\' lists were found, and the New Army in Wuchang has mutinied rather than wait to be arrested. Province after province is declaring itself independent of the Qing.', options: [
        O('join', '✂️ Cut off your queue and join the revolutionary army', 'For the Republic', 'republican', 0.15, 'You cut off your queue and joined the revolutionary army.', undefined, { if: male }),
        O('league', '📜 Work for the Revolutionary Alliance', 'Pamphlets, money, messages', 'republican', 0.06, 'You carried messages and money for the Tongmenghui.'),
        HELP('🏮 Hide a Manchu family from the soldiers', 'In Wuchang and Xi\'an bannermen are being killed', 'You hid a Manchu neighbour\'s family behind your shop until the killing stopped. They took Han names afterwards.', 0.08),
        INFORM('👁️ Report the plotters to the yamen', 'The Qing pays, while it lasts', 'You told the magistrate\'s men where the plotters met.', 80),
        HOME('You barred the gate and waited to see who would win.'),
      ] },
      { at: 1, title: 'The Abdication', text: 'February 1912: the boy emperor Puyi has abdicated. Yuan Shikai is President of the Republic, and men with scissors are stopping people in the street to cut off their queues.', options: [
        O('queue', '✂️ Cut off your queue', 'Two hundred and sixty-eight years of it', 'none', 0, 'You let them cut your queue in the street, and felt your neck cold.', undefined, { if: male }),
        O('keep', '🎩 Keep it, coiled under a hat', 'The old dynasty may come back', 'none', 0, 'You coiled your queue under a hat, just in case.', undefined, { if: male }),
        O('suffrage', '🗳️ March with the women for the vote', 'They stormed the Senate in Nanjing in March', 'republican', 0.03, 'You marched with Tang Qunying\'s women for the vote. The new constitution did not give it to you.', undefined, { if: (s) => !male(s) }),
        HOME('You went on as before. The Republic was a name on the newspaper.', '🏠 Carry on as before', ''),
      ] },
    ],
    reckon: { republican: { at: 2, title: 'The Second Revolution', text: 'Song Jiaoren, who won the first elections for the Nationalist Party, has been shot at Shanghai station, and everybody says Yuan Shikai ordered it. Sun Yat-sen\'s "Second Revolution" against Yuan has been crushed in two months.', options: [
      O('japan', '🇯🇵 Go to Japan with Sun Yat-sen', 'Tokyo, and the long wait', 'republican', 0, 'You took ship for Japan with the defeated revolutionaries.', 'JP'),
      O('quiet', '🤐 Go home and keep quiet', 'Yuan wants to be emperor', 'republican', 0.05, 'You went home and kept quiet. Within three years Yuan had made himself emperor, and died.'),
    ] } },
  },

  de1918: {
    where: ['DE'], year: 1918, minAge: 15, icon: '🚩', needs: lostGreatWar,
    phases: [
      { at: 0, title: 'November', text: (s) => `${s.character.regionId === 'kiel' ? 'Here in Kiel the sailors refused to sail out for a last battle, and took the town.' : 'The sailors at Kiel refused to sail out for a last battle, and their red flags have spread from port to city.'} There are workers' and soldiers' councils in every town. On 9 November the Kaiser abdicated; Scheidemann proclaimed a republic from a Reichstag window, and two hours later Liebknecht proclaimed a socialist one from the palace.`, options: [
        O('council', '🚩 Elect a workers\' and soldiers\' council', 'All power to the councils?', 'council', 0.03, 'You stood in the meeting hall and voted for your council. The red flag flew over the town hall.'),
        O('spartacus', '⭐ Join the Spartacus League', 'Liebknecht and Luxemburg: a German October', 'spartacist', 0.05, 'You joined the Spartacists. At New Year they founded the Communist Party of Germany.'),
        O('ebert', '🗳️ Back Ebert and a National Assembly', 'Order, elections, bread', 'majority', 0, 'You backed Ebert\'s Social Democrats: a National Assembly, not a soviet.'),
        HOME('You waited for the men to come home from the front.'),
      ] },
      { at: 1, title: 'Spartacus Week', if: region('berlin'), text: 'January: the Spartacists and the revolutionary shop stewards have occupied the newspaper quarter. Noske has brought in the Freikorps, volunteers from the front with machine guns and flamethrowers. On the fifteenth, Rosa Luxemburg and Karl Liebknecht were murdered by officers and Luxemburg\'s body thrown into the Landwehr Canal.', options: [
        O('vorwaerts', '🧱 Hold the Vorwärts building', 'Mortars and machine guns', 'spartacist', 0.3, 'You held the Vorwärts building until the mortars brought down the front. Men who came out with white flags were shot.'),
        O('freikorps', '💀 Join the Freikorps', 'Against the Reds', 'freikorps', 0.1, 'You put on the steel helmet and went in with the Freikorps.', undefined, { if: male }),
        HELP('🚪 Hide a hunted neighbour', 'House searches all week', 'You hid a neighbour the Freikorps were looking for in your coal cellar.', 0.08),
        INFORM('👁️ Point out a "Spartacist" to the soldiers', 'They have lists, and want more names', 'You pointed out the man from the third floor. They took him to the Eden Hotel.', 60),
        HOME('You stayed indoors through the shooting.'),
      ] },
      { at: 1, title: 'The Soviet Republic', if: region(...BAVARIA), text: 'April: after the murder of Kurt Eisner, Munich has a Bavarian Soviet Republic — first of coffee-house poets, then of communists, with a Red Army. In May the Freikorps and the army are storming the city, and shooting hundreds, many of them prisoners.', options: [
        O('red', '🚩 Fight with the Bavarian Red Army', 'Dachau, then the Freikorps', 'spartacist', 0.3, 'You fought with the Red Army at Dachau and in the streets of Munich.'),
        HELP('🚪 Hide a neighbour from the Freikorps', 'They are shooting people on a denunciation', 'You hid a neighbour in the attic while the Freikorps searched the street.', 0.08),
        INFORM('👁️ Denounce a neighbour as a Red', 'Twenty-one Catholic journeymen were shot on one denunciation', 'You told the soldiers about a neighbour. You did not ask what they did with him.', 60),
        O('austria', '🇦🇹 Get over the border to Austria', '', 'spartacist', 0.03, 'You slipped over the border into Austria.', 'AT', { if: sided('spartacist') }),
        HOME('You kept the shutters closed.'),
      ] },
      { at: 1, title: 'The National Assembly', if: (s) => !['berlin', ...BAVARIA].includes(s.character.regionId), text: 'January: the elections to the National Assembly, which will sit in Weimar, away from the street fighting in Berlin. For the first time, women may vote and stand, and everyone over twenty.', options: [
        O('vote', '🗳️ Vote', 'Social Democrats, the Centre, the Democrats…', 'majority', 0, 'You voted for the National Assembly. Thirty-seven women were elected to it.'),
        O('boycott', '⭐ Boycott it, with the Communists', 'Councils, not parliaments', 'spartacist', 0, 'You stayed away with the Communists. The Assembly met in Weimar without you.'),
      ] },
    ],
    reckon: { spartacist: { at: 1, persecuted: true, log: 'The Freikorps and the political police have your name. Comrades are being shot "while trying to escape"; you keep moving.' } },
  },

  hu1918: {
    where: ['HU'], year: 1918, minAge: 15, icon: '🌼', needs: lostGreatWar,
    phases: [
      { at: 0, title: 'The Aster Revolution', text: 'The end of October: soldiers in Budapest have torn the badges off their caps and put in asters, and Count Károlyi is Prime Minister of an independent Hungary. Tisza, the wartime premier, has been shot in his villa.', options: [
        O('aster', '🌼 Put an aster in your cap', 'A republic, land reform, peace', 'democrat', 0.02, 'You wore the aster and cheered Károlyi from the street.'),
        HOME('You waited for the men to come home from the front.'),
      ] },
      { at: 1, title: 'The Republic of Councils', text: 'March: Béla Kun\'s communists have taken power. The factories, the banks, the shops and the land are nationalised; the "Lenin Boys" in leather coats are shooting hostages; requisition squads are taking grain from the villages; and a Red Army is fighting the Czechs and the Romanians.', options: [
        O('red', '⭐ Join the Hungarian Red Army', 'The northern campaign', 'red', 0.2, 'You fought with the Red Army in Upper Hungary.', undefined, { if: male }),
        O('council', '🚩 Work for a council', 'Commissar of something', 'red', 0.03, 'You sat on a council and signed requisition orders.'),
        HELP('🚪 Hide a neighbour from the Lenin Boys', 'A priest, a landowner\'s son', 'You hid a neighbour the Lenin Boys were looking for.', 0.1),
        O('grain', '🌾 Hand over the grain', 'Better than being shot for hoarding', 'none', 0, 'You handed over the grain to the requisition squad.', undefined, { cost: 120, costLabel: 'Grain requisitioned' }),
        HOME('You kept your head down for a hundred and thirty-three days.'),
      ] },
      { at: 1, title: 'The White Terror', text: 'August: Kun has fled to Vienna, the Romanian army is in Budapest, and Admiral Horthy\'s officer detachments are hunting communists, and Jews, through the villages of Transdanubia.', options: [
        O('vienna', '🇦🇹 Get out to Vienna', 'With the commissars', 'red', 0, 'You got out to Vienna with the defeated Reds.', 'AT', { if: sided('red') }),
        HELP('🚪 Hide a neighbour from the officer detachments', 'They hang people from trees', 'You hid a Jewish neighbour\'s son in the hayloft until the detachment rode on.', 0.1),
        INFORM('👁️ Tell the officers who was a Red', 'They want names', 'You gave the officers the name of a neighbour who had sat on the council.', 60),
        HOME('You stayed inside while the detachments came through.'),
      ] },
    ],
    reckon: { red: { at: 1, persecuted: true, log: 'The Horthy regime is trying the Republic of Councils\' people, and filling the internment camps at Zalaegerszeg and Hajmáskér. You are on a list.' } },
  },

  bo1952: {
    where: ['BO'], year: 1952, minAge: 15, icon: '⛏️',
    phases: [
      { at: 0, title: 'The Ninth of April', text: 'The MNR, cheated of its election victory by a military junta, has risen in La Paz with the police, and the tin miners have come down from the altiplano with dynamite. After three days of fighting the army has surrendered; Víctor Paz Estenssoro is flying home from exile in Buenos Aires.', options: [
        O('mnr', '🧨 Fight with the miners and the MNR militias', 'The army\'s machine guns', 'mnr', 0.15, 'You fought in the streets of La Paz with the miners\' dynamite. The army surrendered on the eleventh.'),
        HELP('🩹 Carry the wounded to the hospital', 'Hundreds are dead', 'You carried the wounded of both sides to the hospital on a door.'),
        O('army', '🪖 Stand with the army', 'The old order, the tin barons', 'army', 0.12, 'You stood with the army and the Rosca of the tin barons. It lost.', undefined, { if: (s) => inUniform(s) || rich(s) }),
        HOME('You stayed indoors while the shooting went on.'),
      ] },
      { at: 1, title: 'Ucureña', text: 'August 1953: the President has come to Ucureña in the Cochabamba valley to sign the agrarian reform. The peasant unions are already taking the haciendas; the pongueaje, unpaid service for the landlord, is abolished. Since last year every adult may vote — women, Indians, and those who cannot read — and the tin mines belong to the state.', options: [
        O('land', '🌾 Take your plot with the union', 'The land is for those who work it', 'mnr', 0.03, 'You took your plot of the hacienda with the sindicato, and a title paper to prove it.', undefined, { if: (s) => !rich(s), stats: { happiness: 8 } }),
        O('lose', '🏚️ Lose the hacienda', 'The peasants are on it already', 'none', 0, 'Your family\'s hacienda was shared out among the peons who had worked it for nothing.', undefined, { if: rich, cost: 2000, costLabel: 'Land lost to the agrarian reform' }),
        O('argentina', '🇦🇷 Leave for Argentina', 'Where the landlords are going', 'none', 0, 'You left for Buenos Aires with what you could sell.', 'AR', { if: rich }),
        HOME('You kept to your work.', '🏠 Keep to your work', ''),
      ] },
    ],
    reckon: { army: { at: 0, log: 'The army has been cut to a shadow and its officers purged; the miners\' and peasants\' militias carry the rifles now. You kept quiet about which side you had been on.' } },
  },

  hu1956: {
    where: ['HU'], year: 1956, minAge: 15, icon: '🇭🇺', needs: sovietBloc,
    phases: [
      { at: 0, title: 'The Twenty-Third of October', text: 'The students marched to the statue of General Bem with sixteen demands. By evening two hundred thousand stood before Parliament, Stalin\'s bronze statue had been sawn off at the boots, and the ÁVH were firing from the Radio building.', options: [
        O('march', '🇭🇺 March, with the red star cut out of the flag', 'The ÁVH are shooting', 'insurgent', 0.1, 'You marched with a flag with a hole in the middle where the star had been.'),
        HELP('🩸 Give blood and carry the wounded', 'The hospitals are overflowing', 'You queued to give blood and helped carry the wounded from the Radio building.'),
        INFORM('👁️ Tell the ÁVH who was in the crowd', 'From your office, or your block', 'You gave the ÁVH man the names from your office.', 80),
        HOME('You stayed home and listened to the shooting.'),
      ] },
      { at: 0, title: 'The Free Days', text: 'Imre Nagy has promised the Soviet troops will leave; the fighting groups of the Corvin Passage have held them off. Workers\' councils run the factories, Soviet books are burning in the street, and at Republic Square the crowd has hanged ÁVH men from the trees.', options: [
        O('guard', '🔫 Join a fighting group of the National Guard', 'The boys of Pest', 'insurgent', 0.1, 'You joined a fighting group with a submachine gun and a tricolour armband.'),
        O('council', '🏭 Sit on your workers\' council', 'The factory belongs to you', 'insurgent', 0.02, 'You were elected to your factory\'s workers\' council.'),
        HELP('🚪 Hide a frightened ÁVH conscript from the crowd', 'He is nineteen', 'You hid a boy in ÁVH uniform in your flat and gave him your son\'s clothes.', 0.05),
        HOME('You queued for bread and read the free newspapers.'),
      ] },
      { at: 0, title: 'The Fourth of November', text: 'At dawn Nagy is on the radio: Soviet troops have attacked the capital. Fifteen divisions are coming. The fighters of Pest are holding out with petrol bombs; the border with Austria is still open, at the bridge at Andau.', options: [
        O('fight', '🔥 Fight on in the streets', 'Tanks', 'insurgent', 0.3, 'You threw petrol bombs at the tanks from the alleys of Pest until the eleventh.'),
        O('austria', '🚶 Walk to Austria over the bridge at Andau', 'Two hundred thousand are going', 'none', 0.03, 'You walked across the marshes and the little bridge at Andau into Austria, with two hundred thousand others.', 'AT'),
        HOME('You sat in the cellar while the tanks went by.'),
      ] },
    ],
    reckon: { insurgent: { at: 1, title: 'The Reprisals', text: 'Kádár\'s government is arresting tens of thousands. The courts are sentencing the young fighters; some two hundred and thirty will hang, Imre Nagy among them. The border wire is back.', persecuted: true, options: [
      O('quiet', '🤐 Lie low and say nothing', 'They have photographs', 'insurgent', 0, 'You kept your head down and said nothing for thirty years.', undefined, { arrest: 0.25, arrestLog: 'They had your photograph from October. You were taken one morning.', arrestContext: 'the counter-revolution' }),
      O('recant', '📝 Make a self-criticism at the factory meeting', 'And keep your job', 'insurgent', 0, 'You stood up at the meeting and called it a counter-revolution. You kept your job.', undefined, { stats: { happiness: -6 } }),
    ] } },
    informers: { at: 1, log: 'The new government remembers who helped it in October. You were given a better flat, and the neighbours stopped talking when you came in.' },
  },

  cz1968: {
    where: ['CZ', 'SK'], year: 1968, minAge: 15, icon: '🇨🇿', needs: sovietBloc,
    phases: [
      { at: 0, title: 'The Two Thousand Words', text: 'Censorship ended in March, and Dubček promises socialism with a human face. In June Ludvík Vaculík\'s manifesto, the Two Thousand Words, is in four papers, asking ordinary people to push reform from below.', options: [
        O('sign', '✍️ Sign the Two Thousand Words', 'Moscow is reading the list', 'reformer', 0, 'You signed it. Tens of thousands did.'),
        O('club', '💬 Join the Club of Committed Non-Party Members', 'The first opposition in twenty years', 'reformer', 0, 'You went to the meetings of the KAN, and spoke your mind in public for the first time.'),
        HOME('You read the papers, which were suddenly interesting.', '📰 Read the papers', ''),
      ] },
      { at: 0, title: 'The Twenty-First of August', text: 'In the night the armies of five Warsaw Pact countries crossed the border. The tanks are on Wenceslas Square; the radio is broadcasting from hiding; Dubček has been flown to Moscow in handcuffs.', options: [
        // Approximation: the East German divisions were held back at the border.
        O('signs', '🪧 Take down the road signs', 'So the tanks get lost', 'reformer', 0.05, 'You took down the road signs and street names, so the tanks drove in circles.'),
        O('argue', '🗣️ Argue with the soldiers', '"Why are you here?"', 'reformer', 0.1, 'You argued with Russian boys on the tanks, who had been told they were stopping a counter-revolution.'),
        O('vienna', '🚂 Leave for Vienna while the border is open', 'Seventy thousand went that autumn', 'none', 0, 'You left for Vienna while the border was still open.', 'AT'),
        INFORM('👁️ Give the "fraternal" liaison the names at work', 'Collaborator', 'You gave the names of the reformers at work to the men who came with the tanks.', 80),
      ] },
      { at: 1, title: 'Jan Palach', text: 'January 1969: a student, Jan Palach, has set himself on fire at the top of Wenceslas Square, against the people\'s resignation. In April Husák replaced Dubček. "Normalisation" has begun.', options: [
        O('funeral', '🕯️ Walk in his funeral procession', 'The secret police are filming', 'reformer', 0, 'You walked behind his coffin through Prague with tens of thousands, in silence.'),
        HOME('You lit a candle in the window.', '🕯️ Light a candle at home', ''),
      ] },
      { at: 2, title: 'The Screening', if: sided('reformer'), text: 'Every Party member and every manager is being asked one question by a screening commission: was the entry of the allied armies in August 1968 fraternal assistance? Hundreds of thousands are being struck off.', options: [
        O('yes', '📝 Say yes', 'And keep your job', 'reformer', 0, 'You said yes. You kept your job, and you never quite looked at yourself the same way.', undefined, { stats: { happiness: -8 } }),
        O('no', '🙅 Say it was an occupation', 'The boiler room, the window-cleaning crew', 'reformer', 0, 'You said it was an occupation. You were sacked, and spent twenty years stoking boilers with philosophers.', undefined, { fired: 'Dismissed in the screenings', persecuted: true }),
      ] },
    ],
    informers: { at: 23, persecuted: true, log: 'The lists of the old StB\'s informers have been published. Your name is on one, and your colleagues have read it.' },
  },

  su1991: {
    where: ['RU'], event: 'sovietCollapse', minAge: 15, icon: '🛡️',
    phases: [
      { at: 0, title: 'The Nineteenth of August', text: (s) => `The hardliners have put Gorbachev under arrest at his dacha in the Crimea. Swan Lake is on every channel. ${s.character.regionId === 'stpetersburg' ? 'In Leningrad the mayor, Sobchak, has called the city to Palace Square.' : 'Tanks are in Moscow, and Yeltsin is standing on one outside the White House.'}`, options: [
        O('barricade', '🛡️ Go to the barricades', 'Three nights; nobody knows if they will storm', 'democrat', 0.04, 'You stood at the barricades for three nights with trolleybuses and umbrellas. Three young men were killed in a tunnel. The tanks turned round.'),
        HELP('🥪 Bring food and blankets to the defenders', 'The grandmothers are feeding the tank crews too', 'You brought sandwiches and blankets to the barricades, and some for the tank crews.', 0.02),
        O('committee', '☭ Back the Emergency Committee', 'Order, the Union', 'gkchp', 0, 'You backed the Emergency Committee. It lasted three days.'),
        HOME('You stayed home and watched Swan Lake.', '📺 Watch Swan Lake', ''),
      ] },
      { at: 0, title: 'December', text: 'The presidents of Russia, Ukraine and Belarus have signed away the Soviet Union in a hunting lodge in the Belovezha Forest. On Christmas Day the red flag came down over the Kremlin. Prices are to be freed in January; the savings in your book at the Savings Bank will be worth almost nothing.', options: [
        O('dollars', '💵 Change what you can into dollars on the street', 'Before it is too late', 'none', 0, 'You changed your roubles for dollars with a man by the metro, and hid them in a book.', undefined, { cost: 40, costLabel: 'Bad street rate' }),
        HELP('🥫 Share with the old woman across the landing', 'Her pension is gone', 'You brought the old woman across the landing soup and bread every week that winter.', 0),
        HOME('You queued, and waited, and did not believe it.', '⏳ Queue, and wait', ''),
      ] },
    ],
    reckon: { gkchp: { at: 0, log: 'The coup leaders are in Matrosskaya Tishina prison. At work, people remember which side you were on in August.' } },
  },

  tn2011: {
    where: ['TN'], year: 2011, minAge: 15, icon: '🇹🇳',
    phases: [
      { at: -1, title: 'Sidi Bouzid', text: 'December: in Sidi Bouzid a fruit-seller, Mohamed Bouazizi, set himself alight after an inspector took his cart. The protests have spread from the interior to the coast, filmed on phones and shown on Al Jazeera; in Kasserine and Thala the police are shooting.', options: [
        O('protest', '✊ Join the protests', 'Live fire in the interior', 'revolution', 0.08, 'You marched with the young unemployed, chanting "Work, freedom, dignity".'),
        HELP('🏠 Take in a cousin from Kasserine', 'The police are hunting the boys there', 'Your cousin from Kasserine slept on your floor while the police searched the town.'),
        INFORM('👁️ Report the agitators to the party cell', 'The RCD and the police', 'You told the party cell who was organising.', 80),
        HOME('You watched it on Al Jazeera with the sound low.'),
      ] },
      { at: 0, title: 'Dégage', text: '14 January: tens of thousands are on the Avenue Bourguiba outside the Interior Ministry, shouting "Dégage!" — get out. By evening Ben Ali has flown to Saudi Arabia, and neighbourhood committees are guarding the streets against the presidential guard\'s militias.', options: [
        O('avenue', '🇹🇳 Go to the Avenue Bourguiba', 'Tear gas', 'revolution', 0.05, 'You stood outside the Interior Ministry and shouted until he went.'),
        HELP('🏏 Guard your street with the neighbourhood committee', 'Sticks and barricades at night', 'You stood guard at the end of your street every night with a stick and the neighbours.', 0.02),
        HOME('You stayed in for the curfew.'),
      ] },
      { at: 0, title: 'The Constituent Assembly', text: 'October: the first free election in Tunisia\'s history, for an assembly to write a constitution. Queues stretch round the schools.', options: [
        O('vote', '🗳️ Vote', 'Ennahda, the Congress for the Republic, Ettakatol…', 'none', 0, 'You queued for hours and voted, with ink on your finger.', undefined, { stats: { happiness: 6 } }),
        HOME('You stayed away from the polls.', '🏠 Stay away', ''),
      ] },
    ],
    informers: { at: 0, log: 'The RCD has been dissolved and its offices ransacked. Somewhere in the papers thrown into the street was your name.' },
  },

  eg2011: {
    where: ['EG'], year: 2011, minAge: 15, icon: '✊',
    phases: [
      { at: 0, title: 'The Twenty-Fifth of January', text: 'Police Day: young people organised on Facebook are marching against police brutality. By Friday the government has cut the internet and the phones, and the police stations are burning.', options: [
        O('march', '✊ March on the Friday of Anger', 'Birdshot and tear gas on the bridges', 'revolution', 0.1, 'You fought your way across the Qasr al-Nil bridge in the tear gas into Tahrir.'),
        HELP('🏏 Guard your street with the popular committee', 'The police have vanished', 'With the police gone, you guarded your street at night with the neighbours and a kitchen knife.', 0.02),
        HOME('You stayed home with the internet cut.'),
      ] },
      { at: 0, title: 'Tahrir Square', text: 'Hundreds of thousands are camped in Tahrir Square demanding Mubarak go. On 2 February men on camels and horses charged the square.', options: [
        O('square', '⛺ Camp in the square', 'Eighteen days', 'revolution', 0.1, 'You slept in Tahrir Square for eighteen days. On the eleventh of February Mubarak resigned.'),
        HELP('🩹 Volunteer at the field hospital in the mosque', 'Stitches and eye drops', 'You bandaged heads at the field hospital in the mosque off the square.'),
        HOME('You watched it on television, and cried when he went.', '📺 Watch it on television', ''),
      ] },
      { at: 1, title: 'The Run-Off', text: 'June 2012: the first free presidential run-off. The Muslim Brotherhood\'s Mohamed Morsi against Ahmed Shafiq, Mubarak\'s last prime minister.', options: [
        O('morsi', '🗳️ Vote for Morsi', 'The Brotherhood', 'none', 0, 'You voted for Morsi. He won with fifty-one per cent.'),
        O('shafiq', '🗳️ Vote for Shafiq', 'Stability', 'none', 0, 'You voted for Shafiq. He lost by a whisker.'),
        HOME('You spoiled your ballot: neither the army nor the Brotherhood.', '✖️ Spoil your ballot', ''),
      ] },
    ],
  },

  ly2011: {
    where: ['LY'], year: 2011, minAge: 15, icon: '🇱🇾',
    phases: [
      { at: 0, title: 'The Seventeenth of February', text: (s) => `${s.character.regionId === 'benghazi' ? 'Benghazi has risen: the Katiba barracks fell after days of fighting, and the old monarchy\'s flag is flying on the courthouse.' : 'Benghazi has risen and the east is free; in Tripoli the protesters in Green Square were shot down.'} On television, Gaddafi promises to hunt the "rats" street by street, house by house.`, options: [
        O('thuwar', '🔫 Join the rebels', 'The thuwar, in pick-ups', 'rebel', 0.2, 'You joined the rebels with a Kalashnikov and a pick-up truck.'),
        HELP('🩹 Hide a wounded protester', 'The Revolutionary Committees are searching hospitals', 'You hid a wounded protester in your house when they searched the hospitals.', 0.1),
        INFORM('👁️ Tell the Revolutionary Committee who marched', 'The Brother Leader pays', 'You told the Revolutionary Committee who had been out on the street.', 120),
        O('loyal', '🟩 Stay loyal to the Jamahiriya', 'Green flags', 'loyalist', 0.05, 'You stayed loyal to the Brother Leader and his green flag.'),
        HOME('You kept the family indoors.'),
      ] },
      { at: 0, title: 'The War', text: 'March: Gaddafi\'s columns reached the edge of Benghazi before French jets stopped them, under a UN resolution; Misrata is under siege. Hundreds of thousands are crossing into Tunisia at Ras Ajdir and into Egypt at Salloum.', options: [
        O('front', '🔫 Go to the front', 'Brega, Ajdabiya, Misrata', 'rebel', 0.25, 'You fought up and down the coast road between Brega and Ajdabiya.'),
        O('tunisia', '🇹🇳 Cross into Tunisia at Ras Ajdir', 'The camps', 'none', 0, 'You crossed into Tunisia with the family and a few bags.', 'TN'),
        HOME('You stayed, and waited for it to end.'),
      ] },
    ],
    reckon: { loyalist: { at: 0, title: 'After Sirte', text: 'Gaddafi has been caught and killed at Sirte. The militias are rounding up the regime\'s people, and whole towns that backed him have been emptied.', persecuted: true, options: [
      O('egypt', '🇪🇬 Get out to Egypt', 'Cairo is full of Libyans', 'loyalist', 0, 'You got out to Cairo.', 'EG'),
      O('stay', '🤐 Stay and keep your head down', 'The militias have lists', 'loyalist', 0.1, 'You kept your head down and burned the green flags.'),
    ] } },
  },

  sy2011: {
    where: ['SY'], year: 2011, minAge: 15, icon: '🇸🇾',
    phases: [
      { at: 0, title: 'Daraa', text: 'March: schoolboys in Daraa were taken and tortured for writing "It\'s your turn, Doctor" on a wall. Every Friday after prayers the protests are bigger and spreading: "Peaceful, peaceful!" — and the security forces are shooting.', options: [
        O('march', '✊ March after Friday prayers', 'Snipers, and the mukhabarat\'s cameras', 'opposition', 0.15, 'You marched out of the mosque with the others, chanting for freedom.', undefined, { arrest: 0.1, arrestLog: 'The mukhabarat took you from the march.', arrestContext: 'the protests' }),
        HELP('🚪 Hide a wanted neighbour', 'They take the whole family', 'You hid a young man from your street whose name was on the checkpoint lists.', 0.1),
        INFORM('👁️ Report the organisers to the mukhabarat', 'Everyone knows someone who does', 'You told the security branch who organised the Friday march.', 120),
        O('rally', '🇸🇾 Go to the loyalist rally', 'With his picture', 'loyalist', 0, 'You carried the President\'s picture in the loyalist rally.'),
        HOME('You stayed home and said nothing on the phone.'),
      ] },
      { at: 0, title: 'The Summer', text: 'Hama has filled its square with half a million; in Ramadan the tanks went into Hama and Deir ez-Zor. Soldiers ordered to shoot are deserting to a new Free Syrian Army.', options: [
        O('defect', '🪖 Desert to the Free Syrian Army', 'Deserters are shot', 'opposition', 0.3, 'You walked away from your unit with your rifle, and joined the Free Syrian Army.', undefined, { if: inUniform }),
        O('protest', '✊ Keep marching', 'The detention cells', 'opposition', 0.2, 'You kept marching every Friday.', undefined, { arrest: 0.2, arrestLog: 'You were taken at a checkpoint and disappeared into the detention cells.', arrestContext: 'the protests' }),
        O('lebanon', '🇱🇧 Take the family over the border to Lebanon', 'Before it gets worse', 'none', 0, 'You took the family over the mountains into Lebanon.', 'LB'),
        HOME('You kept your head down.'),
      ] },
    ],
    reckon: { opposition: { at: 1, title: 'The Wanted List', text: 'The war has come. Your name is at the checkpoints.', persecuted: true, options: [
      O('turkey', '🇹🇷 Get out to Turkey', 'Over the hills by night', 'opposition', 0.05, 'You walked over the hills into Turkey by night.', 'TR'),
      O('stay', '🧱 Stay in the liberated districts', 'Barrel bombs', 'opposition', 0.25, 'You stayed in the besieged districts, under the barrel bombs.'),
    ] } },
  },

  ua2014: {
    where: ['UA'], year: 2014, minAge: 15, icon: '🇺🇦',
    phases: [
      { at: -1, title: 'Euromaidan', text: 'November: the President refused to sign the association agreement with the EU, and students came to the Maidan with blue-and-yellow flags. On the night of the thirtieth the Berkut riot police beat them bloody. Now hundreds of thousands are in the square.', options: [
        O('maidan', '🇺🇦 Go to the Maidan', 'Tents, braziers, the Berkut', 'maidan', 0.05, 'You stood on the Maidan in the snow with half a million people and sang the anthem every hour.'),
        HELP('🍲 Cook and carry supplies', 'Soup, firewood, medicine', 'You brought soup, warm clothes and medicine to the Maidan every night.', 0.01),
        O('titushky', '💵 Take the money to stand at the government rally', 'Two hundred hryvnias a day', 'antimaidan', 0, 'You stood at the government rally for a few hundred hryvnias, and went home early.', undefined, { earn: 25, earnLabel: 'Paid to stand at a rally' }),
        HOME('You kept out of it.'),
      ] },
      { at: 0, title: 'Instytutska Street', text: 'February: the barricades on Hrushevskoho are burning tyres, and the snipers are firing from the roofs above Instytutska Street. A hundred people are dead. On the twenty-second Yanukovych fled to Russia.', options: [
        O('barricade', '🛡️ Go to the barricades', 'Sniper fire', 'maidan', 0.15, 'You carried tyres and paving stones on Instytutska Street under fire.'),
        HELP('🩹 Volunteer at the medical post in the Mykhailivsky monastery', 'The wounded are brought there', 'You helped the medics at the Mykhailivsky monastery while the bells rang all night.', 0.04),
        HOME('You watched it on the stream, and could not sleep.'),
      ] },
      { at: 0, title: 'Spring', text: (s) => `Russian soldiers without insignia have taken Crimea, and in April armed men seized the government buildings in the Donbas. ${['donetsk', 'simferopol', 'sevastopol'].includes(s.character.regionId) ? 'The men with guns are in your town.' : 'Trains from the east are arriving full of families with what they could carry.'}`, options: [
        O('volunteer', '🪖 Join a volunteer battalion', 'The east', 'maidan', 0.25, 'You joined a volunteer battalion and went east.', undefined, { if: (s) => male(s) && s.character.age <= 55 }),
        HELP('🏠 Take in a family from the east', 'They have nowhere to go', 'You took a family from Donetsk into your flat for the summer.', 0, { if: (s) => !['donetsk', 'simferopol', 'sevastopol'].includes(s.character.regionId) }),
        O('leave', '🚆 Leave for Kyiv or Lviv', 'With what you can carry', 'none', 0.02, 'You left your flat with two suitcases and took the train west.', undefined, { if: (s) => ['donetsk', 'simferopol', 'sevastopol'].includes(s.character.regionId), cost: 300, costLabel: 'Everything left behind' }),
        HOME('You stayed, and watched the news.'),
      ] },
    ],
  },
};

/** Russia after October: the civil war, the requisitions, the evacuation of the Crimea (appended to ru1917). */
export const RU_CIVIL_WAR = {
  phases: [
    { at: 1, title: 'Red or White', text: (s) => `The Constituent Assembly has been dispersed, the Czechoslovak Legion has risen along the railway, and the Volunteer Army is gathering officers in the south. ${s.character.countryId === 'UA' ? 'In Ukraine the Germans, the Hetman, the Directorate, Makhno\'s anarchists and the Reds are fighting over every town.' : 'The Red Army is mobilising by decree, and the Cheka is shooting hostages.'}`, options: [
      O('red', '⭐ Join the Red Army', 'The commissars and the Cheka behind you', 'bolshevik', 0.15, 'You joined the Red Army. The future, they said, belonged to you.', undefined, { if: male }),
      O('white', '🦅 Go south to the Whites', 'The Volunteer Army', 'white', 0.15, 'You went south to the Whites, with your father\'s pistol and a forged pass.'),
      HELP('🚪 Hide a hunted neighbour', 'A priest, an officer, a merchant\'s son', 'You hid a neighbour the Cheka were looking for behind the stove, and got him out of town in a cart of firewood.', 0.1),
      INFORM('👁️ Denounce a neighbour to the Cheka', 'His rooms, his bread card', 'You wrote to the Cheka about the former officer on the second floor. You got his rooms.', 100),
      HOME('You kept your head down and your opinions to yourself.'),
    ] },
    { at: 2, title: 'The Requisitions', text: 'War communism: food detachments are taking the grain from the villages at gunpoint, the markets are banned, and in the cities the ration is an eighth of a pound of bread. The "bagmen" ride the train roofs to the villages to swap salt and boots for flour.', options: [
      O('handover', '🌾 Hand over the grain', 'What they ask, and more', 'none', 0, 'You handed over the grain and the cow. The family ate bark and nettles by spring.', undefined, { cost: 150, costLabel: 'Requisitioned', stats: { health: -4 } }),
      O('hide', '🕳️ Bury the grain', 'Hoarders are shot', 'none', 0.12, 'You buried the grain under the barn floor. The detachment did not find it.'),
      O('bag', '🎒 Ride the trains as a bagman', 'Flour for boots; the cordon squads take it', 'none', 0.1, 'You rode the train roofs to the black-earth villages and came back with flour sewn into your coat.'),
      HELP('🍞 Feed the children next door', 'Their father is at the front', 'You shared your bread ration with the children next door.', 0),
    ] },
    { at: 3, title: 'The Crimea', if: sided('white'), text: 'November: the Reds have broken through at Perekop. Wrangel is evacuating the last White army: a hundred and twenty-six ships for Constantinople, crammed to the rails.', options: [
      O('ship', '🚢 Get aboard a ship for Constantinople', 'And on to Paris, Belgrade, Berlin', 'white', 0.03, 'You left on a ship from Sevastopol, and never saw Russia again.', 'TR'),
      O('stay', '🧱 Stay, and trust the amnesty', 'Thousands who stayed will be shot', 'white', 0.3, 'You stayed in the Crimea and registered, as the Reds asked.', undefined, { persecuted: true }),
    ] },
  ],
  reckon: { white: { at: 3, persecuted: true, log: 'The Cheka is going through the registration lists of former Whites. You have changed your name, and your story.' } },
};

/** A neighbour to help and a neighbour to give away, in 1848's June Days and Vienna's October. */
export const EXTRA_1848 = {
  fr1848: [1, [HELP('🕯️ Hide a wounded insurgent from the Guard', 'Shot if they find him', 'You hid a wounded insurgent from the faubourg in your back room until the searches stopped.', 0.08), INFORM('👁️ Point out an insurgent to the Guard', 'Every quarter is being searched', 'You pointed out the man from the next street to the National Guard. He was sent to Algeria.', 40)]],
  at1848: [0, [HELP('🕯️ Hide a student of the Legion', 'Courts-martial', 'You hid a student of the Academic Legion in your attic when the troops came in.', 0.08)]],
};
