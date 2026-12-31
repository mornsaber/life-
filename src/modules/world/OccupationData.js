/**
 * Life under occupation, country by country and year by year: the data for world/Occupation.js.
 * Pure data; no game systems imported.
 *
 * Each occupation:
 *   id, cc: [countries], regions?: [only these], notRegions?: [not these], from, to
 *            (occupied in the years from..to-1; `to` is the year it ended, and the year the
 *            liberation is told),
 *   gate     'axis' (the Second World War, its occupier `by` among this world's Axis; `warOf`:
 *            whose war to read; `pre`: an event that made it before the war began), 'post'
 *            (after an Axis defeat; `of`: the defeated power), 'colony' (the territory is ruled
 *            by `by` in this world), 'soviet' (ruled from Moscow), 'years' (the dates alone).
 *   name, arrive (the first year), papers, curfew, ration, requisition, reprisal, money, black,
 *   informer, billet, labour ([text, who: 'men'|'all', ages]) — the stuff of the generic years;
 *   collab   [{ title, text, pay (a year, today's dollars), grave }] job offers from the occupier;
 *   liberation, reckon: { collab: [text, prison odds, death odds], resist, bystander, flee: [cc, text] },
 *   handover (the end is not freedom, only another occupier), specials, after (specials for
 *   those who lived through it, once it is over).
 *
 * A special: { k, y: [from, to], age: [min, max], gender, regions, p (chance), test (s) => bool,
 *   log: [text, icon, kind], eff: effect, prompt: { icon, title, text, opts: [[id, label, hint, effect, tone]] } }
 * An effect: { t, i, k, stats, earn, spend, c (collaboration), r (resistance), risk: [p, text,
 *   { stats, die, arrest }], move, emigrate, flag, resign, joinCampaign }.
 *
 * Figures are the usual historians' round numbers; "Approximation:" marks the softer ones.
 */

const E = (t, i, k, o = {}) => ({ t, i, k, ...o });

/* The Japanese military's "comfort stations": a small chance for a girl or young woman in an
 * occupied territory, and the long silence after. Approximation: the odds; estimates of the women
 * taken run from twenty thousand to two hundred thousand, most of them Korean. */
const comfort = (years, regions = null) => ({
  k: 'comfort', y: years, age: [14, 22], gender: 'female', p: 0.03, ...(regions ? { regions } : {}),
  eff: E('Soldiers and a local recruiter came for the girls of the street: factory work, they said. It was a "comfort station" behind the lines. You do not speak of what happened there, and you will not for a very long time.', '🥀', 'bad', { stats: { health: -18, happiness: -25, stress: 30 }, flag: 'comfort' }),
});
const testimony = (from, where) => ({
  k: 'testimony', y: [from, 2015], test: (s) => Boolean(s.occupation?.flags?.comfort),
  prompt: {
    icon: '🕊️', title: 'Speaking', text: `${where} A woman who was taken has spoken on television, under her own name. The groups helping the survivors are asking if there are others.`,
    opts: [
      ['testify', '🎙️ Tell your story', 'At last', E('You told it, in front of cameras, to a room full of strangers. The 1993 Kōno Statement acknowledged the army\'s involvement; the apology you wanted never quite came. Every Wednesday the survivors stood outside the Japanese embassy.', '🎙️', 'milestone', { stats: { happiness: 10, stress: -10 } })],
      ['silent', '🤐 Keep it to yourself', 'Your family never knew', E('You kept it to yourself. When the old women on the news spoke, you watched with the sound off.', '🤐', 'info')],
    ],
  },
});

/* ------------------------------------------------------------------ */
/* The Second World War in Europe                                      */
/* ------------------------------------------------------------------ */

const EUROPE = [
  {
    id: 'fr', cc: ['FR'], from: 1940, to: 1944, gate: 'axis', by: 'DE', name: 'the Occupation',
    arrive: 'June 1940: the armistice has cut France in two along the demarcation line. The north and the Atlantic coast are the occupied zone, under the Militärbefehlshaber in Paris; the south is the "free zone" of Marshal Pétain\'s government at Vichy. You need an Ausweis to cross the line, and the clocks are on Berlin time.',
    papers: 'Papers, always papers: the carte d\'identité, the ration cards, the Ausweis for the line. A check at the métro exit, a check at the station, a check at the bridge.',
    curfew: 'The couvre-feu: indoors by midnight, earlier after every attack on a German. The streets are blacked out and silent.',
    money: 'The Reichsmark at twenty francs, set by the victors; France pays the costs of its own occupation, four hundred million francs a day.',
    requisition: 'Requisitioned: bicycles, blankets, the good copper pans, the horse, the car. A receipt in German, never honoured.',
    black: 'The marché noir: butter at ten times the official price, a ham from a cousin in Normandy, the BOF (beurre, œufs, fromage) shopkeepers getting rich.',
    informer: 'Letters of denunciation pour in to the Kommandantur and the prefecture, unsigned, about neighbours who listen to London.',
    billet: 'A German officer has been billeted in your front room. He is correct and polite, he plays the piano, and he would like to talk.',
    reprisal: 'An officer was shot on the métro; the Germans have posted the names of hostages shot in reprisal, communists and Jews from the prisons, on yellow-bordered posters.',
    collab: [
      { title: 'the Organisation Todt', text: 'The Organisation Todt is hiring for the Atlantic Wall: concrete, steel, good wages and extra rations.', pay: 32000 },
      { title: 'the Milice', text: 'Darnand\'s Milice (January 1943) wants men to hunt the maquis and the "terrorists", beside the Gestapo.', pay: 30000, grave: true, minYear: 1943, gender: 'male' },
    ],
    liberation: 'Summer 1944: the landings in Normandy (6 June) and Provence (15 August), the uprising in Paris, and de Gaulle walking down the Champs-Élysées on 26 August. The bells rang all night.',
    reckon: {
      collab: ['The épuration. In 1944 some nine thousand people were killed without a trial; then the courts: about 6,700 death sentences, some 1,500 carried out, and dégradation nationale for tens of thousands more. Your name was on a list.', 0.35, 0.05],
      resist: 'You were in the Resistance. In the autumn of 1944 a great many people discovered they always had been; you had the papers to prove it, and the friends who did not come back.',
      bystander: 'You had survived it, like most of France, by keeping your head down. Afterwards the country told itself it had resisted, and you did not argue.',
      flee: ['ES', 'You went east with the Vichy government to Sigmaringen, then over the Pyrenees to Franco\'s Spain, where nobody asked.'],
    },
    specials: [
      { k: 'south42', y: [1942, 1943], notRegions: ['paris', 'lille', 'brest', 'bordeaux', 'strasbourg', 'verdun', 'morlaix'], age: [8, 99], log: ['11 November 1942: after the landings in North Africa the Germans crossed the demarcation line and occupied the "free zone". In the southeast, around Nice and Digne, the Italians. Vichy rules nothing now.', '🚧', 'warn'] },
      { k: 'malgreNous', y: [1942, 1943], regions: ['strasbourg'], gender: 'male', age: [17, 30], prompt: {
        icon: '🪖', title: 'Malgré-Nous', text: 'Alsace has been annexed in all but name, and since August 1942 its young men are conscripted into the Wehrmacht. Your call-up has come.',
        opts: [
          ['go', '🪖 Report', 'The Eastern Front, most likely', E('You went, against your will: one of the "malgré-nous". The Eastern Front, then the Soviet camp at Tambov.', '🪖', 'bad', { stats: { health: -10, stress: 15 }, risk: [0.15, 'You were killed in Russia in a German uniform.', { die: 'Killed on the Eastern Front as a conscripted Alsatian' }] })],
          ['flee', '🏔️ Escape over the Vosges into France', 'Your family will be deported for it', E('You crossed the mountains at night into France. The Germans moved your parents to a camp in Silesia.', '🏔️', 'warn', { r: 1, stats: { stress: 12 } }), 'danger'],
        ] } },
    ],
  },
  {
    id: 'be', cc: ['BE'], from: 1940, to: 1944, gate: 'axis', by: 'DE', name: 'the German occupation',
    arrive: 'May 1940: eighteen days of war, and King Leopold surrendered and stayed as a prisoner at Laeken while the government went to London. General von Falkenhausen\'s military administration rules from Brussels.',
    papers: 'The identity card with your photograph, the ration stamps, the Ausweis to go out after curfew.',
    curfew: 'The curfew, the blackout, and the trams that stop at ten.',
    money: 'The occupation marks, the Reichskreditkassenscheine, at a rate set to empty the shops.',
    ration: 'Rations at the edge of hunger: 225 grams of bread a day, and the potatoes that never come. Coal is a memory.',
    requisition: 'The Germans took the copper, the church bells of the villages, and half the harvest.',
    black: 'The black market runs Belgium: smuggled butter from the farms, cigarettes, coffee at a week\'s wages a kilo.',
    informer: 'Rexist and VNV neighbours are taking names for the Germans. Breendonk fort, on the road to Antwerp, is where people go and do not come back.',
    labour: ['October 1942: forced labour in Germany for men and unmarried women. Your summons has come.', 'all', [18, 50]],
    reprisal: 'After a sabotage on the railway, hostages were shot at the Tir National.',
    collab: [
      { title: 'the Walloon Legion', text: 'Degrelle\'s Rexists are recruiting for the Légion Wallonie against "Bolshevism" in the East: pay, food, and a uniform.', pay: 22000, grave: true, gender: 'male' },
      { title: 'the German administration', text: 'The German administration needs clerks and drivers who speak both languages. The pay is good and the rations are better.', pay: 28000 },
    ],
    liberation: 'September 1944: the British in Brussels on the 3rd, Antwerp on the 4th. Then, in December, the Ardennes: the Germans came back, and Bastogne was surrounded, before it was over.',
    reckon: {
      collab: ['The repression: some four hundred thousand files opened, more than fifty thousand convicted, and 242 shot. Your civic rights went with your job. Approximation: the counts.', 0.35, 0.02],
      resist: 'You were in the Resistance: the Secret Army, the escape lines that took airmen to Spain, the clandestine press. A medal in 1946, and the funerals of those who got caught.',
      bystander: 'You had come through it. Everyone knew who had sold to the Germans, and who had denounced whom.',
      flee: ['ES', 'You followed Degrelle to Franco\'s Spain, where he lived out his life and so did you.'],
    },
    specials: [
      { k: 'bulge', y: [1944, 1944], regions: ['bastogne'], age: [6, 99], log: ['December 1944: the Germans came back through the Ardennes in the snow. Bastogne was surrounded for a week; "Nuts", said the American general. You spent Christmas in a cellar.', '❄️', 'bad'], eff: E('', '❄️', 'bad', { stats: { stress: 15, health: -4 } }) },
      { k: 'v2', y: [1944, 1944], regions: ['antwerp'], age: [6, 99], log: ['Antwerp was free, and then the V-weapons came: more V-2s fell on Antwerp than on London. One hit the Rex cinema in December, in the middle of a film.', '🚀', 'bad'] },
    ],
  },
  {
    id: 'nl', cc: ['NL'], from: 1940, to: 1945, gate: 'axis', by: 'DE', name: 'the occupation',
    arrive: 'May 1940: Rotterdam bombed, the Queen and the government in London, and Reichskommissar Seyss-Inquart in The Hague.',
    papers: 'The persoonsbewijs, the identity card of 1941 with your photograph and fingerprint, which the resistance forged by the thousand.',
    curfew: 'The spertijd, the curfew: indoors from midnight, then from eight.',
    money: 'The guilder, and the Germans buying up everything with it.',
    ration: 'The distributiebon, a coupon for everything: bread, butter, tobacco, shoes.',
    requisition: 'Bicycles: the Germans took them, a hundred thousand of them. "Give us back our bikes" was shouted at Germans for fifty years.',
    black: 'The zwarte handel: a farmer sells butter at the back door for four times the price.',
    informer: 'There is a bounty on Jews in hiding, seven guilders fifty a head, and the Henneicke column collecting it. Someone on your street is talking to the Sicherheitsdienst.',
    labour: ['The Arbeitseinsatz: young men to work in Germany. Your call has come.', 'men', [18, 35]],
    reprisal: 'After an attack on a German officer, the Silbertanne killings: hostages shot in reprisal, their bodies left in the street.',
    collab: [
      { title: 'the NSB', text: 'Join Mussert\'s NSB and a post opens: the town hall, the food office, the police.', pay: 26000 },
      { title: 'the Landwacht', text: 'The Landwacht, the NSB\'s armed auxiliary, hunts onderduikers and draft-dodgers. They need men.', pay: 22000, grave: true, gender: 'male' },
    ],
    liberation: 'The south was free in the autumn of 1944; the rest waited through the Hunger Winter until 5 May 1945, when the Canadians came, and the food drops before them.',
    reckon: {
      collab: ['The Bijzondere Rechtspleging: more than a hundred thousand arrested in 1945, the NSB members in camps, forty executed. You lost your post and your vote.', 0.4, 0.01],
      resist: 'You were in the verzet. In 1980 the Resistance Memorial Cross; before that, the silence of men who knew what it had cost.',
      bystander: 'You came out of the Hunger Winter thin and alive. The NSB women had their heads shaved in the square; you watched.',
      flee: ['DE', 'You left with the retreating Germans. There was nowhere to go back to.'],
    },
    specials: [],
  },
  {
    id: 'dk', cc: ['DK'], regions: ['copenhagen', 'aarhus', 'aalborg', 'skive'], from: 1940, to: 1945, gate: 'axis', by: 'DE', name: 'the occupation',
    arrive: '9 April 1940: the Germans crossed the border at dawn and the government gave in by breakfast. Denmark keeps its king, its parliament and its police: the "model protectorate".',
    papers: 'Papers at the Øresund ferry and the border; the Germans checking the trains.',
    curfew: 'The blackout curtains, and after August 1943 a curfew.',
    money: 'The krone, and the National Bank lending Germany what it buys.',
    ration: 'Rationing, but a farming country eats: Danes ate better than anyone in occupied Europe.',
    requisition: 'The Wehrmacht took the best buildings, and the bunkers went up along the west coast.',
    black: 'Coffee and tobacco on the black market; the rest you grow.',
    informer: 'The Hipo, the Danish auxiliary police of the Gestapo, is in your district.',
    collab: [
      { title: 'a værnemager', text: 'A German contract: building the coastal bunkers and the airfields. The værnemagere, the "Wehrmacht makers", are getting rich.', pay: 38000 },
      { title: 'the Schalburg Corps', text: 'The Schalburg Corps, Danish Nazis in uniform, wants men.', pay: 22000, grave: true, gender: 'male', minYear: 1943 },
    ],
    liberation: '4 May 1945, evening: the BBC said the Germans in Denmark had surrendered, and everyone put candles in their windows.',
    reckon: {
      collab: ['The retsopgøret: forty-six executed under laws written after the fact, some thirteen thousand convicted. The værnemagere mostly kept their money. Approximation: the counts.', 0.35, 0.01],
      resist: 'You were in the resistance. On liberation night you put on your armband and arrested the Hipo men you had been watching for two years.',
      bystander: 'You lit your candles in the window with everyone else.',
    },
    specials: [
      { k: 'aug43', y: [1943, 1943], age: [14, 99], log: ['29 August 1943: strikes, sabotage, and then the Germans declared martial law. The government resigned rather than sign death sentences. The cooperation was over.', '⚡', 'warn'] },
      { k: 'police44', y: [1944, 1944], test: (s) => /police/i.test(s.career?.job?.professionId ?? ''), eff: E('19 September 1944: the Germans disarmed and arrested the Danish police. You were one of nearly two thousand sent to Buchenwald.', '⛓️', 'bad', { stats: { health: -15, stress: 20 }, resign: 'Arrested with the Danish police', risk: [0.1, 'You died in Buchenwald.', { die: 'Died in Buchenwald after the arrest of the Danish police' }] }) },
    ],
  },
  {
    id: 'no', cc: ['NO'], from: 1940, to: 1945, gate: 'axis', by: 'DE', name: 'the occupation',
    arrive: 'April 1940: two months of war, the King and the government to London, and Reichskommissar Terboven in Oslo. On the radio, Vidkun Quisling.',
    papers: 'The identity card, and the permits to go to the coast.',
    curfew: 'The blackout, and the curfews after every sabotage.',
    money: 'The krone, printed by the Germans to pay for their own occupation.',
    ration: 'Rationing: fish, potatoes, and bread with sawdust in it.',
    requisition: 'Your radio, in August 1941: every set in the country confiscated. And the Germans took the best houses on the fjord.',
    black: 'Coffee, tobacco, and butter from a farm up the valley, for a price.',
    informer: 'Rinnan\'s gang in Trondheim and the Statspolitiet everywhere: Norwegians who inform on Norwegians.',
    labour: ['Arbeidstjenesten: the labour service for young men, which the resistance said to dodge.', 'men', [18, 25]],
    reprisal: 'After a firefight with the resistance, Telavåg was razed, its men sent to Sachsenhausen.',
    collab: [
      { title: 'the Nasjonal Samling', text: 'Join Quisling\'s Nasjonal Samling and a job follows: the town council, the police, a school.', pay: 26000 },
    ],
    liberation: '8 May 1945: the Germans in Norway surrendered without a fight. On 7 June, five years to the day after he left, King Haakon came home.',
    reckon: {
      collab: ['The landssvikoppgjøret: some forty-six thousand Norwegians punished, mostly the NS members, fined and stripped of their rights; Quisling was shot at Akershus in October 1945. Approximation: the count.', 0.4, 0.01],
      resist: 'You were in the home front. On the 17th of May 1945 you marched in the parade.',
      bystander: 'You had kept your head down. Now the NS members were fined, and the women who had been with Germans were shorn.',
    },
    specials: [],
  },
  {
    id: 'lu', cc: ['LU'], from: 1940, to: 1944, gate: 'axis', by: 'DE', name: 'the German occupation',
    arrive: 'May 1940: the Grand Duchess to London, and Gauleiter Gustav Simon in charge. Luxembourg is to become German: French is banned, even "bonjour"; names are Germanised.',
    papers: 'A German identity card; your Christian name Germanised on it.',
    curfew: 'The curfew, and the Gestapo at the Villa Pauly.',
    money: 'The Reichsmark replaced the franc in 1941.',
    ration: 'German ration cards, German rations.',
    informer: 'The Volksdeutsche Bewegung is taking names of those who will not join.',
    collab: [{ title: 'the Volksdeutsche Bewegung', text: 'Join the Volksdeutsche Bewegung and keep your job; every civil servant is being asked.', pay: 26000 }],
    liberation: 'September 1944: the Americans came in, and then in December the Germans came back into the north.',
    reckon: {
      collab: ['After the war the purge: the VdB members tried, the worst shot. Your neighbours did not forget.', 0.35, 0.01],
      resist: 'You had refused, and come through. A medal, and a place at the front of the parade.',
      bystander: 'You came through. In the north, the Battle of the Bulge took the houses that the occupation had not.',
    },
    specials: [
      { k: 'strike42', y: [1942, 1942], age: [14, 99], prompt: {
        icon: '✊', title: 'The Strike', text: '30 August 1942: Gauleiter Simon has announced conscription of Luxembourg\'s young men into the Wehrmacht. Across the country, workers are walking out.',
        opts: [
          ['strike', '✊ Strike', 'Martial law has been declared', E('You struck. Twenty-one strikers were shot; hundreds of families were deported to the east.', '✊', 'warn', { r: 1, stats: { stress: 12 }, risk: [0.05, 'You were taken by the Standgericht.', { arrest: true }] }), 'danger'],
          ['work', '🏭 Go to work', 'Keep your family safe', E('You went to work. The trains were running again in a week.', '🏭', 'info')],
        ] } },
      { k: 'enroles', y: [1942, 1944], gender: 'male', age: [17, 24], prompt: {
        icon: '🪖', title: 'Call-up', text: 'Your call-up to the Wehrmacht has come.',
        opts: [
          ['go', '🪖 Report', 'The Eastern Front', E('You were one of ten thousand Luxembourgers forced into German uniform.', '🪖', 'bad', { stats: { stress: 15 }, risk: [0.25, 'You were killed on the Eastern Front.', { die: 'Killed in Russia as a Luxembourger forced into the Wehrmacht' }] })],
          ['hide', '🕳️ Go into hiding', 'A bunker in the woods, a farmer\'s barn', E('You were a réfractaire: two years in a hole under a barn floor.', '🕳️', 'warn', { r: 1, stats: { stress: 15, health: -5 } }), 'danger'],
        ] } },
    ],
  },
  {
    id: 'pl', cc: ['PL'], notRegions: ['wroclaw', 'szczecin', 'zagan'], from: 1939, to: 1945, gate: 'axis', by: 'DE', name: 'the occupation',
    arrive: 'September 1939: Poland is carved up. The west annexed to the Reich, the east to the Soviet Union, and in between the General Government, run from Kraków\'s Wawel castle by Hans Frank. The universities and secondary schools are closed: Poles are to be labourers.',
    papers: 'The Kennkarte, grey for Poles, and the work card that might keep you off a train to Germany.',
    curfew: 'The godzina policyjna: off the streets by eight, and they shoot.',
    money: 'The "młynarki", the złoty of the Bank Emisyjny, worth less every month.',
    ration: 'The ration cards give a Pole a fraction of what they give a German. The rest is the black market or nothing.',
    requisition: 'The kontyngent: every farm owes the Germans its quota of grain, meat and milk, or the farmer goes to a camp.',
    black: 'The black market is how Warsaw eats: smugglers bringing flour from the country, the "szmugiel" past the gendarmes.',
    informer: 'The szmalcowniki, blackmailers who hunt Jews in hiding and the Poles who hide them, are in every tenement. Hiding a Jew is death, for your whole family, since October 1941.',
    labour: ['The łapanka: the street is sealed at both ends and everyone young enough is loaded on lorries for forced labour in the Reich.', 'all', [15, 45]],
    reprisal: 'Pinned on the wall: a list of a hundred names, shot this morning for one German.',
    collab: [{ title: 'the Blue Police', text: 'The Polish Police of the General Government, the "Blue Police", is hiring: the Germans keep it as their auxiliary.', pay: 18000, grave: true, gender: 'male' }],
    liberation: 'January 1945: the Red Army crossed the Vistula. Warsaw was rubble; the Germans had gone, and the Soviets stayed.',
    reckon: {
      collab: ['The Underground State\'s courts had already sentenced some; now the new courts tried the Blue policemen and the szmalcowniki. You were on a list.', 0.45, 0.04],
      resist: 'You had been in the underground. The new government called the Home Army "reactionary dwarfs" on its posters, and the security police came for its veterans.',
      bystander: 'You had lived. Six million Polish citizens had not, half of them Jews. You came out into a different country.',
    },
    specials: [
      { k: 'volksliste', y: [1941, 1943], regions: ['gdansk', 'poznan', 'katowice', 'lodz', 'bialystok'], age: [16, 70], prompt: {
        icon: '📋', title: 'The Volksliste', text: 'In the lands annexed to the Reich, the Deutsche Volksliste: sign and be classed German, keep your house and your job; and your sons will be called up into the Wehrmacht. Refuse and you may be deported to the General Government, or worse.',
        opts: [
          ['sign', '✍️ Sign', 'In Silesia, most were made to', E('You signed, and were a German on paper. After the war you had to prove you had been forced.', '✍️', 'warn', { c: 1 })],
          ['refuse', '🙅 Refuse', 'Deportation east', E('You refused, and were put out of your house with a suitcase and sent to the General Government.', '🙅', 'bad', { r: 1, stats: { stress: 15, happiness: -6 }, spend: 6000 }), 'danger'],
        ] } },
      { k: 'uprising', y: [1944, 1944], regions: ['warsaw'], age: [8, 99], prompt: {
        icon: '⚔️', title: 'W-Hour', text: '1 August 1944, five in the afternoon: Warsaw has risen. Boys with captured rifles and armbands in the red and white; the Germans have tanks, Stukas and the Dirlewanger brigade.',
        opts: [
          ['fight', '⚔️ Go to the barricades', 'Sixty-three days', E('You fought for sixty-three days, through the sewers from the Old Town to Śródmieście. On 2 October the uprising surrendered.', '⚔️', 'bad', { r: 2, stats: { health: -12, stress: 20 }, risk: [0.25, 'You were killed in the Uprising.', { die: 'Killed in the Warsaw Uprising' }] }), 'danger'],
          ['cellar', '🕯️ Shelter in the cellars', 'Feed the insurgents, carry water', E('Two months in the cellars. In Wola in the first week the SS shot tens of thousands of civilians; you were in another district. In October you were marched out through the transit camp at Pruszków, and the Germans burned the city behind you.', '🕯️', 'bad', { stats: { health: -8, stress: 25 }, risk: [0.1, 'The SS came to your street.', { die: 'Killed in the massacres of civilians in the Warsaw Uprising' }] })],
        ] } },
    ],
  },
  {
    id: 'gr', cc: ['GR'], from: 1941, to: 1944, gate: 'axis', by: 'DE', name: 'the triple occupation',
    arrive: 'April 1941: the swastika on the Acropolis. Greece is carved three ways: the Germans in Athens, Thessaloniki and Crete, the Italians in most of the rest, the Bulgarians in eastern Macedonia and Thrace.',
    papers: 'Papers in Greek, German and Italian, and a pass for each zone.',
    curfew: 'The curfew; the bodies in the streets in the morning.',
    money: 'The drachma, falling and then gone: by 1944 a note for a hundred billion, and a loaf priced in millions.',
    requisition: 'The Germans took the harvest, the olive oil and the ships, and Greece starved.',
    black: 'Gold sovereigns are the only money that means anything now; a house goes for a few tins of oil.',
    informer: 'Hooded informers at the blocko, the round-up of a whole neighbourhood, pointing out the men to be shot.',
    reprisal: 'For every German killed, fifty Greeks: the village burned, the men shot in the square. Kalavryta, December 1943; Distomo, June 1944.',
    collab: [{ title: 'the Security Battalions', text: 'The collaborationist government\'s Security Battalions, armed by the Germans, hunt the left-wing andartes. Pay, food, and a rifle.', pay: 16000, grave: true, gender: 'male', minYear: 1943 }],
    liberation: 'October 1944: the Germans withdrew, and Athens was free on the 12th. In December British tanks were fighting ELAS in the streets of Athens; the civil war came after.',
    reckon: {
      collab: ['There was a reckoning, of a sort. But the right came to power, and many Security Battalion men were taken into the new National Guard. The left was hunted instead.', 0.1, 0.03],
      resist: 'You had been in the resistance; if it was the EAM, that now made you a suspect. In the White Terror of 1945–46 the right-wing bands came for the leftists, and the Security Battalion men who had hunted you wore new uniforms.',
      bystander: 'You had survived the hunger. That was enough.',
    },
    specials: [
      { k: 'bulgar', y: [1941, 1943], regions: ['alexandroupoli'], age: [10, 99], log: ['The Bulgarian zone: Greek schools and newspapers closed, Greek priests expelled, Greek shopkeepers\' licences given to Bulgarian settlers. After the Drama uprising of September 1941, thousands shot.', '🇧🇬', 'bad'] },
      { k: 'resistElas', y: [1942, 1943], age: [16, 50], test: (s) => !s.resistance?.joined?.elas && !s.resistance?.asked?.elas, eff: E('', '⛰️', 'info', { joinCampaign: 'elas' }) },
    ],
  },
  {
    id: 'rs', cc: ['RS', 'ME', 'MK'], from: 1941, to: 1944, gate: 'axis', by: 'DE', warOf: 'RS', name: 'the occupation',
    arrive: 'April 1941: the Kingdom of Yugoslavia lasted eleven days. Serbia is under German military rule, with General Nedić\'s puppet government in Belgrade; Montenegro is Italy\'s, Macedonia Bulgaria\'s.',
    papers: 'The German Ausweis, and a pass to go to the next town.',
    curfew: 'The curfew, and the hanged men in Terazije square.',
    money: 'The Serbian dinar of the occupation; in the Bulgarian zone, the lev.',
    requisition: 'The Germans took the grain and the livestock; the Partisans and the Četniks took what was left.',
    black: 'Nothing to buy and everything for sale.',
    informer: 'The Special Police of Belgrade, the Gestapo\'s Serbs.',
    reprisal: 'The order of October 1941: a hundred hostages for every German killed, fifty for every one wounded. At Kragujevac, thousands shot in a day, schoolboys among them.',
    collab: [{ title: 'the Serbian State Guard', text: 'Nedić\'s Serbian State Guard is hiring: order, food, and a uniform under the Germans.', pay: 14000, grave: true, gender: 'male' }],
    liberation: 'October 1944: the Partisans and the Red Army took Belgrade. Tito\'s state was born, and it had a long list.',
    reckon: {
      collab: ['OZNA, the new secret police, had your name. In 1945 there were mass shootings without trial; Mihailović himself was tried and shot in July 1946.', 0.4, 0.15],
      resist: 'You were a Partisan. In the new Yugoslavia that was everything: the badge, the pension, the job.',
      bystander: 'You had kept out of it, as far as anyone could.',
    },
    specials: [
      { k: 'kragujevac', y: [1941, 1941], regions: ['kragujevac'], age: [8, 99], log: ['21 October 1941: the Germans took the men and the boys of Kragujevac, the schoolboys from their classrooms, and shot them in the fields at Šumarice. You knew so many of the names.', '🕯️', 'bad'], eff: E('', '🕯️', 'bad', { stats: { stress: 20, happiness: -10 } }) },
      { k: 'twoArmies', y: [1941, 1943], age: [16, 45], test: (s) => !s.resistance?.joined?.partisans, prompt: {
        icon: '⛰️', title: 'Two Armies', text: 'Two armies in the hills, and both want you. Tito\'s Partisans, communists, fighting the Germans whatever the reprisals; Mihailović\'s Četniks, royalists, waiting for the Allies, and fighting the Partisans.',
        opts: [
          ['partisans', '⭐ The Partisans', 'The Sutjeska, typhus, the winter marches', E('You went to the Partisans.', '⭐', 'warn', { r: 2, joined: 'partisans', stats: { stress: 15 }, risk: [0.15, 'You were killed in an offensive.', { die: 'Killed fighting with the Partisans' }] }), 'danger'],
          ['chetniks', '👑 The Četniks', 'For King and Fatherland', E('You went with the Četniks. By 1943 some of their commanders were dealing with the Italians and the Germans against the Partisans; the Allies dropped Mihailović for Tito.', '👑', 'warn', { r: 1, c: 1, flag: 'chetnik', stats: { stress: 12 } }), 'danger'],
          ['no', '🏠 Neither', 'If they let you', E('You stayed in the village, and fed whichever army came.', '🏠', 'info')],
        ] } },
    ],
  },
  {
    id: 'ndh', cc: ['HR', 'BA'], from: 1941, to: 1945, gate: 'axis', by: 'DE', warOf: 'RS', name: 'the Independent State of Croatia',
    arrive: 'April 1941: Pavelić\'s Ustaše rule the "Independent State of Croatia", Croatia and Bosnia under German and Italian protection. They have begun killing Serbs, Jews and Roma; Jasenovac is a word people whisper.',
    papers: 'The NDH identity card, and the Ustaše checkpoints that read your name for your faith.',
    curfew: 'The curfew in Zagreb and Sarajevo.',
    money: 'The kuna of the NDH.',
    requisition: 'The Ustaše requisitions, then the Partisans\', then the Germans\'.',
    informer: 'The Ustaše Surveillance Service keeps files on everyone.',
    reprisal: 'A village burned for feeding the Partisans; another for feeding the Četniks.',
    collab: [{ title: 'the Home Guard', text: 'Your call-up to the Domobranstvo, the NDH Home Guard: conscripts, mostly unwilling, beside the Ustaše militia.', pay: 9000, gender: 'male' }],
    liberation: 'May 1945: the Partisans took Zagreb. The NDH\'s soldiers and the civilians who fled with them made for the British in Austria, and were sent back from Bleiburg.',
    reckon: {
      collab: ['Bleiburg, and the death marches after: tens of thousands of NDH soldiers and civilians handed back to the Partisans and shot. Approximation: the numbers are still argued over.', 0.3, 0.25],
      resist: 'You were a Partisan, and the new Yugoslavia was yours.',
      bystander: 'You were alive, which in the NDH was a kind of victory.',
    },
    specials: [],
  },
  {
    id: 'si', cc: ['SI'], from: 1941, to: 1945, gate: 'axis', by: 'DE', warOf: 'RS', name: 'the partition',
    arrive: 'April 1941: Slovenia divided. Ljubljana and the south to Italy as a province; Maribor and the north annexed to the Reich, to be Germanised, its priests and teachers deported.',
    papers: 'An Italian pass in Ljubljana, a German one in Maribor.',
    curfew: 'In February 1942 the Italians ringed Ljubljana in barbed wire, thirty kilometres of it, with checkpoints at every road.',
    money: 'The lira in the south, the Reichsmark in the north.',
    informer: 'The Village Guards and later the Home Guard, Slovenes armed against the Partisans.',
    reprisal: 'Hostages shot at Begunje; the Italian camp on the island of Rab, where people starved.',
    collab: [{ title: 'the Slovene Home Guard', text: 'The Domobranci, the Slovene Home Guard, raised by the Germans against the Partisans, wants men.', pay: 9000, grave: true, gender: 'male', minYear: 1943 }],
    liberation: 'May 1945: the Partisans in Ljubljana.',
    reckon: {
      collab: ['The British sent the Home Guard back from Carinthia, and they were shot at Kočevski Rog. Their families did not speak of it until 1990.', 0.3, 0.3],
      resist: 'You were in the Liberation Front. Its veterans ran the country for forty years.',
      bystander: 'You came through. The pits in the Kočevje forest were not spoken of.',
    },
    specials: [],
  },
  {
    id: 'cz', cc: ['CZ'], from: 1939, to: 1945, gate: 'axis', by: 'DE', pre: 'fascismDE', name: 'the Protectorate',
    arrive: '15 March 1939: the Germans marched into Prague through the snow. Bohemia and Moravia are the Reich\'s Protectorate; Slovakia is a separate state under Tiso.',
    papers: 'The Protectorate identity card, bilingual, German first.',
    curfew: 'The curfew, and the loudspeakers reading out the names of the executed.',
    money: 'The Protectorate koruna, ten to the Reichsmark.',
    ration: 'Ration cards, and the Czechs\' rations always below the Germans\'.',
    black: 'A pig slaughtered in secret in the country, for a price that would buy a car before the war.',
    informer: 'The Gestapo at the Petschek Palace has informers in every factory.',
    labour: ['The Totaleinsatz: everyone born from 1921 to 1924 sent to work in the Reich.', 'all', [17, 23]],
    reprisal: 'November 1939: students shot and the universities closed; then Heydrich, "the Butcher of Prague", from September 1941.',
    collab: [{ title: 'the Kuratorium', text: 'Moravec\'s Kuratorium for the Education of Youth, to raise the young in the Reich\'s spirit, needs instructors.', pay: 20000 }],
    liberation: 'May 1945: Prague rose on the 5th, the Red Army came on the 9th, and Patton\'s Americans had stopped at Plzeň.',
    reckon: {
      collab: ['The Great Retribution Decree: the extraordinary people\'s courts sentenced hundreds to death, carried out within hours; the "small decree" for offences against national honour meant a fine or a year in jail. Approximation: the counts.', 0.35, 0.03],
      resist: 'You had been in the resistance. In 1948 the communists began arresting the non-communist ones.',
      bystander: 'You had come through. Now the Germans of the Sudetenland were driven out, three million of them, with the same violence.',
    },
    specials: [
      { k: 'lidice', y: [1942, 1942], age: [10, 99], prompt: {
        icon: '🕯️', title: 'Heydrichiáda', text: '27 May 1942: Heydrich has been ambushed in his Mercedes at a bend in Libeň by parachutists from London. He died on 4 June. Martial law: the radio reads names of the shot every evening. On 10 June the Germans wiped out the village of Lidice: the men shot, the women to Ravensbrück, most of the children gassed. A form has come round for everyone to declare loyalty, and a reward of ten million crowns for the assassins.',
        opts: [
          ['quiet', '🤐 Sign the declaration and keep quiet', 'Everyone did', E('You signed, and you kept your eyes down for a year.', '🤐', 'info', { stats: { stress: 10 } })],
          ['hide', '🏚️ Shelter one of the families helping the parachutists', 'Whole families were shot for it', E('For a week a man slept in your cellar. The parachutists died in the crypt of the church in Resslova Street on 18 June.', '🏚️', 'warn', { r: 2, stats: { stress: 20 }, risk: [0.3, 'You were betrayed.', { die: 'Shot at Kobylisy in the reprisals for Heydrich\'s assassination' }] }), 'danger'],
          ['inform', '💰 Go to the Gestapo with what you know', 'Karel Čurda did, for the money', E('You went to the Petschek Palace with a name. You never spent the money with a quiet heart.', '💰', 'bad', { c: 3, earn: 20000 })],
        ] } },
      { k: 'pragueUprising', y: [1945, 1945], regions: ['prague'], age: [14, 70], prompt: {
        icon: '⚔️', title: 'The Prague Uprising', text: '5 May 1945: the radio is calling, "Calling all Czechs!" Barricades in the streets, paving stones and trams.',
        opts: [
          ['fight', '⚔️ To the barricades', 'Four days', E('You held a barricade in Vinohrady for four days, until the Soviet tanks came on the 9th.', '⚔️', 'good', { r: 1, risk: [0.08, 'You were killed on the barricades.', { die: 'Killed in the Prague Uprising' }] }), 'danger'],
          ['home', '🏠 Stay indoors', 'It is nearly over', E('You stayed indoors and listened to it.', '🏠', 'info')],
        ] } },
    ],
  },
  {
    id: 'ci', cc: ['JE', 'GG'], from: 1940, to: 1945, gate: 'axis', by: 'DE', warOf: 'GB', name: 'the Occupation',
    arrive: '30 June 1940: the Germans landed on the only British soil they would ever occupy. The Bailiff stays, and governs under the Feldkommandantur; the island is to be a model of a gentle occupation.',
    papers: 'Registration cards with your photograph, from 1941.',
    curfew: 'The curfew, and the clocks on German time.',
    money: 'Reichsmarks, at a rate the Germans set.',
    ration: 'The rations dwindle: bramble-leaf tea, carrageen moss, sugar-beet syrup.',
    requisition: 'The Germans requisitioned the hotels, the cars and the bicycles.',
    black: 'A rabbit or a pound of butter from a farmer for a pound sterling, if you had one.',
    informer: 'Anonymous letters to the Feldkommandantur: a neighbour with a radio, a neighbour with a pig.',
    billet: 'Two German soldiers billeted in your spare room. They are young and homesick, and one shows you photographs of his children.',
    collab: [{ title: 'work for the Germans', text: 'The Germans are paying well for local men to work on the fortifications and in their offices. A lot of people have no other job.', pay: 24000 }],
    liberation: '9 May 1945: HMS Bulldog in the harbour. The island went mad with joy.',
    reckon: {
      collab: ['There were no collaboration trials in the islands, in the end. But people remembered, and the women called "Jerry-bags" were spat at in the street.', 0, 0],
      resist: 'You had defied them in the small ways the islands could. People remembered that too.',
      bystander: 'You had come through it, thinner. The islands did not talk about the occupation for a long time.',
    },
    specials: [],
  },
];

/* ------------------------------------------------------------------ */
/* The Japanese occupations                                            */
/* ------------------------------------------------------------------ */

const JP_RECKON_BYSTANDER = 'You had come through three and a half years of it. "Three years and eight months", people called it afterwards, as if the dates could hold it.';
const ASIA = [
  {
    id: 'kr', cc: ['KR', 'KP'], from: 1938, to: 1945, gate: 'colony', by: 'JP', name: 'Japanese rule',
    arrive: 'The war in China has come to Korea: the "imperial subjects" policy. Korean is out of the schools (1938), every family must bow at a Shinto shrine, and from 1940 take a Japanese name.',
    papers: 'Your koseki, the family register, now with a Japanese name in it.',
    curfew: 'The police box at the end of the street, and the patrol at night.',
    money: 'The Bank of Chōsen yen.',
    ration: 'Rice goes to Japan; Koreans eat millet and barley from Manchuria, and line up for it.',
    requisition: 'The metal drive: the brass bowls and the spoons, for the war.',
    black: 'Rice at the back door, at ten times the official price.',
    informer: 'The Korean police under the Japanese are the worst, people say; they know the language and the families.',
    labour: ['The labour draft: men to the mines of Kyūshū and Sakhalin, to the docks and the airfields.', 'men', [17, 40]],
    collab: [{ title: 'the Government-General', text: 'A post in the Government-General, or the police: a Korean who speaks good Japanese can go far.', pay: 22000, grave: true }],
    liberation: '15 August 1945: the Emperor\'s voice on the radio, and the next day Korea in the streets shouting "Mansei!" Gwangbok, the light restored. Then the Americans in the south and the Soviets in the north, at the 38th parallel.',
    reckon: {
      collab: ['Chinilpa, they called you: pro-Japanese. But the American military government kept the colonial police and officials, because it needed them, and the Special Committee on anti-national acts of 1948 was dissolved within a year, its cases dropped. You kept your post.', 0.05, 0],
      resist: 'You had resisted. Some of the men who had hunted you were still in the police.',
      bystander: 'Thirty-five years were over. You took your own name back.',
    },
    specials: [comfort([1938, 1944])],
    after: [testimony(1991, 'August 1991: Kim Hak-sun has told the world what was done to her.'), { k: 'act2005', y: [2005, 2010], test: (s) => Boolean(s.occupation?.served?.kr), log: ['2005: the Special Act to redeem the property of pro-Japanese collaborators. A commission published lists of names, a thousand of them. Your family\'s name was in the newspaper.', '📜', 'bad'] }],
  },
  {
    id: 'mk', cc: ['CN'], regions: ['changchun', 'dalian'], from: 1932, to: 1945, gate: 'axis', by: 'JP', warOf: 'CN', pre: 'militarismJP', name: 'Manchukuo',
    arrive: '1932: the Kwantung Army has made Manchuria a state, Manchukuo, with the last Qing emperor, Puyi, on its throne at Hsinking (Changchun). Japanese "pioneer" settlers are being given Chinese farmland. Approximation: Dalian was the Kwantung Leased Territory, ruled by Japan directly since 1905.',
    papers: 'The Manchukuo resident certificate, and the "concordia of five races" on every poster.',
    curfew: 'The Kenpeitai and the Manchukuo police at night.',
    money: 'The Manchukuo yuan of the Central Bank of Manchou.',
    ration: 'Rice is for Japanese; Chinese are forbidden it, and eat sorghum.',
    requisition: 'The pioneer settlers took the land; the farmers were paid a fraction, and moved.',
    informer: 'In the north, at Pingfang near Harbin, there is a unit of the army no one may go near: "a water purification plant". The people taken there do not come back.',
    labour: ['Labour drafts for the mines at Fushun and the fortresses on the Soviet border.', 'men', [16, 45]],
    collab: [{ title: 'the Manchukuo government', text: 'The Manchukuo civil service needs Chinese clerks who read Japanese. The pay is good; the posters say "harmony".', pay: 20000 }],
    liberation: 'August 1945: the Soviets came in on the 9th, and in a week Manchukuo was gone. The Japanese settlers fled south, leaving children with Chinese families.',
    reckon: {
      collab: ['Hanjian: traitor. The Nationalists tried the officials of Manchukuo, and later the communists found the rest.', 0.4, 0.05],
      resist: 'You had been with the anti-Japanese guerrillas in the hills. The new China honoured them.',
      bystander: 'Fourteen years were over. The Soviet army took the factories with it when it left.',
    },
    specials: [comfort([1937, 1944])],
    after: [testimony(1992, 'From Korea, then from China and the Philippines:')],
  },
  {
    id: 'cn', cc: ['CN'], regions: ['beijing', 'shanghai', 'guangzhou', 'wuhan', 'hangzhou', 'qingdao', 'weihai'], from: 1938, to: 1945, gate: 'axis', by: 'JP', warOf: 'CN', name: 'the Japanese occupation',
    arrive: 'The city has fallen to the Japanese. The Nationalist government has retreated to Chongqing; here there are puppet authorities, and from 1940 Wang Jingwei\'s "Reorganized National Government" in Nanjing.',
    papers: 'The "good citizen" certificate, and a bow to the Japanese sentry at every gate.',
    curfew: 'The curfew, and the barbed-wire barricades that close a district for a search.',
    money: 'The puppet Central Reserve Bank\'s notes, and Japanese military scrip.',
    ration: 'Rice by ration card, when there is rice.',
    black: 'Everything is on the black market, at prices that change by the hour.',
    informer: 'The Kenpeitai\'s informers, and the puppet police.',
    reprisal: 'A sentry was shot; the whole street was sealed for a week.',
    collab: [{ title: 'the Wang Jingwei government', text: 'A post with the Reorganized National Government: Wang Jingwei says peace with Japan saves China.', pay: 20000, grave: true }],
    liberation: 'August 1945: Japan surrendered, and the Nationalists flew back in, with the Americans\' help.',
    reckon: {
      collab: ['The hanjian trials: Wang Jingwei had died in 1944, but his ministers were tried, and some shot. You were a small fish, but the net was wide.', 0.4, 0.05],
      resist: 'You had worked for the underground. In the civil war that came after, it mattered whose underground.',
      bystander: 'Eight years were over, and the civil war began.',
    },
    specials: [comfort([1938, 1944])],
    after: [testimony(1992, 'From Korea, then from China and the Philippines:')],
  },
  {
    id: 'ph', cc: ['PH'], from: 1942, to: 1945, gate: 'axis', by: 'JP', warOf: 'US', name: 'the Japanese occupation',
    arrive: 'January 1942: the Japanese in Manila, MacArthur gone to Australia, the Commonwealth government to Washington. In October 1943 Japan grants a "Second Republic" under José P. Laurel.',
    papers: 'The residence certificate, and bowing to every Japanese sentry, or a slap.',
    curfew: 'The curfew, and the Kempeitai at Fort Santiago.',
    money: 'The "Mickey Mouse money", Japanese invasion pesos: by 1944 a bag of it for a bag of rice.',
    ration: 'Rice by ration from the BIBA, and camote and kangkong from the yard.',
    requisition: 'The Japanese took the rice, the cars, the carabaos.',
    black: 'The buy-and-sell: everyone is trading something, Mickey Mouse money in bales.',
    informer: 'The zona: a whole district rounded up, the men paraded in front of a hooded Filipino informer who nods, and the men he nods at disappear into Fort Santiago.',
    reprisal: 'The guerrillas ambushed a patrol; the next day the Japanese burned the barrio.',
    collab: [
      { title: 'the Second Republic', text: 'A post in Laurel\'s government, or in the KALIBAPI, the only party allowed.', pay: 18000 },
      { title: 'the Makapili', text: 'The Makapili, armed Filipinos fighting beside the Japanese, is recruiting.', pay: 12000, grave: true, gender: 'male', minYear: 1944 },
    ],
    liberation: 'MacArthur came back at Leyte in October 1944. In February 1945 the battle for Manila killed perhaps a hundred thousand civilians and left it the most destroyed Allied city after Warsaw.',
    reckon: {
      collab: ['The People\'s Court tried the collaborators in 1945 and 1946. Then in January 1948 President Roxas, who had served in Laurel\'s government himself, amnestied the political ones.', 0.2, 0.02],
      resist: 'You had been with the guerrillas. Your name went on the list for back pay from the Americans; you are still waiting.',
      bystander: JP_RECKON_BYSTANDER,
    },
    specials: [
      comfort([1942, 1944]),
      { k: 'manila', y: [1945, 1945], regions: ['manila'], age: [4, 99], log: ['February 1945: the battle for Manila. The Japanese marines would not surrender the city; they killed civilians in the churches and the hospitals of Intramuros, and the American artillery did the rest.', '🔥', 'bad'], eff: E('', '🔥', 'bad', { stats: { stress: 20 }, risk: [0.06, 'You were killed in the battle for Manila.', { die: 'Killed in the battle for Manila, 1945' }] }) },
    ],
    after: [testimony(1992, 'September 1992: Maria Rosa Henson has spoken on the radio in Manila.')],
  },
  {
    id: 'id', cc: ['ID'], from: 1942, to: 1945, gate: 'axis', by: 'JP', warOf: 'NL', name: 'the Japanese occupation',
    arrive: 'March 1942: the Dutch surrendered at Kalijati after a week. The Japanese came as "liberators": Sukarno is released, the red-and-white flag allowed, the Dutch put behind barbed wire.',
    papers: 'Registration with the Japanese, and the bow towards Tokyo every morning.',
    curfew: 'The curfew and the blackout.',
    money: 'Japanese invasion guilders.',
    requisition: 'The rice quotas: every village must deliver to the Japanese, and the villages go hungry.',
    black: 'Rice and cloth on the black market; people wear sacking.',
    informer: 'The Kenpeitai has its informers in every kampung.',
    labour: ['The romusha: "labour soldiers". Men are taken from every village for the railways, the airfields and the mines, to Sumatra, to Siam and Burma. Many never come home.', 'men', [16, 45]],
    collab: [{ title: 'PETA', text: 'PETA, the Defenders of the Homeland, a volunteer army trained by the Japanese, Indonesian officers in Indonesian uniform. Some say it is Japan\'s army; some say it is the army of a free Indonesia.', pay: 9000, gender: 'male', minYear: 1943 }],
    liberation: '17 August 1945: two days after Japan surrendered, Sukarno and Hatta proclaimed independence. Then the British came, and the Dutch behind them.',
    reckon: {
      collab: ['PETA\'s officers became the army of the Republic: Sudirman, the commander, was one of them. In the Revolusi, nobody called you a collaborator.', 0, 0],
      resist: 'You had resisted the Japanese; now the Republic needed you against the Dutch.',
      bystander: JP_RECKON_BYSTANDER,
    },
    specials: [
      comfort([1942, 1944]),
      { k: 'interned', y: [1942, 1942], age: [0, 99], test: (s) => ['NL', 'GB', 'US', 'AU'].includes(s.migration?.birthCountry) || s.occupation?.group === 'white', eff: E('All Europeans into the camps: Tjideng in Batavia, the Banyu Biru, the men separated from the women and children. A hundred thousand civilians, three and a half years of hunger and roll calls.', '⛓️', 'bad', { stats: { health: -20, stress: 25 }, flag: 'interned', risk: [0.12, 'You died in the camp.', { die: 'Died in a Japanese civilian internment camp in Java' }] }) },
      { k: 'famine', y: [1944, 1944], age: [0, 99], log: ['The rice requisitions brought famine to Java in 1944 and 1945. Approximation: the toll is uncertain, perhaps in the millions across the island.', '🍚', 'bad'], eff: E('', '🍚', 'bad', { stats: { health: -10 } }) },
    ],
    after: [testimony(1992, 'From Korea, the Philippines and then the Indies:')],
  },
  {
    id: 'my', cc: ['MY', 'SG'], from: 1942, to: 1945, gate: 'axis', by: 'JP', warOf: 'GB', name: 'the Japanese occupation',
    arrive: 'February 1942: Singapore has surrendered. Malaya is Malai, Singapore is Syonan-to, "Light of the South". The Chinese are being screened at checkpoints; the Kempeitai rules.',
    papers: 'The "Peace Living Certificate" stamped on your arm or your shirt at the screening, and the residence pass.',
    curfew: 'The curfew, and the heads on poles at the bridge as a warning.',
    money: 'The banana money: Japanese dollars with a banana tree on the ten, printed without end.',
    ration: 'Rice by ration, then tapioca, sweet potato and more tapioca.',
    requisition: 'The "gift" of fifty million dollars that the Chinese community was made to raise for the Emperor in 1942.',
    black: 'The black market at Sago Lane, priced in banana money by the kati.',
    informer: 'The Kempeitai\'s informers; the hooded man at the screening who points.',
    labour: ['The Japanese are taking labourers for the railway in Siam: good pay, they say. Tens of thousands went from Malaya; many died.', 'men', [16, 45]],
    collab: [{ title: 'the Japanese administration', text: 'The Japanese administration needs clerks, interpreters and police. Learn Nippon-go, and you eat.', pay: 18000 }],
    liberation: 'September 1945: the British came back, and on 12 September the Japanese signed their surrender in the Municipal Building.',
    reckon: {
      collab: ['In the weeks before the British came the MPAJA, the communist guerrillas, came out of the jungle and settled scores with informers and collaborators. Then the war-crimes trials.', 0.1, 0.08],
      resist: 'You had been with the MPAJA. The British gave you a medal in the victory parade of 1946, and two years later called your comrades bandits.',
      bystander: JP_RECKON_BYSTANDER,
    },
    specials: [
      comfort([1942, 1944]),
      { k: 'changi', y: [1942, 1942], age: [0, 99], test: (s) => ['GB', 'AU', 'NL', 'US'].includes(s.migration?.birthCountry), eff: E('All Allied civilians marched into Changi Prison: three and a half years behind its walls, hungry, with the Double Tenth arrests of 1943.', '⛓️', 'bad', { stats: { health: -18, stress: 25 }, resign: 'Interned at Changi', risk: [0.08, 'You died in Changi.', { die: 'Died interned in Changi Prison' }] }) },
      { k: 'ina', y: [1942, 1943], age: [18, 40], gender: 'male', test: (s) => s.occupation?.group === 'indian', prompt: {
        icon: '🇮🇳', title: 'The Indian National Army', text: 'Subhas Chandra Bose has come to Singapore: "Give me blood, and I will give you freedom." The Indian National Army, with Japanese guns, to march on Delhi.',
        opts: [
          ['join', '🇮🇳 Join the INA', 'Imphal, and the monsoon', E('You joined the INA and went to Burma. Imphal failed; you walked back through the monsoon.', '🇮🇳', 'warn', { stats: { health: -10, stress: 15 }, flag: 'ina', risk: [0.15, 'You died on the retreat from Imphal.', { die: 'Died with the Indian National Army in Burma' }] })],
          ['no', '🏠 Stay with your family', '', E('You stayed.', '🏠', 'info')],
        ] } },
    ],
    after: [testimony(1992, 'From Korea and the Philippines:')],
  },
  {
    id: 'hk', cc: ['HK'], from: 1942, to: 1945, gate: 'axis', by: 'JP', warOf: 'GB', name: 'the Japanese occupation',
    arrive: 'Christmas Day 1941, "Black Christmas": the Governor surrendered at the Peninsula Hotel. Hong Kong is the Captured Territory, run by a Japanese Governor-General. Food is short, and the Japanese want fewer mouths.',
    papers: 'The residence permit; without one, you are put on a boat to the mainland.',
    curfew: 'The curfew and the sentries on every corner.',
    money: 'The military yen: the Hong Kong dollar forced out at two, then four, to one.',
    ration: 'Rice by ration card, six taels a day, then less.',
    requisition: 'The Japanese took the houses on the Peak and the cars.',
    black: 'The black market in rice, at prices that ruin families.',
    informer: 'The Kempeitai in the old Supreme Court building.',
    collab: [{ title: 'the Japanese administration', text: 'The district bureaux of the Japanese administration need Chinese staff.', pay: 18000 }],
    liberation: '30 August 1945: Admiral Harcourt\'s fleet sailed into the harbour. The population had fallen from 1.6 million to about 600,000.',
    reckon: {
      collab: ['The war-crimes trials, and a handful of treason trials. Mostly, the British wanted the colony running again.', 0.15, 0.01],
      resist: 'You had helped the British Army Aid Group or the East River Column. The colony thanked you quietly.',
      bystander: JP_RECKON_BYSTANDER,
    },
    specials: [
      { k: 'deport', y: [1942, 1943], age: [10, 99], p: 0.25, test: (s) => !s.career?.job, prompt: {
        icon: '🚢', title: 'Repatriation', text: 'The Japanese are emptying the city of those without work: "voluntary repatriation" to the mainland, or the round-ups.',
        opts: [
          ['go', '🚶 Walk to your family village', 'Guangdong, a famine of its own', E('You went back to the village in Guangdong, and lived on what it had.', '🚶', 'warn', { stats: { stress: 10 }, emigrate: 'CN' })],
          ['stay', '🏚️ Stay and keep out of sight', 'Round-ups', E('You stayed, and kept out of sight.', '🏚️', 'warn', { stats: { stress: 12 } })],
        ] } },
      { k: 'stanley', y: [1942, 1942], age: [0, 99], test: (s) => ['GB', 'AU', 'US', 'CA'].includes(s.migration?.birthCountry), eff: E('All Allied civilians into the Stanley Internment Camp: three and a half years on a peninsula, short of food.', '⛓️', 'bad', { stats: { health: -15, stress: 20 }, resign: 'Interned at Stanley' }) },
    ],
  },
  {
    id: 'ic', cc: ['VN', 'KH', 'LA'], from: 1941, to: 1945, gate: 'axis', by: 'JP', warOf: 'FR', name: 'the double occupation',
    arrive: 'The Japanese army is in Indochina, by agreement with Vichy: in the north since 1940, everywhere since July 1941. The French administration of Admiral Decoux still governs, and both of them take the rice.',
    papers: 'French papers, with Japanese sentries to show them to.',
    curfew: 'The curfew of the French, and the Kenpeitai\'s.',
    money: 'The piastre, with both masters printing it.',
    requisition: 'Rice requisitioned at fixed prices; in the north, the peasants made to grow jute instead.',
    black: 'Rice on the black market, rising every month.',
    informer: 'The Sûreté\'s informers, and the Kenpeitai\'s.',
    collab: [{ title: 'the administration', text: 'The colonial administration needs clerks; so do the Japanese.', pay: 14000 }],
    liberation: '9 March 1945: the Japanese overthrew the French and locked them up. In August, Japan surrendered; the Viet Minh took Hanoi, and the French came back.',
    reckon: {
      collab: ['The new powers had long memories, and short trials.', 0.2, 0.05],
      resist: 'You had worked with the Viet Minh, or the Issarak. The fight against the French came next.',
      bystander: 'You had survived the hunger of 1945.',
    },
    specials: [],
  },
];

/* ------------------------------------------------------------------ */
/* The Allied occupations after the Second World War                    */
/* ------------------------------------------------------------------ */

const DE_ZONE = { munich: 'US', grafenwoehr: 'US', frankfurt: 'US', stuttgart: 'US', passau: 'US', garmisch: 'US', fulda: 'US', hamburg: 'GB', cologne: 'GB', hanover: 'GB', kiel: 'GB', winterberg: 'GB', kaiserslautern: 'FR', saarbruecken: 'FR', titisee: 'FR', cochem: 'FR', leipzig: 'SU', goerlitz: 'SU', berlin: 'berlin' };
const AT_ZONE = { vienna: 'vienna', graz: 'GB', innsbruck: 'FR', salzburg: 'US', zell: 'US' };
const ZONE_NAME = { US: 'the American zone', GB: 'the British zone', FR: 'the French zone', SU: 'the Soviet zone', berlin: 'Berlin, divided into four sectors', vienna: 'Vienna, divided into four sectors with a shared centre' };

const POSTWAR = [
  {
    id: 'de', cc: ['DE'], from: 1945, to: 1949, gate: 'post', of: 'DE', name: 'the occupation', zones: DE_ZONE,
    arrive: 'May 1945: unconditional surrender. Germany is four zones, the Allied Control Council in Berlin, and the cities rubble. Hunger, and the trains full of expellees from the east.',
    papers: 'The Kennkarte of the Military Government, and the Fragebogen to come.',
    curfew: 'The curfew for Germans, and the signs: "Off limits".',
    money: 'The Reichsmark is worthless: the real currency is the cigarette. A Lucky Strike buys a loaf; a carton buys a bicycle.',
    ration: 'Rations of a thousand calories, then less: in the winter of 1946–47 the coldest in memory, people stole coal from the trains and the Archbishop of Cologne said they might.',
    requisition: 'The Military Government requisitioned your house for officers. You had two hours to leave.',
    black: 'The black market at the station: cigarettes, coffee, nylons, penicillin. Your mother\'s silver for a sack of potatoes.',
    informer: 'Everyone is denouncing everyone to the denazification boards, for a flat or a job.',
    labour: ['The Trümmerfrauen: the women of the city clearing the rubble brick by brick, for a better ration card.', 'women', [16, 50]],
    collab: [{ title: 'the Military Government', text: 'The Military Government needs Germans who speak English, and have a clean Fragebogen: interpreters, drivers, clerks. They pay in food.', pay: 16000 }],
    liberation: 'May 1949: the Basic Law, and the Federal Republic in the west; in October the German Democratic Republic in the east. The occupation statute lasted until 1955, but the Germans governed themselves again.',
    reckon: {
      collab: ['You had worked for the occupiers. Nobody minded now; it had been the only good job in town.', 0, 0],
      resist: 'You had come through it.',
      bystander: 'You had come through the hunger years. Now there was the Wirtschaftswunder to build, and no one wanted to talk about the war.',
    },
    specials: [
      { k: 'nonfrat', y: [1945, 1945], age: [14, 99], log: ['The Americans and British are forbidden to fraternise: no talking to Germans, no shaking hands. By the autumn the ban was a joke, and by October it was lifted, except for marriages.', '🚫', 'info'] },
      { k: 'fragebogen', y: [1946, 1947], age: [19, 99], test: (s) => (s.character?.birthYear ?? 2000) <= 1927, prompt: {
        icon: '📋', title: 'The Fragebogen', text: 'The denazification questionnaire: 131 questions in the American zone. Were you a member of the NSDAP? The SA? The SS? The Hitler Youth? Your job and your ration card depend on what the Spruchkammer decides.',
        opts: [
          ['truth', '✍️ Answer truthfully', 'And take what follows', E('You answered every question. The tribunal classed you a Mitläufer, a follower, like most: a fine, and your job back.', '✍️', 'info', { spend: 1500 })],
          ['persil', '🧼 Collect "Persil certificates"', 'The pastor and the neighbours will vouch for you', E('The pastor, the neighbour, an old colleague: a "Persilschein" from each, to wash you white. You were exonerated, as were most.', '🧼', 'info')],
          ['lie', '🤥 Leave out the party card', 'They have the membership files', E('You left it out.', '🤥', 'warn', { risk: [0.3, 'The Americans had the party\'s membership card file from the Munich paper mill. Falsifying the Fragebogen was a crime.', { arrest: true }] }), 'danger'],
        ] } },
      { k: 'reform', y: [1948, 1948], age: [10, 99], notRegions: ['leipzig', 'goerlitz'], log: ['20 June 1948: the currency reform. Forty Deutsche Marks for everyone, and the next morning the shop windows were full, as if by magic. The black market died in a week.', '💶', 'good'], eff: E('', '💶', 'good', { stats: { happiness: 6 } }) },
      { k: 'blockade', y: [1948, 1948], regions: ['berlin'], age: [6, 99], log: ['24 June 1948: the Soviets closed the roads and railways to West Berlin. For eleven months the Americans and British flew in everything, coal included, a plane every few minutes into Tempelhof. The candy bombers dropped chocolate on little parachutes.', '✈️', 'warn'] },
      { k: 'soviet45', y: [1945, 1945], regions: ['leipzig', 'goerlitz', 'berlin'], age: [12, 99], log: ['The Red Army came. In the first weeks, the rapes, the looting, the watches taken from every wrist; then the Soviet Military Administration, the factories dismantled and shipped east as reparations, and the NKVD\'s special camps in the old concentration camps.', '🔴', 'bad'], eff: E('', '🔴', 'bad', { stats: { stress: 15 } }) },
      { k: 'saar', y: [1947, 1948], regions: ['saarbruecken'], age: [10, 99], log: ['The Saar is a French protectorate now, outside Germany, with its own government and from 1947 the Saar franc. In 1955 it voted no to a European statute, and in 1957 it joined the Federal Republic.', '🇫🇷', 'info'] },
      { k: 'warBride', y: [1946, 1948], age: [18, 30], gender: 'female', p: 0.2, notRegions: ['leipzig', 'goerlitz'], prompt: {
        icon: '💌', title: 'A Soldier', text: 'An occupation soldier has been seeing you for months: nylons, chocolate, dancing at the club. People say things about girls like you. Now he wants to marry you and take you home.',
        opts: [
          ['go', '💍 Marry him and go', 'A war bride, from December 1946 allowed', E('You married him at the consulate and sailed with the other war brides.', '💍', 'milestone', { stats: { happiness: 10 }, emigrate: 'US' })],
          ['no', '🏠 Stay', 'Your mother, your city', E('You stayed. He wrote for a year.', '🏠', 'info')],
        ] } },
    ],
  },
  {
    id: 'at', cc: ['AT'], from: 1945, to: 1955, gate: 'post', of: 'DE', name: 'the four-power occupation', zones: AT_ZONE,
    arrive: 'April 1945: the Red Army in Vienna; by summer, Austria is four zones, and Vienna four sectors with an international centre patrolled by "four men in a jeep". The Second Republic says Austria was Hitler\'s first victim.',
    papers: 'The four-language identity card, which you show at the zone border on the Enns bridge.',
    curfew: 'The curfew in the Soviet zone, and the people who disappeared from it.',
    money: 'The schilling again from December 1945, and the black market in the Resselpark.',
    ration: 'Rations of eight hundred calories in 1945, and the CARE packages from America.',
    black: 'Penicillin, watered down, on the black market: The Third Man was not exaggerating.',
    informer: 'The Soviets are kidnapping people off the street in their sector, and nobody can stop them.',
    collab: [{ title: 'the occupation', text: 'The occupation authorities need Austrians who speak their language.', pay: 16000 }],
    liberation: '15 May 1955: the State Treaty signed at the Belvedere; Foreign Minister Figl on the balcony: "Österreich ist frei!" The last soldiers left in October, and Austria declared itself neutral.',
    reckon: { collab: ['Nobody minded now.', 0, 0], resist: 'Austria was free.', bystander: 'Ten years of occupation were over. Austria was free.' },
    specials: [
      { k: 'usia', y: [1946, 1950], regions: ['vienna'], age: [16, 65], p: 0.4, log: ['The Soviets seized "German property" in their zone as reparations: three hundred factories run as the USIA, and the oil fields at Zistersdorf.', '🏭', 'info'] },
    ],
  },
  {
    id: 'jp', cc: ['JP'], notRegions: ['okinawa', 'ishigaki'], from: 1945, to: 1952, gate: 'post', of: 'JP', name: 'the Occupation',
    arrive: 'August 1945: the Emperor\'s voice on the radio, "enduring the unendurable". General MacArthur landed at Atsugi with a corncob pipe; GHQ, the Supreme Commander for the Allied Powers, rules Japan from the Dai-Ichi building.',
    papers: 'Your ration book, and the Occupation\'s censored newspapers.',
    curfew: 'The jeeps, and the signs in English: off limits.',
    money: 'The yen, falling; the "new yen" of 1946, your savings frozen.',
    ration: 'The rice ration is late, and short: in 1945 and 1946 the cities starve, and people ride the trains to the country with their kimonos to trade for rice.',
    requisition: 'The Occupation took the best buildings, and the golf courses.',
    black: 'The yami-ichi, the black markets around the stations: Ueno, Shinbashi, Umeda. A judge in Tokyo who refused to buy on the black market starved to death in 1947.',
    informer: 'The censors read the mail, and the Red Purge of 1950 is coming.',
    collab: [{ title: 'GHQ', text: 'The Occupation needs interpreters, typists, drivers and maids. It pays, and the canteen is the best meal in Tokyo.', pay: 18000 }],
    liberation: '28 April 1952: the San Francisco treaty in force, and Japan sovereign again, with American bases on its soil.',
    reckon: { collab: ['You had worked for GHQ. It was the best English training in Japan; you went into trading.', 0, 0], resist: 'The Occupation was over.', bystander: 'The Occupation was over. The new constitution stayed.' },
    specials: [
      { k: 'purge', y: [1946, 1947], age: [35, 99], gender: 'male', p: 0.15, test: (s) => Boolean(s.career?.job), eff: E('The Purge: two hundred thousand officials, officers, businessmen and teachers removed from public life for their part in the war. You were one of them.', '📜', 'bad', { resign: 'Purged by SCAP', stats: { happiness: -10 } }) },
      { k: 'vote', y: [1946, 1946], age: [20, 99], gender: 'female', log: ['10 April 1946: women voted for the first time in Japan, and thirty-nine of them were elected to the Diet.', '🗳️', 'milestone'] },
      { k: 'land', y: [1947, 1949], age: [18, 99], p: 0.4, test: (s) => ['rural', 'furano', 'obihiro', 'yame', 'wakkanai'].includes(String(s.character?.regionId)), log: ['The land reform: the government bought up the landlords\' land and sold it to the tenants who farmed it, at prices inflation made almost nothing. Your family owns its fields now.', '🌾', 'good'], eff: E('', '🌾', 'good', { earn: 8000 }) },
      { k: 'constitution', y: [1947, 1947], age: [14, 99], log: ['3 May 1947: the new constitution. The Emperor a symbol; Article 9 renounces war for ever.', '📜', 'info'] },
    ],
  },
  {
    id: 'okinawa', cc: ['JP'], regions: ['okinawa', 'ishigaki'], from: 1945, to: 1972, gate: 'post', of: 'JP', name: 'American rule',
    arrive: 'The battle of Okinawa killed perhaps a quarter of the island\'s people. Now it is American: the Ryukyus are kept out of the peace treaty of 1952, under a US Civil Administration.',
    papers: 'A US-issued travel document to go to Japan: Okinawans need a passport to visit their own country.',
    money: 'The "B-yen", the military scrip, until 1958; then the US dollar.',
    requisition: '"Bayonets and bulldozers": the US Army took farmland for the bases, and the farmers who would not sell watched the bulldozers come.',
    informer: 'The Civil Administration watches the reversion movement.',
    collab: [{ title: 'the bases', text: 'The bases are the biggest employer on the island, paying in dollars.', pay: 22000 }],
    liberation: '15 May 1972: reversion. Okinawa is Japanese again, and the bases stay.',
    reckon: { collab: ['You had worked on the bases. Everybody had.', 0, 0], resist: 'Reversion had come; the bases had not gone.', bystander: 'Reversion had come; the bases had not gone.' },
    specials: [
      { k: 'koza', y: [1970, 1970], age: [14, 99], log: ['December 1970: in Koza, after an American driver hit an Okinawan, a crowd burned eighty American cars.', '🔥', 'warn'] },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* The Baltic states                                                    */
/* ------------------------------------------------------------------ */

const BALTIC = ['EE', 'LV', 'LT'];
const BALTS = [
  {
    id: 'balt1', cc: BALTIC, from: 1940, to: 1941, gate: 'soviet', next: 'ostland', name: 'the first Soviet occupation', handover: true,
    arrive: 'June 1940: the Soviet ultimatum, the tanks, and rigged elections that "asked" to join the Soviet Union. The banks, the factories, the bigger farms and flats are nationalised; the old officers and ministers arrested.',
    papers: 'The Soviet passport, and the questionnaire that asks about your parents and your property.',
    money: 'The ruble replaces the national currency in March 1941.',
    informer: 'The NKVD is drawing up its lists.',
    liberation: 'June 1941: a week after the June deportations, the Germans came. Some greeted them with flowers, for a few weeks.',
    reckon: {},
    specials: [],
  },
  {
    id: 'ostland', cc: BALTIC, from: 1941, to: 1944, gate: 'axis', by: 'DE', warOf: 'RU', name: 'the German occupation', handover: true,
    arrive: 'The Baltic is "Reichskommissariat Ostland" now, under Hinrich Lohse in Riga. The nationalised property is not given back.',
    papers: 'The Ostland identity card.',
    curfew: 'The curfew, and the posters announcing who was shot.',
    money: 'The Reichskreditkassenscheine and the Ostmark.',
    ration: 'Ration cards, with German shops for Germans.',
    black: 'The farmers sell bacon to the city for gold.',
    informer: 'The Sicherheitsdienst and its local auxiliaries are in every town. The Jews have been murdered, many by local men.',
    labour: ['Labour for the Reich: men and women sent west to the factories.', 'all', [17, 40]],
    collab: [{ title: 'a Schutzmannschaft battalion', text: 'The Germans are raising local auxiliary police battalions. Some of these battalions have shot Jews by the thousand.', pay: 12000, grave: true, gender: 'male' }],
    liberation: 'Autumn 1944: the Red Army came back. Tens of thousands fled west by boat and by road.',
    reckon: {
      collab: ['The Soviets came back with lists: for those who served the Germans, the tribunal and twenty-five years in the Gulag, or a bullet.', 0.6, 0.1],
      resist: 'You had kept out of the Germans\' war. The Soviets did not care.',
      bystander: 'The Soviets were back.',
    },
    specials: [
      { k: 'legion', y: [1943, 1944], cc: ['EE', 'LV'], gender: 'male', age: [17, 40], prompt: {
        icon: '🪖', title: 'The Legion', text: 'The Germans are conscripting men into the national "Legion" of the Waffen-SS, to hold the front against the Red Army. Some young Estonians are slipping across the gulf to Finland instead.',
        opts: [
          ['go', '🪖 Report', 'Against the Russians coming back', E('You were mobilised into the Legion and sent to the front at Narva, or the Courland pocket.', '🪖', 'bad', { c: 1, stats: { stress: 15 }, flag: 'legion', risk: [0.2, 'You were killed at the front.', { die: 'Killed in the Legion in 1944' }] })],
          ['finland', '⛵ Escape to Finland', 'The "Finnish boys"', E('You crossed the gulf in a fishing boat and joined the Finnish army\'s Estonian regiment.', '⛵', 'warn', { stats: { stress: 10 }, flag: 'finland' })],
          ['hide', '🌲 Hide in the forest', 'Deserters are shot', E('You went to the forest.', '🌲', 'warn', { stats: { stress: 15 } }), 'danger'],
        ] } },
      { k: 'flight44', y: [1944, 1944], age: [10, 70], prompt: {
        icon: '⛵', title: 'The Great Flight', text: 'September 1944: the Red Army is coming back. Boats are leaving for Sweden at night, crammed; ships are leaving for Germany. Those who remember 1941 are going.',
        opts: [
          ['sweden', '⛵ A boat to Sweden', 'Overloaded, autumn storms', E('You crossed the Baltic in an open boat and landed on Gotland, a refugee. You never went home while it was Soviet.', '⛵', 'warn', { emigrate: 'SE', stats: { stress: 15 }, risk: [0.05, 'The boat went down in the storm.', { die: 'Drowned fleeing across the Baltic in 1944' }] })],
          ['germany', '🚢 A ship to Germany', 'The DP camps, then America or Australia', E('You went west with the Germans, and after the war waited in a displaced persons\' camp.', '🚢', 'warn', { emigrate: 'DE', stats: { stress: 12 } })],
          ['stay', '🏠 Stay', 'This is home', E('You stayed.', '🏠', 'info')],
        ] } },
    ],
  },
  {
    id: 'balt2', cc: BALTIC, from: 1944, to: 1991, gate: 'soviet', name: 'the Soviet occupation',
    arrive: 'The Soviets are back, and this time to stay. Arrests, the filtration camps, the collective farms.',
    papers: 'The internal passport and the propiska, the residence registration without which you cannot live or work anywhere.',
    curfew: 'The border zone along the coast: the beaches closed at night, fishing boats counted.',
    money: 'The ruble.',
    ration: 'The queues: sausage, then nothing, then sausage again.',
    black: 'Blue jeans and records from Finnish tourists; the black market under every counter.',
    informer: 'The KGB on Pagari Street in Tallinn, the "Corner House" in Riga, the building on Gediminas Avenue in Vilnius.',
    collab: [{ title: 'the Party', text: 'Join the Communist Party: the better job, the flat, the trip abroad.', pay: 9000, minYear: 1955 }],
    liberation: 'August 1991: in the failed coup in Moscow, the Baltic states declared their independence restored. In September the Soviet Union recognised it.',
    reckon: {
      collab: ['You had been in the Party, like many. In the new states, a few files were opened and many were not.', 0, 0],
      resist: 'You had been in the forest, or in the Baltic Way, or in prison. The country was free.',
      bystander: 'Fifty years were over. The Russian army left by 1994.',
    },
    specials: [
      { k: 'kgb', y: [1955, 1988], age: [20, 60], p: 0.15, prompt: {
        icon: '🕵️', title: 'A Conversation', text: 'A pleasant man from the KGB wants a chat: your colleagues, the foreigners you meet, the jokes at the party. Sign here, and your son gets into the university.',
        opts: [
          ['sign', '✍️ Sign', 'A code name, a monthly meeting', E('You signed, and became a name in a file.', '✍️', 'warn', { c: 2, flag: 'kgbAgent' })],
          ['refuse', '🙅 Refuse', 'Your son, the trip abroad', E('You refused. Your son did not get into the university.', '🙅', 'info', { r: 1, stats: { stress: 8 } })],
        ] } },
      { k: 'forest', y: [1945, 1945], age: [16, 50], test: (s) => !s.resistance?.asked?.forestBrothers, eff: E('', '🌲', 'info', { joinCampaign: 'forestBrothers' }) },
    ],
    after: [
      { k: 'lustration', y: [1992, 2000], test: (s) => Boolean(s.occupation?.flags?.kgbAgent), prompt: {
        icon: '📂', title: 'The Files', text: 'The KGB took most of its files to Moscow, but not all. In Lithuania, a 1999 law: those who confess within six months will be kept secret. Elsewhere, lists are leaking.',
        opts: [
          ['confess', '📝 Confess', 'And be kept secret', E('You confessed to the commission. Your name stayed sealed.', '📝', 'info', { stats: { stress: -8 } })],
          ['quiet', '🤐 Say nothing', 'They may never find it', E('You said nothing.', '🤐', 'warn', { risk: [0.25, 'Your code name was published. Your friends crossed the street.', { stats: { happiness: -15 } }] })],
        ] } },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Since 1967                                                           */
/* ------------------------------------------------------------------ */

const MODERN = [
  {
    id: 'cy', cc: ['CY'], from: 1974, to: 9999, gate: 'years', name: 'the division', noGeneric: true,
    arrive: 'July 1974: the junta in Athens staged a coup against Makarios, and Turkey invaded; by August the Turkish army held the north, a third of the island. The Green Line through Nicosia is a border now.',
    specials: [
      { k: 'flight', y: [1974, 1974], regions: ['kyrenia', 'famagusta'], age: [0, 99], test: (s) => !s.occupation?.muslim, prompt: {
        icon: '🗝️', title: 'August 1974', text: 'The Turkish army is coming. Your family is loading the car with what it can carry. Varosha, Famagusta\'s new town, is already empty.',
        opts: [
          ['limassol', '🚗 To Limassol', 'The refugee camps, then the new estates', E('You fled south with the keys in your pocket, one of perhaps two hundred thousand Greek Cypriot refugees, the prosfyges. The house is still yours on paper.', '🗝️', 'bad', { move: 'limassol', flag: 'refugee', stats: { stress: 20, happiness: -12 } })],
          ['larnaca', '🚗 To Larnaca', '', E('You fled south with the keys in your pocket, one of perhaps two hundred thousand Greek Cypriot refugees. The house is still yours on paper.', '🗝️', 'bad', { move: 'larnaca', flag: 'refugee', stats: { stress: 20, happiness: -12 } })],
        ] } },
      { k: 'north75', y: [1975, 1975], regions: ['limassol', 'larnaca', 'paphos'], age: [0, 99], test: (s) => Boolean(s.occupation?.muslim), prompt: {
        icon: '🚌', title: 'Going North', text: 'Under the Vienna agreement of August 1975, the Turkish Cypriots of the south may go north, under UN escort. The administration there is handing out the houses the Greek Cypriots left.',
        opts: [
          ['go', '🚌 Go north', 'A Greek family\'s house in Kyrenia', E('You went north with the convoy, and were given a house with someone else\'s photographs still in the drawers.', '🚌', 'warn', { move: 'kyrenia' })],
          ['stay', '🏠 Stay in the south', 'Few did', E('You stayed, one of very few.', '🏠', 'info')],
        ] } },
      { k: 'trnc', y: [1983, 1983], regions: ['kyrenia', 'famagusta'], age: [12, 99], log: ['15 November 1983: the "Turkish Republic of Northern Cyprus" declared; only Turkey recognises it. The lira is the currency, and the settlers from Anatolia keep coming.', '🏳️', 'info'] },
      { k: 'crossing', y: [2003, 2003], age: [10, 99], test: (s) => Boolean(s.occupation?.flags?.refugee), prompt: {
        icon: '🚶', title: 'The Crossing', text: '23 April 2003: without warning, the Ledra Palace crossing has opened. Thousands are queuing to walk north, for the first time in twenty-nine years, to see their houses.',
        opts: [
          ['go', '🚶 Go and see the house', 'Someone else lives in it', E('You stood at the gate of your house. A Turkish Cypriot woman came out, and after a while she made you coffee, and gave you back your mother\'s icon.', '🏡', 'milestone', { stats: { happiness: 6, stress: 6 } })],
          ['no', '🙅 Don\'t go', 'Not with a passport, not to show it to them', E('You would not show your passport to cross your own country.', '🙅', 'info')],
        ] } },
      { k: 'annan', y: [2004, 2004], age: [18, 99], test: (s) => ['kyrenia', 'famagusta', 'nicosia', 'limassol', 'larnaca', 'paphos'].includes(String(s.character?.regionId)), prompt: {
        icon: '🗳️', title: 'The Annan Plan', text: '24 April 2004: a referendum on the UN\'s plan to reunite the island as a federation, a week before Cyprus joins the European Union.',
        opts: [
          ['yes', '✅ Vote yes', '', E('You voted yes. The north voted yes, 65 per cent; the south voted no, 76 per cent. A week later a divided Cyprus joined the European Union.', '🗳️', 'info')],
          ['no', '❌ Vote no', '', E('You voted no. The south voted no, 76 per cent; the north voted yes, 65 per cent. A week later a divided Cyprus joined the European Union.', '🗳️', 'info')],
        ] } },
    ],
  },
  {
    id: 'ps', cc: ['PS'], from: 1967, to: 9999, gate: 'years', name: 'the occupation', noGeneric: false,
    arrive: 'June 1967: six days, and the West Bank and Gaza are under Israeli military government. The census in August: those who were away, working in the Gulf or studying in Cairo, lost their right to live here.',
    papers: 'The identity card the military government issues, with your number on it; without it, you cannot pass a checkpoint, and with it, you cannot go to Jerusalem without a permit.',
    curfew: 'A curfew on the whole town: for days, nobody out, the soldiers announcing it from a jeep.',
    money: 'Israeli money in your pocket, and Jordanian dinars for the dowry and the land.',
    informer: 'An officer of the Shin Bet calls you in about your permit, and suggests you could help each other.',
    labour: ['The day labour in Israel: leave before dawn, the checkpoint, a building site in Tel Aviv for twice what a teacher earns at home.', 'men', [16, 50], 'free'],
    reckon: {},
    specials: [
      { k: 'intifada', y: [1987, 1989], age: [14, 60], prompt: {
        icon: '✊', title: 'The Intifada', text: 'December 1987: the uprising has spread from Jabalia camp to everywhere. The popular committees call strikes and boycotts of Israeli goods; the shops open three hours a day; the schools and universities are closed by military order; boys throw stones at the jeeps.',
        opts: [
          ['join', '✊ Join the strikes and the committees', 'Administrative detention: six months without trial, renewable', E('You were part of it: the strikes, the committees, the home lessons when the schools were shut.', '✊', 'warn', { r: 1, stats: { stress: 12 }, risk: [0.25, 'You were taken in a night raid and held in administrative detention at Ketziot, in the Negev.', { stats: { health: -8, stress: 15 } }] }), 'danger'],
          ['home', '🏠 Keep the family indoors', 'The curfews will decide for you', E('You kept the family indoors through the curfews.', '🏠', 'info', { stats: { stress: 8 } })],
        ] } },
      { k: 'taxrevolt', y: [1989, 1989], regions: ['beitsahour'], age: [18, 70], log: ['Beit Sahour refused to pay its taxes: "No taxation without representation". For forty-two days the army besieged the town and took the furniture, the cars and the shop stock in lieu.', '🧾', 'warn'], eff: E('', '🧾', 'warn', { spend: 3000 }) },
      { k: 'birzeit', y: [1988, 1988], regions: ['birzeit', 'ramallah'], age: [17, 25], log: ['Birzeit University was closed by military order in January 1988, and stayed closed for four years. Classes went on in living rooms.', '🎓', 'warn'] },
      { k: 'oslo', y: [1994, 1995], age: [14, 99], log: ['Oslo: the Palestinian Authority came in 1994, and in 1995 the land was cut into Areas A, B and C, with most of the West Bank in C, still under Israeli control. The permits got harder, not easier.', '🕊️', 'info'] },
      { k: 'second', y: [2000, 2002], age: [10, 99], log: ['The second intifada: closures, checkpoints at every town, the roads cut by earth mounds. In 2002 the army retook the cities; Jenin camp was flattened.', '🚧', 'bad'], eff: E('', '🚧', 'bad', { stats: { stress: 15 } }) },
      { k: 'wall', y: [2003, 2004], notRegions: ['gazacity'], age: [10, 99], log: ['The barrier is going up: eight metres of concrete in Bethlehem, fence and patrol road elsewhere, cutting farmers from their olive groves. In 2004 the International Court of Justice said the parts built in the West Bank were contrary to international law.', '🧱', 'bad'] },
      { k: 'gaza05', y: [2005, 2007], regions: ['gazacity'], age: [10, 99], log: ['August 2005: Israel pulled its settlers and soldiers out of Gaza. In 2007 Hamas took power there, and Israel and Egypt closed it in: the blockade. Gaza\'s two million live in 365 square kilometres they cannot leave.', '🚧', 'bad'] },
      { k: 'gaza23', y: [2023, 2024], regions: ['gazacity'], age: [0, 99], log: ['October 2023: after Hamas\'s attack on southern Israel, war in Gaza. Most of its people were driven from their homes, many more than once; whole districts were destroyed.', '💔', 'bad'], eff: E('', '💔', 'bad', { stats: { stress: 25, health: -10 }, risk: [0.05, 'You were killed in the war in Gaza.', { die: 'Killed in the war in Gaza' }] }) },
    ],
  },
  {
    id: 'kw', cc: ['KW'], from: 1990, to: 1991, gate: 'years', name: 'the Iraqi occupation',
    arrive: '2 August 1990: Iraq invaded before dawn, and the Emir fled to Saudi Arabia. Kuwait is Iraq\'s "nineteenth province", Kuwait City renamed Kadhima.',
    papers: 'Iraqi identity cards and Iraqi licence plates, by order; Kuwaiti papers are evidence of resistance.',
    curfew: 'The checkpoints, the curfew, and the men taken from their houses.',
    money: 'The Kuwaiti dinar declared worthless; the Iraqi dinar at par.',
    requisition: 'The looting: the hospitals\' incubators, the university library, the cars from the showrooms, the gold souk, all trucked north to Iraq.',
    black: 'Food from the co-operatives, run by Kuwaiti volunteers, for those who stayed.',
    informer: 'The Mukhabarat is looking for the resistance, and someone always knows a name.',
    collab: [{ title: 'the Iraqi administration', text: 'The occupation administration wants local staff to run the ministries and the utilities.', pay: 20000 }],
    liberation: '26 February 1991: the Iraqi army fled north, and on the way set fire to more than six hundred oil wells. For months, midday was dark.',
    reckon: {
      collab: ['The martial-law courts tried hundreds as collaborators, many of them Palestinians and stateless bidoon, on very little evidence.', 0.5, 0.03],
      resist: 'You had stayed and resisted. Your name is on the martyrs\' or the heroes\' lists.',
      bystander: 'You came home to a burning country, and found out who had stayed and who had not.',
    },
    specials: [
      { k: 'shields', y: [1990, 1990], age: [0, 99], test: (s) => ['US', 'GB', 'FR', 'DE', 'JP'].includes(s.migration?.birthCountry), eff: E('Westerners were rounded up as "guests" of Saddam Hussein, human shields at power stations and military sites in Iraq. You hid in a flat for weeks before the women and children were let go, and the men in December.', '🛡️', 'bad', { stats: { stress: 25 } }) },
    ],
    after: [
      { k: 'exodus', y: [1991, 1992], age: [0, 99], test: (s) => s.occupation?.group === 'levantine' || ['PS', 'JO'].includes(s.migration?.birthCountry), eff: E('Because Arafat had backed Saddam, Kuwait turned on its Palestinians: three hundred and fifty thousand had lived here before the war; by the end of 1991 there were a few tens of thousands. You left for Jordan, a country you had never lived in. Approximation: the counts.', '🧳', 'bad', { emigrate: 'JO', resign: 'Expelled from Kuwait', stats: { stress: 20, happiness: -15 } }) },
    ],
  },
  {
    id: 'iq', cc: ['IQ'], from: 2003, to: 2011, gate: 'years', name: 'the occupation',
    arrive: 'April 2003: the Americans in Baghdad. The Coalition Provisional Authority under Paul Bremer rules from the palace in the Green Zone; in May it dissolves the army and bans the Ba\'ath party\'s senior members from public jobs.',
    papers: 'The badge for the Green Zone, if you can get one; your ID card, which says whether you are Sunni or Shia by your name.',
    curfew: 'The curfew, the concrete blast walls, and the Humvees that fire on cars that come too close.',
    money: 'The new dinar of October 2003, without Saddam\'s face.',
    ration: 'The ration card from Saddam\'s time, still the family\'s flour and oil.',
    requisition: 'Electricity for four hours a day, if that; the generator man sells the rest.',
    informer: 'The militias have their informers at the checkpoints.',
    reprisal: 'A car bomb at the market. Then, after Samarra in February 2006, the bodies in the river each morning.',
    collab: [
      { title: 'an interpreter for the Americans', text: 'The Americans need interpreters: a thousand dollars a month, ten times a teacher\'s pay. The insurgents call them traitors, and kill them.', pay: 24000 },
    ],
    liberation: '18 December 2011: the last American convoy crossed into Kuwait.',
    reckon: {
      collab: ['You had worked for the Americans. When they left, you were still here, and so were the people who knew it.', 0, 0.03],
      resist: 'The Americans were gone.',
      bystander: 'The Americans were gone; the militias were not.',
    },
    specials: [
      { k: 'debaath', y: [2003, 2003], age: [30, 65], p: 0.25, test: (s) => /ministry|police|military|teach|education|civil/i.test(s.career?.job?.professionId ?? ''), eff: E('CPA Order Number One: senior Ba\'ath party members barred from public life. You had joined to keep your job, like everyone; you had risen too far. You were out.', '📜', 'bad', { resign: 'Removed under de-Ba\'athification', stats: { happiness: -10 } }) },
      { k: 'siv', y: [2008, 2010], age: [18, 60], test: (s) => Boolean(s.occupation?.served?.iq), prompt: {
        icon: '🛂', title: 'The Special Immigrant Visa', text: 'The Refugee Crisis in Iraq Act of 2008: Iraqis who worked for the Americans may apply for a visa to the United States. The paperwork takes years, and the threats come by text message.',
        opts: [
          ['go', '✈️ Apply and go', 'A new life in America', E('Two years of paperwork, then a flight to Houston with two suitcases.', '✈️', 'milestone', { emigrate: 'US', stats: { stress: 10 } })],
          ['stay', '🏠 Stay', 'This is your country', E('You stayed, and changed your phone number.', '🏠', 'warn', { risk: [0.05, 'They found you.', { die: 'Killed by insurgents for working for the Americans' }] })],
        ] } },
    ],
  },
];

export const OCCUPATIONS = [...EUROPE, ...ASIA, ...POSTWAR, ...BALTS, ...MODERN];
export { ZONE_NAME };
