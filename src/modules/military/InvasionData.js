/**
 * The invasions of home soil, for those serving when they came (military/Invasion.js lives them):
 * the mobilisation, the real campaign's lines, and the real result. Sober on purpose: most of these
 * ended in defeat, captivity or exile, and the game says so.
 *
 *   id, nations (the forces you serve in), where (where you must be: defaults to nations), gate
 *   ('ww1' | 'ww2' | 'koreanWar': your forces are in that war in this world; 'dated': history's
 *   date, whatever this world's wars), axis (the invader must be among this world's Axis),
 *   from/to (the fighting years), by, name, mob, lines (by year or for all years; air/sea lines by
 *   branch), result: 'held' | 'repelled' | 'capitulation' | 'fallen' | 'defectOnly',
 *   honour, pow { men, officers, until, untilMen?, later? }, out (the choices at the end), exile,
 *   armistice, resist { campaign?, occupation?, name }, lib { year, text, purge, resistHonour,
 *   exileHonour, exileStay? }, defect (going over to the invader), offers (the recruiters who came
 *   to the prisoners and the demobilised later), encircle (how likely a fight ends in capture).
 *
 * Defection, d = { force, ranks { enlisted, officer }, pay (today's $ a year), risk (of dying
 *   going over), charge, sentence, family, end (the year it is settled), after (by who won:
 *   'repatriated' | 'tried' | 'redFort' | 'stay' | 'won' | 'asylum' | null while the war goes on),
 *   text }.
 */

/** Who won the Second World War in this world (null while it goes on). */
const AXIS_WIN = (s) => { const r = s.era?.events?.ww2; if (r && r.ended == null) return null; return r?.axisWon ? 'invader' : 'defender'; };

// The recruiters for the foreign legions of the Waffen-SS and the Wehrmacht, 1941–44, and what came after.
const legion = (force, after, text, sentence) => ({
  from: 1941, to: 1943, who: 'any',
  d: { force, ranks: { enlisted: 'Legionnaire', officer: 'a legion lieutenant' }, pay: 14000, risk: 0.06, charge: 'Bearing arms against the country (collaboration)', sentence, family: 'Your family heard it in the street before you told them. Some neighbours stopped greeting them; your father would not say your name.', end: 1945, after, winner: AXIS_WIN, text },
});

export const INVASIONS = [
  {
    id: 'be1914', nations: ['BE'], gate: 'ww1', from: 1914, to: 1914, by: 'Germany', name: 'the defence of Belgium, 1914',
    mob: 'General mobilisation was ordered on 31 July 1914. The German ultimatum came on 2 August and was refused; on the 4th the German army crossed the frontier. All leave was cancelled.',
    lines: ['the forts of Liège', 'the Gete, and the retreat on Antwerp', 'the National Redoubt at Antwerp', 'the Yser, where the sluices at Nieuwpoort were opened to flood the plain'],
    result: 'held', encircle: 0.04,
    held: 'The line held on the Yser: behind the flooded plain, the army kept a last corner of Belgium for four years.',
    honour: { name: 'Yser Medal', citation: 'For the battle of the Yser, October 1914.' },
  },
  {
    id: 'pl1939', nations: ['PL'], gate: 'ww2', axis: 'DE', from: 1939, to: 1939, by: 'Germany, and from 17 September the Soviet Union', name: 'the September Campaign',
    mob: 'General mobilisation was announced on 29 August, called off under pressure from the Allies, and announced again on the 31st. The Germans crossed the border at dawn on 1 September; many reservists were still on the trains.',
    lines: ['the frontier battles on the Warta', 'the Bzura, the counter-attack into the German flank', 'the siege of Warsaw', 'Modlin fortress', 'Kock, the last battle, on 5 October'],
    air: ['the Pursuit Brigade over Warsaw, in PZL P.11s'], sea: ['Westerplatte and the Hel peninsula'],
    result: 'capitulation', encircle: 0.12,
    end: 'Warsaw surrendered on 28 September, and the last field army at Kock on 6 October. Germany and the Soviet Union divided the country between them.',
    pow: { men: 'a Stalag in Germany (from 1940 many were turned into civilian forced labourers)', officers: 'an Oflag (VII-A at Murnau, or II-C at Woldenberg)', until: 1945 },
    // The Red Army took some 240,000 Polish prisoners; the NKVD shot some 22,000 officers, police and reservists at Katyn and elsewhere in the spring of 1940.
    soviet: { odds: 0.25, death: 'Murdered by the NKVD in the Katyn massacre, spring 1940', text: 'East of the Bug you were taken by the Red Army, not the Germans. The officers were separated from the men and sent to camps at Kozelsk, Starobelsk and Ostashkov.' },
    out: ['pow', 'exile', 'resist'],
    exile: { cc: 'FR', force: 'the Polish Army in France', text: 'over the Romanian or Hungarian border, internment, and on by any road to France, where the Polish Army was forming under Sikorski', then: { year: 1940, cc: 'GB', text: 'When France fell you got out again, through the ports of the south-west, to Britain: the Polish Armed Forces in the West.' } },
    resist: { campaign: 'homeArmy', occupation: 'pl', name: 'the underground army (the SZP, then the ZWZ, later the Home Army)' },
    lib: { year: 1945, text: 'The war in Europe ended with Poland under a government the Soviet Union had installed.', purge: 'The new security police arrested Home Army soldiers by the thousand; some were tried, some deported east.', purgeOdds: 0.15, exileStay: 'Most of the Polish forces in the West would not go home to it: the Polish Resettlement Corps let them stay in Britain.', resistHonour: null },
  },
  {
    id: 'no1940', nations: ['NO'], gate: 'ww2', axis: 'DE', from: 1940, to: 1940, by: 'Germany', name: 'the Norwegian Campaign',
    mob: 'The Germans came on 9 April before mobilisation could be ordered properly: the call-up went out by post, and men made their own way to depots that were already in German hands.',
    lines: ['Midtskogen, the night the King got away', 'the valleys of Gudbrandsdalen and Østerdalen', 'Narvik, and the mountains above Bjerkvik', 'Hegra fortress, which held out until 5 May'],
    sea: ['Oscarsborg fortress, where the Blücher was sunk in the Drøbak Sound'],
    result: 'capitulation', encircle: 0.06,
    end: 'The army in the north laid down its arms on 10 June 1940, after the King and the government had sailed for Britain.',
    // Norway's soldiers were sent home within weeks; in August 1943 the regular officers were arrested again and held in Germany.
    pow: { men: 'a prisoner camp in Norway', officers: 'a prisoner camp in Norway', until: 1940, later: { officers: true, year: 1943, camp: 'Oflag XXI-C at Schildberg', until: 1945 } },
    out: ['pow', 'exile', 'resist'],
    exile: { cc: 'GB', force: 'the Norwegian forces in Britain', text: 'with the King to Britain, or across the North Sea later in a fishing boat, to the Norwegian forces in exile (the airmen trained at "Little Norway" in Canada)' },
    resist: { campaign: 'milorg', occupation: 'no', name: 'Milorg' },
    offers: [legion('the Norwegian Legion (Den Norske Legion)', 'tried', 'Quisling\'s government is recruiting for the Norwegian Legion, to fight the Soviets in Finland and Russia.', 3)],
    lib: { year: 1945, text: 'The Germans in Norway surrendered on 8 May 1945; the King came home on 7 June.', resistHonour: 'Participation Medal (Deltagermedaljen)', exileHonour: 'Participation Medal (Deltagermedaljen)' },
  },
  {
    id: 'nl1940', nations: ['NL'], gate: 'ww2', axis: 'DE', from: 1940, to: 1940, by: 'Germany', name: 'the May days of 1940',
    mob: 'The army had been mobilised since August 1939. On 10 May the Germans came in at dawn, paratroopers first, onto the airfields round The Hague.',
    lines: ['the Grebbeberg', 'the airfields round The Hague: Ypenburg, Ockenburg, Valkenburg', 'the Maas bridges at Rotterdam', 'the Afsluitdijk at Kornwerderzand', 'the Peel-Raam line'],
    result: 'capitulation', encircle: 0.08,
    end: 'Rotterdam was bombed on 14 May; the army capitulated the next day. The Queen and the government were already in London.',
    // Dutch soldiers were released in June 1940. The regular officers were interned again in May 1942; the soldiers were called back for labour in 1943.
    pow: { men: 'a camp in the Netherlands', officers: 'a camp in the Netherlands', until: 1940, later: { officers: true, year: 1942, camp: 'Stalag 371 at Stanislau, and later Neubrandenburg', until: 1945 } },
    out: ['pow', 'exile', 'resist'],
    exile: { cc: 'GB', force: 'the Prinses Irene Brigade', text: 'out on a boat from the coast, or the long way through France and Spain (an Engelandvaarder), to the Dutch forces in Britain' },
    resist: { campaign: 'verzet', occupation: 'nl', name: 'the underground' },
    offers: [legion('the Netherlands Volunteer Legion', 'tried', 'Posters on the tram: the Vrijwilligerslegioen Nederland wants men for the war in the East.', 4)],
    lib: { year: 1945, text: 'The Germans in the Netherlands surrendered on 5 May 1945, after the Hunger Winter.', purge: 'The Special Courts tried the collaborators; those who had served the Germans under arms lost their Dutch nationality.', resistHonour: 'Resistance Commemorative Cross (Verzetsherdenkingskruis)', exileHonour: 'War Commemorative Cross (Oorlogsherinneringskruis)' },
  },
  {
    id: 'be1940', nations: ['BE'], gate: 'ww2', axis: 'DE', from: 1940, to: 1940, by: 'Germany', name: 'the Eighteen Days',
    mob: 'The army had been mobilised since the autumn of 1939. At dawn on 10 May German gliders landed on Eben-Emael, and all leave was cancelled for good.',
    lines: ['the Albert Canal, after Eben-Emael fell', 'the K-W line on the Dyle, beside the British and the French', 'the Chasseurs Ardennais at Bodange', 'the Lys, the last battle'],
    result: 'capitulation', encircle: 0.1,
    end: 'King Leopold surrendered the army on 28 May 1940. The government went to London, and never forgave him.',
    // Approximation: the Germans sent most Flemish prisoners home in 1940–41 and kept the Walloons until 1945; a coin stands in for your language.
    pow: { men: 'a Stalag in Germany (Stalag I-A in East Prussia, or II-A at Neubrandenburg)', officers: 'Oflag II-A at Prenzlau', until: 1945, untilMen: [1941, 1945] },
    out: ['pow', 'exile', 'resist'],
    exile: { cc: 'GB', force: 'the Belgian forces in Britain (later the Brigade Piron)', text: 'through France and Spain, or from a Channel port, to the Belgian forces forming in Britain' },
    resist: { occupation: 'be', name: 'the Secret Army (Armée secrète)' },
    offers: [legion('the Walloon or Flemish Legion', 'tried', 'Recruiting officers for the Légion Wallonie and the Vlaamsch Legioen are signing men up for the war in the East.', 5)],
    lib: { year: 1944, text: 'Brussels was liberated on 3 September 1944, the Brigade Piron among the first in. The re-formed army took back its officers by their old rank.', purge: 'The war councils tried the collaborators, and the King\'s surrender of 1940 divided the country for years.', resistHonour: 'Armed Resistance Medal 1940–1945', exileHonour: 'War Volunteer\'s Medal 1940–1945' },
  },
  {
    id: 'fr1940', nations: ['FR'], gate: 'ww2', axis: 'DE', from: 1940, to: 1940, by: 'Germany', name: 'the Battle of France',
    mob: 'France had been mobilised since September 1939: eight months of the phoney war behind the Maginot Line. On 10 May leave was cancelled, and the panzers came through the Ardennes.',
    lines: ['the Meuse at Sedan', 'the Gembloux gap', 'the Dunkirk perimeter, holding while the British and a hundred thousand French got away', 'the Weygand line on the Somme and the Aisne', 'the Loire, with the cadets of Saumur'],
    air: ['the Armée de l\'air\'s Curtiss and Dewoitine fighters, against odds'],
    result: 'capitulation', encircle: 0.12,
    end: 'Marshal Pétain asked for an armistice; it was signed at Compiègne on 22 June 1940. Half of France was occupied; the rest was governed from Vichy.',
    pow: { men: 'a Stalag in Germany, one of 1.8 million French prisoners', officers: 'an Oflag (XVII-A at Edelbach, or IV-D at Elsterhorst)', until: 1945 },
    out: ['pow', 'armistice', 'exile', 'resist'],
    armistice: { force: 'the Armistice Army', text: 'Stay in the Armistice Army: 100,000 men, no tanks, in the unoccupied zone', until: 1942, dissolved: 'The Germans marched into the unoccupied zone in November 1942, and the Armistice Army was dissolved.' },
    exile: { cc: 'GB', force: 'Free France', text: 'to London after de Gaulle\'s appeal of 18 June: the Free French Forces' },
    resist: { occupation: 'fr', name: 'the Resistance (for officers of the old army, later the ORA; then the FFI)' },
    offers: [legion('the Légion des Volontaires Français (LVF)', 'tried', 'The collaborationist parties are recruiting the Légion des Volontaires Français contre le bolchevisme, to fight in German uniform in Russia.', 5)],
    lib: { year: 1944, text: 'Paris was liberated on 25 August 1944. The FFI were folded into de Lattre\'s First Army: the amalgame.', purge: 'The épuration: officers who had stayed loyal to Vichy after November 1942 went before the purge commissions.', purgeOdds: 0.3, resistHonour: 'Médaille de la Résistance', exileHonour: 'Médaille commémorative des services volontaires dans la France libre' },
  },
  {
    id: 'gr1940', nations: ['GR'], gate: 'ww2', from: 1940, to: 1941, by: 'Italy, and in April 1941 Germany', name: 'the war of 1940–41',
    mob: 'Metaxas answered Mussolini\'s ultimatum with "no" before dawn on 28 October 1940. General mobilisation was ordered that day.',
    lines: { 1940: ['the Pindus, where the Alpini were stopped', 'the Kalamas, and the counter-offensive into Albania', 'Klisura and Tepelenë in the Albanian winter'], 1941: ['the Metaxas Line forts at Rupel', 'the Aliakmon line with the British and the ANZACs', 'the retreat to the Peloponnese and Crete'] },
    result: 'capitulation', encircle: 0.08,
    end: 'The army of Epirus surrendered to the Germans on 20 April 1941; the King and the government went to Crete, then Egypt.',
    // Hitler had the Greek soldiers sent home, officers included (most of them).
    pow: { men: 'a transit camp', officers: 'a transit camp', until: 1941 },
    out: ['pow', 'exile', 'resist'],
    exile: { cc: 'EG', force: 'the Royal Hellenic Army in the Middle East', text: 'by caique across the Aegean to Turkey and on to Egypt: the Greek brigades (they fought at El Alamein and Rimini) and the Sacred Band' },
    resist: { campaign: 'elas', occupation: 'gr', name: 'the andartes' },
    lib: { year: 1944, text: 'The Germans left Athens in October 1944. The civil war was coming.' },
  },
  {
    id: 'rs1941', nations: ['RS'], gate: 'ww2', axis: 'DE', from: 1941, to: 1941, by: 'Germany, Italy and Hungary', name: 'the April War',
    mob: 'The coup of 27 March brought the army out; mobilisation was still under way when the Luftwaffe bombed Belgrade on 6 April, Palm Sunday.',
    lines: ['the frontier in Macedonia', 'the Drava, where Croatian units would not fight', 'the approaches to Belgrade'],
    result: 'capitulation', encircle: 0.2,
    end: 'The army capitulated on 17 April 1941. The country was carved up among the occupiers and the Ustaša state.',
    // The Germans released most Croat prisoners and kept the Serbs until 1945.
    pow: { men: 'a Stalag in Germany', officers: 'Oflag VI-C at Osnabrück', until: 1945 },
    out: ['pow', 'exile', 'resist'],
    exile: { cc: 'EG', force: 'the Royal Yugoslav forces in the Middle East', text: 'south through Greece to Egypt, with the few who got out' },
    resist: { campaign: 'partisans', occupation: 'rs', name: 'the Partisans' },
    lib: { year: 1945, text: 'The war ended with Tito\'s Yugoslav Army in power. Royal officers coming home from the camps were screened; many chose to stay abroad.' },
  },
  {
    id: 'ru1941', nations: ['RU'], where: ['RU', 'UA', 'BY', 'LT', 'LV', 'EE', 'MD'], gate: 'ww2', axis: 'DE', from: 1941, to: 1941, by: 'Germany', name: 'Operation Barbarossa',
    mob: 'General mobilisation was decreed on 22 June 1941, the day the war began: men born from 1905 to 1918.',
    lines: ['the Brest Fortress', 'Smolensk', 'the Kiev pocket, where more than 600,000 were taken', 'the Vyazma pocket', 'the Mozhaisk line before Moscow', 'the approaches to Leningrad'],
    result: 'repelled', encircle: 0.3,
    held: 'The Germans were stopped before Moscow in December, and thrown back in the counter-offensive.',
    honour: { name: 'Medal "For the Defence of Moscow"', citation: 'For the defence of Moscow, 1941–42.' },
    // Of about 5.7 million Soviet prisoners, some 3 million died in German hands. Order No. 270 (16 August 1941) called those who surrendered traitors.
    pow: { men: 'a Stalag for Soviet prisoners: that first winter, an open field behind wire', officers: 'an Oflag (if they did not take you for a commissar and shoot you)', until: 1945, death: 0.35, filtration: 0.2 },
    order270: 'Under Order No. 270 a soldier who surrendered was a traitor: an officer\'s family could be arrested, and a soldier\'s lost its state allowances.',
    offers: [
      { from: 1942, to: 1944, who: 'pow', d: { force: 'a German auxiliary unit (Hilfswillige), and from 1944 the Russian Liberation Army', ranks: { enlisted: 'Hilfswilliger', officer: 'an ROA lieutenant' }, pay: 6000, risk: 0.05, charge: 'Treason to the Motherland (Article 58-1)', sentence: 10, family: 'At home your family was registered as the family of a traitor.', end: 1945, after: 'repatriated', winner: AXIS_WIN, text: 'A recruiter walks the camp: food, boots and a German uniform for those who will serve as Hilfswillige, or in the Russian Liberation Army. Men are dying in the huts every night.' } },
    ],
    lib: { year: 1945, text: 'The war in Europe ended in Berlin, on 9 May by Moscow time.' },
  },
  {
    id: 'ph1941', nations: ['US', 'PH'], where: ['PH'], gate: 'ww2', axis: 'JP', from: 1941, to: 1942, by: 'Japan', name: 'the defence of the Philippines',
    mob: 'The Philippine Army had been called into the service of the United States in July 1941 (USAFFE). On 8 December, hours after Pearl Harbor, the bombers found the planes at Clark Field on the ground. All leave was cancelled.',
    lines: { 1941: ['the Lingayen Gulf landings', 'the withdrawal into Bataan under War Plan Orange'], 1942: ['the Abucay line on Bataan, on half rations', 'the Orion-Bagac line, on quarter rations and quinine', 'Corregidor and the Malinta Tunnel'] },
    result: 'capitulation', encircle: 0.15,
    end: 'Bataan surrendered on 9 April 1942, and Corregidor on 6 May.',
    pow: { men: 'Camp O\'Donnell, at the end of the Death March, then Cabanatuan', officers: 'Cabanatuan, and later a hell ship to the camps in Formosa, Japan and Manchuria', until: 1945, death: 0.25, filipino: 1942 },
    out: ['pow', 'guerrilla'],
    guerrilla: { name: 'the guerrillas in the hills (USAFIP North Luzon, the Hunters ROTC)' },
    resist: { occupation: 'ph', name: 'the guerrillas' },
    honour: { name: 'Philippine Defense Medal', citation: 'For the defence of the Philippines, December 1941 to May 1942.' },
    lib: { year: 1945, text: 'MacArthur came back at Leyte in October 1944; Manila was retaken, in ruins, in March 1945.', resistHonour: 'Philippine Liberation Medal', guerrillaNote: 'After the war the Rescission Act of 1946 took away the veterans\' benefits the Filipino soldiers had been promised. Some of them lived to see a lump sum in 2009.' },
  },
  {
    id: 'kr1950', nations: ['KR'], gate: 'koreanWar', from: 1950, to: 1950, by: 'North Korea', name: 'the defence of the South',
    mob: 'The North came across the 38th parallel before dawn on Sunday 25 June 1950, with much of the army away on weekend leave for the rice planting. Leave was cancelled; students were taken straight into the ranks.',
    lines: ['Kaesong and the Ongjin peninsula', 'the Uijeongbu corridor', 'Seoul, and the Han River bridge blown with refugees still on it', 'the Nakdong River on the Pusan Perimeter', 'Dabu-dong and the Bowling Alley'],
    result: 'repelled', encircle: 0.15,
    held: 'The Pusan Perimeter held. The landing at Incheon on 15 September broke the North\'s army, and Seoul was retaken.',
    // Approximation: South Korea's own service medal for the war, named in English.
    honour: { name: 'Korean War Service Medal', citation: 'For service in the defence of the Republic, 1950.' },
    pow: { men: 'a prisoner camp in the North', officers: 'a prisoner camp in the North', until: 1953 },
    offers: [
      { from: 1950, to: 1951, who: 'pow', d: { force: 'the Korean People\'s Army', ranks: { enlisted: 'Jeonsa (private)', officer: 'a KPA junior lieutenant' }, pay: 1500, risk: 0.08, charge: 'Going over to the enemy (National Security Act)', sentence: 10, family: 'In the South your family were questioned by the police, and the neighbours remembered.', end: 1953, after: 'stay', winner: () => 'stay', text: 'The North is pressing its prisoners into its own army. A political officer says it is that, or the camp.' } },
    ],
  },
  {
    id: 'kw1990', nations: ['KW'], gate: 'dated', from: 1990, to: 1990, by: 'Iraq', name: 'the invasion of Kuwait',
    mob: 'At two in the morning on 2 August 1990 the Republican Guard crossed the border. There was no mobilisation worth the name; much of the army was on summer leave.',
    lines: ['the Battle of the Bridges: the 35th Brigade on the Jahra road', 'Dasman Palace', 'the road south to the Saudi border'],
    result: 'fallen', encircle: 0.15,
    end: 'By the evening of 2 August Kuwait City had fallen. Iraq annexed the country within the week.',
    pow: { men: 'a prison in Iraq', officers: 'a prison in Iraq', until: 1991 },
    out: ['exile', 'pow', 'resist'],
    exile: { cc: 'SA', force: 'the Kuwaiti forces in Saudi Arabia', text: 'across the desert to Saudi Arabia, where the Kuwaiti brigades re-formed to go back in with the coalition' },
    resist: { occupation: 'kw', name: 'the Kuwaiti resistance' },
    lib: { year: 1991, text: 'Kuwait was liberated on 26 February 1991. The army came home at its old ranks. More than six hundred Kuwaitis taken to Iraq were never seen again.' },
  },
  {
    id: 'vn1975', nations: ['VN'], gate: 'vietnam', from: 1975, to: 1975, by: 'North Vietnam', name: 'the Ho Chi Minh Campaign',
    mob: 'The Northern divisions came down on Ban Me Thuot in March 1975; the highlands were abandoned, then Hue and Da Nang. All leave was cancelled, and there was nowhere left to go.',
    lines: ['Xuân Lộc, where the 18th Division held for twelve days', 'the road down from the highlands, Route 7B', 'the outer defences of Saigon'],
    result: 'fallen', encircle: 0.1, ends: 'The Republic of Vietnam ceased to exist on 30 April 1975.',
    end: 'Saigon fell on 30 April 1975. President Minh ordered the army to lay down its arms.',
    out: ['evacuate', 'camp', 'sea'],
    evacuate: { cc: 'US', text: 'You got out in the last days: a helicopter to a carrier in Operation Frequent Wind, or a crowded boat, then the camps on Guam and at Fort Chaffee.' },
    // Enlisted men were held for days or weeks; officers and officials for years (three on average, the senior ones ten or more).
    camp: { name: 'a re-education camp', men: [0, 1], officers: [3, 10], text: 'You reported as the new government ordered: ten days, they said, for the officers a month. Then the camps in the jungle and the north: labour, self-criticism, hunger.' },
    sea: { cc: 'US', death: 0.1, text: 'You went into hiding, and in the end onto a boat: the South China Sea, the pirates, and a camp in Malaysia before America.' },
  },
  {
    id: 'af2021', nations: ['AF'], gate: 'dated', from: 2021, to: 2021, by: 'the Taliban', name: 'the fall of the Republic',
    mob: 'After the Doha agreement and the American withdrawal, district after district fell or surrendered through the summer of 2021. Leave was cancelled; pay and ammunition were not coming.',
    lines: ['Lashkar Gah', 'Kandahar', 'Kunduz', 'the Kabul airport perimeter'],
    result: 'fallen', encircle: 0.1, ends: 'The Islamic Republic of Afghanistan fell on 15 August 2021.',
    end: 'The President flew out on 15 August 2021; the Taliban walked into Kabul.',
    out: ['evacuate', 'border', 'defect'],
    evacuate: { cc: 'US', text: 'You got through the crowd at the airport gate with your papers held up, onto the airlift: Qatar, then a base in America.' },
    border: { cc: 'PK', text: 'You went over the mountains to Pakistan with what you could carry.' },
    defect: { force: 'the Taliban', ranks: { enlisted: 'a fighter', officer: 'a fighter' }, pay: 0, risk: 0.05, charge: null, family: 'Your family were left alone, for now; a cousin in Kabul would not speak to you.', end: 2021, after: 'won', winner: () => 'invader', text: 'Make terms with the Taliban: hand over your weapon and the unit\'s, as whole corps did' },
    hideRisk: 0.08,
  },
  {
    id: 'ua2014', nations: ['UA'], gate: 'dated', from: 2014, to: 2015, by: 'Russia and its proxies', name: 'the war in the Donbas',
    mob: 'Partial mobilisation was declared on 17 March 2014, after Crimea. The army was hollow; volunteer battalions formed beside it.',
    lines: { 2014: ['Crimea: blockaded in barracks with the flag still up', 'Sloviansk', 'Donetsk airport, with the "cyborgs"', 'the Ilovaisk encirclement in August'], 2015: ['Debaltseve, and the withdrawal in February', 'the trenches at Avdiivka'] },
    result: 'held', encircle: 0.08,
    held: 'The line froze along the Minsk agreements. You had been in a real war; the country was only starting to believe it.',
    honour: { name: 'Combatant status (participant in combat operations)', citation: 'For taking part in the Anti-Terrorist Operation in the east.' },
    pow: { men: 'a cellar in Donetsk', officers: 'a cellar in Donetsk', until: 2015 },
    // In Crimea most of the servicemen there went over to Russia in 2014.
    defect: { inFight: true, cc: 'RU', force: 'the Russian armed forces', ranks: { enlisted: 'a Russian contract soldier', officer: 'a Russian officer' }, pay: 18000, risk: 0.04, charge: 'High treason (Article 111)', sentence: 12, family: 'Your parents, still in Ukraine, were questioned, and your brother stopped answering your calls.', end: null, after: null, winner: () => null, text: 'Go over to the Russian forces, as most of the units in Crimea did' },
  },
  {
    id: 'ua2022', nations: ['UA'], gate: 'dated', from: 2022, to: 2022, by: 'Russia', name: 'the full-scale invasion',
    mob: 'General mobilisation was decreed on 24 February 2022; men from 18 to 60 may not leave the country. All leave was cancelled. The queues at the recruiting offices went round the block.',
    lines: ['Hostomel airfield', 'Irpin and Bucha, on the approaches to Kyiv', 'Chernihiv', 'Kharkiv', 'Mariupol and the Azovstal works'],
    result: 'repelled', encircle: 0.08,
    held: 'By April the Russians had gone from the north: Kyiv held. In the east and the south the war went on.',
    honour: { name: 'Combatant status (participant in combat operations)', citation: 'For the defence of Ukraine, 2022.' },
    pow: { men: 'Olenivka, then a prison in Russia', officers: 'a prison in Russia', until: 2023 },
    defect: { inFight: true, cc: 'RU', force: 'the Russian armed forces', ranks: { enlisted: 'a Russian contract soldier', officer: 'a Russian officer' }, pay: 24000, risk: 0.1, charge: 'High treason (Article 111)', sentence: 15, family: 'Your family were questioned by the SBU, and in your town people spat at the name.', end: null, after: null, winner: () => null, text: 'Go over to the Russians' },
  },
  // Going over the other way: a Russian soldier in the invasion of 2022.
  {
    id: 'ru2022', nations: ['RU'], where: ['RU'], gate: 'dated', from: 2022, to: 2026, by: 'Russia', name: 'the invasion of Ukraine',
    result: 'defectOnly', odds: 0.12,
    title: 'Going Over',
    text: 'Ukraine runs a hotline for Russian soldiers who want to surrender, "I want to live". Some who crossed joined the Freedom of Russia Legion and fight on Ukraine\'s side.',
    pow: { men: 'a Ukrainian prisoner-of-war camp', officers: 'a Ukrainian prisoner-of-war camp', until: 9999 },
    defect: { cc: 'UA', force: 'the Freedom of Russia Legion', ranks: { enlisted: 'a legionnaire', officer: 'a legion officer' }, pay: 20000, risk: 0.15, charge: 'High treason (Article 275) and taking part in a terrorist organisation', sentence: 20, family: 'Men came to your mother\'s flat with a search warrant; your name was read out on state television.', end: null, after: null, winner: () => null, text: 'Cross the line, and join the Legion' },
  },
  // The Iraqi army in the hundred hours of February 1991.
  {
    id: 'iq1991', nations: ['IQ'], gate: 'dated', from: 1991, to: 1991, by: 'the coalition', name: 'the Gulf War',
    result: 'defectOnly', odds: 0.5,
    title: 'The Hundred Hours',
    text: 'Weeks of bombing, then the coalition armour came through the berms. Whole units are surrendering to anything that moves, even to helicopters.',
    pow: { men: 'a coalition prisoner camp in Saudi Arabia', officers: 'a coalition prisoner camp in Saudi Arabia', until: 1991 },
    defect: { force: 'the coalition', ranks: { enlisted: 'a prisoner who would not go back', officer: 'a prisoner who would not go back' }, pay: 0, risk: 0.04, charge: 'Desertion to the enemy', sentence: 15, family: 'Your family in Iraq were watched; a cousin lost his job at the ministry.', end: 1991, after: 'asylum', winner: () => 'defender', text: 'Go over, and refuse to be sent back' },
  },
  // The British Indian Army at Singapore, February 1942: some 45,000 Indian soldiers were taken.
  {
    id: 'in1942', nations: ['IN', 'GB'], where: ['IN'], gate: 'ww2', axis: 'JP', from: 1942, to: 1942, by: 'Japan', name: 'the fall of Singapore',
    result: 'defectOnly', odds: 0.12,
    title: 'Farrer Park',
    text: 'Singapore has surrendered, and your battalion with it. At Farrer Park the Indian prisoners were handed over to the Japanese, and Mohan Singh asked them to join an Indian National Army to fight the British for India.',
    pow: { men: 'a labour camp (New Guinea, or the Burma railway)', officers: 'a camp at Changi', until: 1945, death: 0.2 },
    defect: { force: 'the Indian National Army', ranks: { enlisted: 'a sepoy of the INA', officer: 'an INA officer' }, pay: 1200, risk: 0.05, charge: 'Waging war against the King-Emperor', sentence: 20, family: 'Your family heard nothing for three years.', end: 1945, after: 'redFort', winner: AXIS_WIN, text: 'Join the Indian National Army' },
  },
  // Not an invasion, but a home front: the uniformed services in the Blitz.
  { id: 'gb1940', nations: [], where: ['GB'], gate: 'ww2', from: 1940, to: 1941, by: 'Germany', name: 'the Blitz', result: 'homefront' },
];

/** What the uniformed civilians did (police, fire, ambulance, prisons, civil defence). */
export const CIVIL = {
  police: (n) => `${n}: the police stayed at their posts: the refugee roads, looting, the curfew, and orders from whoever held the town.`,
  fire: (n) => `${n}: the fire service went out to burning streets with broken mains and no water pressure.`,
  ems: (n) => `${n}: the ambulance crews drove through it, the wounded in the back and no road certain.`,
  corrections: (n) => `${n}: the prisons were evacuated, or opened, or held; nobody was sure of the orders.`,
  volunteer: (n) => `${n}: your civil-defence post was manned day and night: shelters, first aid, digging people out.`,
};
export const BLITZ = {
  police: 'The Blitz: nights of bombing, the wardens and the police pulling people out of the rubble, the unexploded bombs cordoned off until the squads came.',
  fire: 'The Blitz: the fire brigades and the Auxiliary Fire Service worked the docks and the City through the nights, with crews lent from across the country.',
  ems: 'The Blitz: the ambulance crews, many of them women volunteers, drove through the raids to the first-aid posts.',
  corrections: 'The Blitz: the prisons were bombed too; some prisoners were let out to help dig.',
};
