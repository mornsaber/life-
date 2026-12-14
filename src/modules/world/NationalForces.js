import { applyRankFamilies } from './RankFamilies.js';
import { fromPacks } from './packs/index.js';
import { eraYear } from './Eras.js';
/**
 * Every country's armed forces, laid over the military engine's US branch
 * templates (army, navy, airforce, marines, guard). A national branch keeps
 * the engine's specialties, promotion boards, deployments and discharges,
 * and brings its own name, ranks, training, bases, overseas postings, pay
 * level and combat exposure.
 *
 *   branches   template id → { name, icon, motto, basic, officerSchool, enlisted[9], officer[10] }
 *   bases      template id → [[regionId, base name]]
 *   overseas   template id → [[country, posting, years, accompaniable]]
 *   pay        multiplier on the engine's (US) pay scale, in PPP terms
 *   exposure   multiplier on combat exposure (Japan's forces don't fight abroad)
 *   conscription  see Conscription.js
 */

const ARMY_OFFICERS_EN = ['Second Lieutenant', 'Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel', 'Brigadier', 'Major General', 'Lieutenant General', 'General'];

export const FORCES = {
  CA: {
    pay: 0.9, exposure: 0.6,
    branches: {
      army: { name: 'Canadian Army', icon: '🍁', motto: 'Vigilamus pro te', basic: 'Basic Military Qualification at CFLRS Saint-Jean', officerSchool: 'Basic Military Officer Qualification at Saint-Jean',
        enlisted: ['Private (Basic)', 'Private (Trained)', 'Corporal', 'Master Corporal', 'Sergeant', 'Warrant Officer', 'Master Warrant Officer', 'Chief Warrant Officer', 'Chief Warrant Officer (Command)'],
        officer: ['Second Lieutenant', 'Lieutenant', 'Captain', 'Major', 'Lieutenant-Colonel', 'Colonel', 'Brigadier-General', 'Major-General', 'Lieutenant-General', 'General'] },
      navy: { name: 'Royal Canadian Navy', icon: '⚓', motto: 'Ready Aye Ready', basic: 'Basic Military Qualification at CFLRS Saint-Jean', officerSchool: 'Naval Officer Training Centre Venture',
        enlisted: ['Sailor Third Class', 'Sailor Second Class', 'Sailor First Class', 'Master Sailor', 'Petty Officer 2nd Class', 'Petty Officer 1st Class', 'Chief Petty Officer 2nd Class', 'Chief Petty Officer 1st Class', 'Command Chief Petty Officer'],
        officer: ['Acting Sub-Lieutenant', 'Sub-Lieutenant', 'Lieutenant(N)', 'Lieutenant-Commander', 'Commander', 'Captain(N)', 'Commodore', 'Rear-Admiral', 'Vice-Admiral', 'Admiral'] },
      airforce: { name: 'Royal Canadian Air Force', icon: '✈️', motto: 'Sic itur ad astra', basic: 'Basic Military Qualification at CFLRS Saint-Jean', officerSchool: 'Basic Military Officer Qualification at Saint-Jean',
        enlisted: ['Aviator (Basic)', 'Aviator (Trained)', 'Corporal', 'Master Corporal', 'Sergeant', 'Warrant Officer', 'Master Warrant Officer', 'Chief Warrant Officer', 'Chief Warrant Officer (Command)'],
        officer: ['Second Lieutenant', 'Lieutenant', 'Captain', 'Major', 'Lieutenant-Colonel', 'Colonel', 'Brigadier-General', 'Major-General', 'Lieutenant-General', 'General'] },
      guard: { name: 'Canadian Army Reserve', icon: '🛡️', motto: 'Citizen soldiers', basic: 'Basic Military Qualification (Reserve)', officerSchool: 'Basic Military Officer Qualification (Reserve)',
        enlisted: ['Private (Basic)', 'Private (Trained)', 'Corporal', 'Master Corporal', 'Sergeant', 'Warrant Officer', 'Master Warrant Officer', 'Chief Warrant Officer', 'Chief Warrant Officer (Command)'],
        officer: ['Second Lieutenant', 'Lieutenant', 'Captain', 'Major', 'Lieutenant-Colonel', 'Colonel', 'Brigadier-General', 'Major-General', 'Lieutenant-General', 'General'] },
    },
    bases: {
      army: [['calgary', 'CFB Edmonton (3rd Canadian Division)'], ['ottawa', 'Garrison Petawawa'], ['montreal', 'CFB Valcartier'], ['halifax', 'CFB Gagetown'], ['reddeer', 'CFB Wainwright'], ['kamloops', 'CFB Comox detachment']],
      navy: [['halifax', 'CFB Halifax'], ['vancouver', 'CFB Esquimalt']],
      airforce: [['ottawa', '8 Wing Trenton'], ['moosejaw', '15 Wing Moose Jaw'], ['reddeer', '4 Wing Cold Lake'], ['halifax', '14 Wing Greenwood'], ['thunderbay', '17 Wing detachment, Thunder Bay'], ['gaspe', '3 Wing Bagotville']],
    },
    overseas: {
      army: [['Latvia', 'NATO Multinational Brigade Latvia, Ādaži', 1, false], ['Germany', 'NATO Geilenkirchen', 3, true]],
      navy: [['Bahrain', 'Combined Maritime Forces', 1, false]],
      airforce: [['Germany', 'NATO AWACS, Geilenkirchen', 3, true], ['Kuwait', 'Operation IMPACT', 1, false]],
    },
  },
  GB: {
    pay: 0.78, exposure: 0.8,
    branches: {
      army: { name: 'British Army', icon: '🦁', motto: 'Be the Best', basic: 'Phase 1 training at ATC Pirbright', officerSchool: 'the Royal Military Academy Sandhurst',
        enlisted: ['Private', 'Lance Corporal', 'Corporal', 'Sergeant', 'Staff Sergeant', 'Warrant Officer Class 2', 'Warrant Officer Class 1', 'Warrant Officer Class 1 (Senior)', 'Army Sergeant Major'], officer: ARMY_OFFICERS_EN },
      navy: { name: 'Royal Navy', icon: '⚓', motto: 'Si vis pacem, para bellum', basic: 'HMS Raleigh', officerSchool: 'Britannia Royal Naval College, Dartmouth',
        enlisted: ['Able Rating (in training)', 'Able Rating', 'Leading Rating', 'Petty Officer', 'Chief Petty Officer', 'Warrant Officer Class 2', 'Warrant Officer Class 1', 'Warrant Officer Class 1 (Senior)', 'Warrant Officer to the Royal Navy'],
        officer: ['Midshipman', 'Sub-Lieutenant', 'Lieutenant', 'Lieutenant Commander', 'Commander', 'Captain', 'Commodore', 'Rear Admiral', 'Vice Admiral', 'Admiral'] },
      airforce: { name: 'Royal Air Force', icon: '✈️', motto: 'Per ardua ad astra', basic: 'RAF Halton', officerSchool: 'RAF College Cranwell',
        enlisted: ['Aircraftman', 'Leading Aircraftman', 'Senior Aircraftman', 'Corporal', 'Sergeant', 'Flight Sergeant', 'Warrant Officer', 'Master Aircrew', 'Chief of the Air Staff\'s Warrant Officer'],
        officer: ['Pilot Officer', 'Flying Officer', 'Flight Lieutenant', 'Squadron Leader', 'Wing Commander', 'Group Captain', 'Air Commodore', 'Air Vice-Marshal', 'Air Marshal', 'Air Chief Marshal'] },
      marines: { name: 'Royal Marines', icon: '🗡️', motto: 'Per mare per terram', basic: 'the Commando Training Centre, Lympstone', officerSchool: 'Young Officer training at Lympstone',
        enlisted: ['Marine', 'Lance Corporal', 'Corporal', 'Sergeant', 'Colour Sergeant', 'Warrant Officer Class 2', 'Warrant Officer Class 1', 'Warrant Officer Class 1 (Senior)', 'Corps Regimental Sergeant Major'], officer: ARMY_OFFICERS_EN },
      guard: { name: 'Army Reserve', icon: '🛡️', motto: 'Be the Best', basic: 'Reserve recruit training', officerSchool: 'the Reserve Commissioning Course at Sandhurst',
        enlisted: ['Private', 'Lance Corporal', 'Corporal', 'Sergeant', 'Staff Sergeant', 'Warrant Officer Class 2', 'Warrant Officer Class 1', 'Warrant Officer Class 1 (Senior)', 'Army Sergeant Major'], officer: ARMY_OFFICERS_EN },
    },
    bases: {
      army: [['cornwall', 'Tidworth Garrison'], ['birmingham', 'Catterick Garrison'], ['edinburgh', 'Redford Barracks'], ['cardiff', 'Brecon'], ['london', 'Aldershot Garrison'], ['belfast', 'Thiepval Barracks'], ['inverness', 'Fort George (3 SCOTS)'], ['lincoln', 'Prince William of Gloucester Barracks, Grantham'], ['kendal', 'Warcop Training Area']],
      navy: [['cornwall', 'HMNB Devonport'], ['glasgow', 'HMNB Clyde (Faslane)'], ['london', 'HMNB Portsmouth']],
      airforce: [['london', 'RAF Brize Norton'], ['inverness', 'RAF Lossiemouth'], ['lincoln', 'RAF Coningsby'], ['lincoln', 'RAF Waddington'], ['lincoln', 'RAF College Cranwell'], ['aberystwyth', 'RAF Valley (Anglesey)']],
      marines: [['cornwall', '42 Commando, Bickleigh'], ['glasgow', '45 Commando, Arbroath']],
    },
    overseas: {
      army: [['Estonia', 'Operation Cabrit, Tapa', 1, false], ['Cyprus', 'British Forces Cyprus, Dhekelia', 2, true], ['Brunei', 'British Forces Brunei', 3, true]],
      navy: [['Bahrain', 'UK Naval Support Facility', 2, true], ['Gibraltar', 'HMNB Gibraltar', 2, true]],
      airforce: [['Cyprus', 'RAF Akrotiri', 2, true], ['Falkland Islands', 'RAF Mount Pleasant', 1, false]],
      marines: [['Norway', 'Arctic deployment, Bardufoss', 1, false]],
    },
  },
  DE: {
    pay: 0.85, exposure: 0.5,
    branches: {
      army: { name: 'Heer (German Army)', icon: '🦅', motto: 'Wir. Dienen. Deutschland.', basic: 'Allgemeine Grundausbildung', officerSchool: 'the Offizierschule des Heeres, Dresden',
        enlisted: ['Schütze', 'Gefreiter', 'Obergefreiter', 'Hauptgefreiter', 'Unteroffizier', 'Feldwebel', 'Oberfeldwebel', 'Hauptfeldwebel', 'Oberstabsfeldwebel'],
        officer: ['Leutnant', 'Oberleutnant', 'Hauptmann', 'Major', 'Oberstleutnant', 'Oberst', 'Brigadegeneral', 'Generalmajor', 'Generalleutnant', 'General'] },
      navy: { name: 'Deutsche Marine', icon: '⚓', motto: 'Wir. Dienen. Deutschland.', basic: 'Marineunteroffizierschule Plön', officerSchool: 'the Marineschule Mürwik',
        enlisted: ['Matrose', 'Gefreiter', 'Obergefreiter', 'Hauptgefreiter', 'Maat', 'Bootsmann', 'Oberbootsmann', 'Hauptbootsmann', 'Oberstabsbootsmann'],
        officer: ['Leutnant zur See', 'Oberleutnant zur See', 'Kapitänleutnant', 'Korvettenkapitän', 'Fregattenkapitän', 'Kapitän zur See', 'Flottillenadmiral', 'Konteradmiral', 'Vizeadmiral', 'Admiral'] },
      airforce: { name: 'Luftwaffe', icon: '✈️', motto: 'Wir. Dienen. Deutschland.', basic: 'Allgemeine Grundausbildung (Luftwaffe)', officerSchool: 'the Offizierschule der Luftwaffe, Fürstenfeldbruck',
        enlisted: ['Flieger', 'Gefreiter', 'Obergefreiter', 'Hauptgefreiter', 'Unteroffizier', 'Feldwebel', 'Oberfeldwebel', 'Hauptfeldwebel', 'Oberstabsfeldwebel'],
        officer: ['Leutnant', 'Oberleutnant', 'Hauptmann', 'Major', 'Oberstleutnant', 'Oberst', 'Brigadegeneral', 'Generalmajor', 'Generalleutnant', 'General'] },
    },
    bases: {
      army: [['grafenwoehr', 'Truppenübungsplatz Grafenwöhr'], ['munich', 'Gebirgsjägerbrigade 23, Bad Reichenhall'], ['hamburg', 'Panzergrenadierbrigade 41, Neubrandenburg'], ['kaiserslautern', 'Division Schnelle Kräfte'], ['leipzig', 'Panzerbrigade 12']],
      navy: [['hamburg', 'Marinestützpunkt Kiel'], ['hamburg', 'Marinestützpunkt Wilhelmshaven']],
      airforce: [['cologne', 'Fliegerhorst Nörvenich'], ['munich', 'Taktisches Luftwaffengeschwader 74, Neuburg'], ['kaiserslautern', 'Fliegerhorst Büchel']],
    },
    overseas: {
      army: [['Lithuania', 'Panzerbrigade 45, Rūdninkai', 3, true], ['Kosovo', 'KFOR', 1, false]],
      navy: [['Lebanon', 'UNIFIL Maritime Task Force', 1, false]],
      airforce: [['Jordan', 'Al-Azraq Air Base', 1, false], ['United States', 'Holloman AFB training center', 3, true]],
    },
    conscription: 'questionnaire',
  },
  JP: {
    pay: 0.7, exposure: 0.1,
    branches: {
      army: { name: 'Japan Ground Self-Defense Force', icon: '🗾', motto: 'Defend the nation', basic: 'recruit training at a GSDF training unit', officerSchool: 'the GSDF Officer Candidate School, Kurume',
        enlisted: ['Private (2-shi)', 'Private First Class (1-shi)', 'Leading Private (Shichō)', 'Sergeant (3-sō)', 'Sergeant First Class (2-sō)', 'Master Sergeant (1-sō)', 'Sergeant Major (Sōchō)', 'Warrant Officer (Jun-i)', 'Senior Enlisted Advisor'],
        officer: ['Second Lieutenant (3-i)', 'First Lieutenant (2-i)', 'Captain (1-i)', 'Major (3-sa)', 'Lieutenant Colonel (2-sa)', 'Colonel (1-sa)', 'Major General (Shōho)', 'Lieutenant General (Shō)', 'Chief of Staff, GSDF', 'Chief of Staff, Joint Staff'] },
      navy: { name: 'Japan Maritime Self-Defense Force', icon: '⚓', motto: 'Guard the seas', basic: 'recruit training at Yokosuka', officerSchool: 'the MSDF Officer Candidate School, Etajima',
        enlisted: ['Seaman (2-shi)', 'Leading Seaman (1-shi)', 'Petty Officer (Shichō)', 'Petty Officer 3rd Class (3-sō)', 'Petty Officer 2nd Class (2-sō)', 'Petty Officer 1st Class (1-sō)', 'Chief Petty Officer (Sōchō)', 'Warrant Officer (Jun-i)', 'Senior Enlisted Advisor'],
        officer: ['Ensign (3-i)', 'Lieutenant JG (2-i)', 'Lieutenant (1-i)', 'Lieutenant Commander (3-sa)', 'Commander (2-sa)', 'Captain (1-sa)', 'Rear Admiral (Shōho)', 'Vice Admiral (Shō)', 'Chief of Staff, MSDF', 'Chief of Staff, Joint Staff'] },
      airforce: { name: 'Japan Air Self-Defense Force', icon: '✈️', motto: 'Guard the skies', basic: 'recruit training at Kumagaya', officerSchool: 'the ASDF Officer Candidate School, Nara',
        enlisted: ['Airman (2-shi)', 'Airman First Class (1-shi)', 'Leading Airman (Shichō)', 'Staff Sergeant (3-sō)', 'Technical Sergeant (2-sō)', 'Master Sergeant (1-sō)', 'Senior Master Sergeant (Sōchō)', 'Warrant Officer (Jun-i)', 'Senior Enlisted Advisor'],
        officer: ['Second Lieutenant (3-i)', 'First Lieutenant (2-i)', 'Captain (1-i)', 'Major (3-sa)', 'Lieutenant Colonel (2-sa)', 'Colonel (1-sa)', 'Major General (Shōho)', 'Lieutenant General (Shō)', 'Chief of Staff, ASDF', 'Chief of Staff, Joint Staff'] },
    },
    bases: {
      army: [['tokyo', 'Camp Asaka'], ['sapporo', 'Camp Makomanai'], ['fukuoka', 'Camp Kurume'], ['okinawa', 'Camp Naha'], ['osaka', 'Camp Itami']],
      navy: [['yokosuka', 'Yokosuka District'], ['osaka', 'Maizuru District'], ['fukuoka', 'Sasebo District']],
      airforce: [['tokyo', 'Iruma Air Base'], ['okinawa', 'Naha Air Base'], ['sapporo', 'Chitose Air Base'], ['fukuoka', 'Tsuiki Air Base']],
    },
    overseas: {
      army: [['Djibouti', 'JSDF Base Djibouti', 1, false]],
      navy: [['Djibouti', 'Deployment Surface Force for Counter-Piracy', 1, false]],
      airforce: [['Djibouti', 'JSDF Base Djibouti', 1, false]],
    },
  },
  KR: {
    pay: 0.6, exposure: 0.3,
    branches: {
      army: { name: 'Republic of Korea Army', icon: '🇰🇷', motto: 'Strong and trustworthy', basic: 'the Army Training Center, Nonsan', officerSchool: 'the Korea Army Academy at Yeongcheon',
        enlisted: ['Private (Ibyeong)', 'Private First Class (Ilbyeong)', 'Corporal (Sangbyeong)', 'Sergeant (Byeongjang)', 'Staff Sergeant (Hasa)', 'Sergeant First Class (Jungsa)', 'Master Sergeant (Sangsa)', 'Sergeant Major (Wonsa)', 'Warrant Officer (Junwi)'],
        officer: ['Second Lieutenant (Sowi)', 'First Lieutenant (Jungwi)', 'Captain (Daewi)', 'Major (Soryeong)', 'Lieutenant Colonel (Jungryeong)', 'Colonel (Daeryeong)', 'Brigadier General (Junjang)', 'Major General (Sojang)', 'Lieutenant General (Jungjang)', 'General (Daejang)'] },
      navy: { name: 'Republic of Korea Navy', icon: '⚓', motto: 'Protect the seas', basic: 'the Naval Education and Training Command, Jinhae', officerSchool: 'the Naval Officer Candidate School, Jinhae',
        enlisted: ['Seaman Recruit (Ibyeong)', 'Seaman Apprentice (Ilbyeong)', 'Seaman (Sangbyeong)', 'Leading Seaman (Byeongjang)', 'Petty Officer 3rd Class (Hasa)', 'Petty Officer 2nd Class (Jungsa)', 'Petty Officer 1st Class (Sangsa)', 'Chief Petty Officer (Wonsa)', 'Warrant Officer (Junwi)'],
        officer: ['Ensign (Sowi)', 'Lieutenant JG (Jungwi)', 'Lieutenant (Daewi)', 'Lieutenant Commander (Soryeong)', 'Commander (Jungryeong)', 'Captain (Daeryeong)', 'Rear Admiral LH (Junjang)', 'Rear Admiral (Sojang)', 'Vice Admiral (Jungjang)', 'Admiral (Daejang)'] },
      airforce: { name: 'Republic of Korea Air Force', icon: '✈️', motto: 'Guard the skies', basic: 'the Air Force Basic Military Training Wing, Jinju', officerSchool: 'the Air Force Officer Candidate School, Jinju',
        enlisted: ['Airman Basic (Ibyeong)', 'Airman (Ilbyeong)', 'Airman First Class (Sangbyeong)', 'Senior Airman (Byeongjang)', 'Staff Sergeant (Hasa)', 'Technical Sergeant (Jungsa)', 'Master Sergeant (Sangsa)', 'Chief Master Sergeant (Wonsa)', 'Warrant Officer (Junwi)'],
        officer: ['Second Lieutenant (Sowi)', 'First Lieutenant (Jungwi)', 'Captain (Daewi)', 'Major (Soryeong)', 'Lieutenant Colonel (Jungryeong)', 'Colonel (Daeryeong)', 'Brigadier General (Junjang)', 'Major General (Sojang)', 'Lieutenant General (Jungjang)', 'General (Daejang)'] },
      marines: { name: 'Republic of Korea Marine Corps', icon: '🦅', motto: 'Once a Marine, always a Marine', basic: 'the Marine Corps Training Center, Pohang', officerSchool: 'the Marine Officer Candidate School, Pohang',
        enlisted: ['Private (Ibyeong)', 'Private First Class (Ilbyeong)', 'Corporal (Sangbyeong)', 'Sergeant (Byeongjang)', 'Staff Sergeant (Hasa)', 'Sergeant First Class (Jungsa)', 'Master Sergeant (Sangsa)', 'Sergeant Major (Wonsa)', 'Warrant Officer (Junwi)'],
        officer: ['Second Lieutenant (Sowi)', 'First Lieutenant (Jungwi)', 'Captain (Daewi)', 'Major (Soryeong)', 'Lieutenant Colonel (Jungryeong)', 'Colonel (Daeryeong)', 'Brigadier General (Junjang)', 'Major General (Sojang)', 'Lieutenant General (Jungjang)', 'General (Daejang)'] },
    },
    bases: {
      army: [['pyeongtaek', 'Camp Humphreys (ROK Army liaison)'], ['suwon', 'Capital Defense Command'], ['seoul', 'Capital Mechanized Infantry Division'], ['pohang', '50th Infantry Division'], ['busan', '53rd Infantry Division']],
      navy: [['busan', 'Republic of Korea Fleet, Busan'], ['pyeongtaek', '2nd Fleet, Pyeongtaek'], ['jeju', 'Jeju Naval Base']],
      airforce: [['suwon', '10th Fighter Wing, Suwon'], ['pyeongtaek', 'Osan Air Base (ROKAF)'], ['busan', '5th Air Mobility Wing, Gimhae']],
      marines: [['pohang', '1st Marine Division, Pohang'], ['jeju', 'Jeju Defense Command']],
    },
    overseas: {
      army: [['Lebanon', 'Dongmyeong Unit (UNIFIL)', 1, false], ['South Sudan', 'Hanbit Unit (UNMISS)', 1, false], ['United Arab Emirates', 'Akh Unit', 1, false]],
      navy: [['Gulf of Aden', 'Cheonghae Unit', 1, false]],
    },
    conscription: 'korea',
  },
  IT: {
    pay: 0.7, exposure: 0.45,
    branches: {
      army: { name: 'Esercito Italiano', icon: '🇮🇹', motto: 'Salus rei publicae suprema lex esto', basic: 'the RAV training regiment', officerSchool: 'the Accademia Militare di Modena',
        enlisted: ['Soldato', 'Caporale', 'Caporal Maggiore', 'Caporal Maggiore Capo', 'Sergente', 'Sergente Maggiore', 'Maresciallo', 'Maresciallo Capo', 'Primo Luogotenente'],
        officer: ['Sottotenente', 'Tenente', 'Capitano', 'Maggiore', 'Tenente Colonnello', 'Colonnello', 'Generale di Brigata', 'Generale di Divisione', 'Generale di Corpo d\'Armata', 'Generale'] },
      navy: { name: 'Marina Militare', icon: '⚓', motto: 'Patria e onore', basic: 'the Scuola Sottufficiali, Taranto', officerSchool: 'the Accademia Navale, Livorno',
        enlisted: ['Comune di 2ª classe', 'Comune di 1ª classe', 'Sottocapo', 'Sottocapo Capo', 'Sergente', 'Secondo Capo', 'Capo di 3ª classe', 'Capo di 1ª classe', 'Primo Luogotenente'],
        officer: ['Guardiamarina', 'Sottotenente di Vascello', 'Tenente di Vascello', 'Capitano di Corvetta', 'Capitano di Fregata', 'Capitano di Vascello', 'Contrammiraglio', 'Ammiraglio di Divisione', 'Ammiraglio di Squadra', 'Ammiraglio'] },
      airforce: { name: 'Aeronautica Militare', icon: '✈️', motto: 'Virtute siderum tenus', basic: 'the Scuola Volontari, Taranto', officerSchool: 'the Accademia Aeronautica, Pozzuoli',
        enlisted: ['Aviere', 'Aviere Scelto', 'Primo Aviere', 'Primo Aviere Capo', 'Sergente', 'Sergente Maggiore', 'Maresciallo', 'Maresciallo Capo', 'Primo Luogotenente'],
        officer: ['Sottotenente', 'Tenente', 'Capitano', 'Maggiore', 'Tenente Colonnello', 'Colonnello', 'Generale di Brigata Aerea', 'Generale di Divisione Aerea', 'Generale di Squadra Aerea', 'Generale'] },
    },
    bases: {
      army: [['rome', 'Comando Forze Operative Terrestri'], ['vicenza', 'Caserma Ederle (Italian Army detachment)'], ['naples', 'Comando Forze Operative Sud'], ['aviano', 'Brigata Alpina Julia'], ['milan', 'Comando Militare Lombardia']],
      navy: [['naples', 'Naples naval base'], ['palermo', 'Augusta naval base'], ['rome', 'La Spezia naval base']],
      airforce: [['aviano', 'Aviano Air Base (Italian detachment)'], ['rome', 'Pratica di Mare'], ['palermo', 'Trapani-Birgi'], ['vicenza', 'Istrana']],
    },
    overseas: {
      army: [['Lebanon', 'UNIFIL Sector West', 1, false], ['Latvia', 'NATO eFP Latvia', 1, false], ['Kosovo', 'KFOR', 1, false]],
      navy: [['Djibouti', 'Base Militare Italiana di Supporto', 1, false]],
      airforce: [['Kuwait', 'Task Force Air Kuwait', 1, false]],
    },
  },
  MX: {
    pay: 0.32, exposure: 0.7,
    branches: {
      army: { name: 'Ejército Mexicano (SEDENA)', icon: '🇲🇽', motto: 'Lealtad, Honor, Valor', basic: 'basic training at a Centro de Adiestramiento', officerSchool: 'the Heroico Colegio Militar',
        enlisted: ['Recluta', 'Soldado', 'Cabo', 'Sargento Segundo', 'Sargento Primero', 'Sargento Primero (antiguo)', 'Subteniente (ascendido)', 'Teniente (ascendido)', 'Capitán Segundo (ascendido)'],
        officer: ['Subteniente', 'Teniente', 'Capitán Segundo', 'Capitán Primero', 'Mayor', 'Teniente Coronel', 'Coronel', 'General Brigadier', 'General de Brigada', 'General de División'] },
      navy: { name: 'Armada de México (SEMAR)', icon: '⚓', motto: 'Proteger a México', basic: 'the Centro de Capacitación Naval', officerSchool: 'the Heroica Escuela Naval Militar, Veracruz',
        enlisted: ['Marinero', 'Cabo', 'Tercer Maestre', 'Segundo Maestre', 'Primer Maestre', 'Primer Maestre (antiguo)', 'Teniente de Corbeta (ascendido)', 'Teniente de Fragata (ascendido)', 'Teniente de Navío (ascendido)'],
        officer: ['Guardiamarina', 'Teniente de Corbeta', 'Teniente de Fragata', 'Teniente de Navío', 'Capitán de Corbeta', 'Capitán de Fragata', 'Capitán de Navío', 'Contralmirante', 'Vicealmirante', 'Almirante'] },
      airforce: { name: 'Fuerza Aérea Mexicana', icon: '✈️', motto: 'Lealtad, Honor, Valor', basic: 'basic training at the Escuela Militar de Tropas Especialistas', officerSchool: 'the Colegio del Aire, Zapopan',
        enlisted: ['Recluta', 'Soldado', 'Cabo', 'Sargento Segundo', 'Sargento Primero', 'Sargento Primero (antiguo)', 'Subteniente (ascendido)', 'Teniente (ascendido)', 'Capitán Segundo (ascendido)'],
        officer: ['Subteniente', 'Teniente', 'Capitán Segundo', 'Capitán Primero', 'Mayor', 'Teniente Coronel', 'Coronel', 'General de Ala', 'General de Grupo', 'General de División'] },
    },
    bases: {
      army: [['cdmx', 'Campo Militar 1-A'], ['guadalajara', '15ª Zona Militar'], ['monterrey', '7ª Zona Militar'], ['merida', '32ª Zona Militar'], ['oaxaca', '28ª Zona Militar']],
      navy: [['cancun', 'Quinta Región Naval'], ['merida', 'Base Naval Yukalpetén'], ['cdmx', 'Secretaría de Marina headquarters']],
      airforce: [['cdmx', 'Base Aérea Militar No. 1, Santa Lucía'], ['monterrey', 'Base Aérea Militar No. 14'], ['guadalajara', 'Base Aérea Militar No. 5, Zapopan']],
    },
    overseas: {},
    conscription: 'smn',
  },
  PH: {
    pay: 0.28, exposure: 0.75,
    branches: {
      army: { name: 'Philippine Army', icon: '🇵🇭', motto: 'Serving the People, Securing the Land', basic: 'Candidate Soldier Course', officerSchool: 'the Philippine Military Academy, Baguio',
        enlisted: ['Private', 'Private First Class', 'Corporal', 'Sergeant', 'Staff Sergeant', 'Technical Sergeant', 'Master Sergeant', 'Senior Master Sergeant', 'Chief Master Sergeant'],
        officer: ['Second Lieutenant', 'First Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel', 'Brigadier General', 'Major General', 'Lieutenant General', 'General'] },
      navy: { name: 'Philippine Navy', icon: '⚓', motto: 'Para sa Bayan', basic: 'the Naval Education, Training and Doctrine Command', officerSchool: 'the Philippine Military Academy',
        enlisted: ['Apprentice Seaman', 'Seaman Second Class', 'Seaman First Class', 'Petty Officer III', 'Petty Officer II', 'Petty Officer I', 'Chief Petty Officer', 'Senior Chief Petty Officer', 'Master Chief Petty Officer'],
        officer: ['Ensign', 'Lieutenant Junior Grade', 'Lieutenant', 'Lieutenant Commander', 'Commander', 'Captain', 'Commodore', 'Rear Admiral', 'Vice Admiral', 'Admiral'] },
      airforce: { name: 'Philippine Air Force', icon: '✈️', motto: 'Guardians of Our Precious Skies', basic: 'Candidate Airman Course', officerSchool: 'the Philippine Military Academy',
        enlisted: ['Airman', 'Airman First Class', 'Sergeant', 'Staff Sergeant', 'Technical Sergeant', 'Master Sergeant', 'Senior Master Sergeant', 'Chief Master Sergeant', 'First Chief Master Sergeant'],
        officer: ['Second Lieutenant', 'First Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel', 'Brigadier General', 'Major General', 'Lieutenant General', 'General'] },
      marines: { name: 'Philippine Marine Corps', icon: '🦅', motto: 'Karangalan, Katungkulan, Katapatan', basic: 'Marine Basic Training', officerSchool: 'the Marine Officer Candidate Course',
        enlisted: ['Private', 'Private First Class', 'Corporal', 'Sergeant', 'Staff Sergeant', 'Technical Sergeant', 'Master Sergeant', 'Senior Master Sergeant', 'Chief Master Sergeant'],
        officer: ['Second Lieutenant', 'First Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel', 'Brigadier General', 'Major General', 'Lieutenant General', 'General'] },
    },
    bases: {
      army: [['manila', 'Fort Bonifacio'], ['angeles', 'Fort Magsaysay'], ['davao', '10th Infantry Division'], ['cebu', '3rd Infantry Division']],
      navy: [['manila', 'Naval Station Jose Andrada'], ['cebu', 'Naval Forces Central'], ['davao', 'Naval Forces Eastern Mindanao']],
      airforce: [['angeles', 'Clark Air Base'], ['manila', 'Villamor Air Base'], ['cebu', 'Mactan–Benito Ebuen Air Base']],
      marines: [['manila', 'Marine Barracks Rudiardo Brown'], ['davao', '2nd Marine Brigade']],
    },
    overseas: { navy: [['South China Sea', 'BRP Sierra Madre rotation, Ayungin Shoal', 1, false]] },
  },
  IN: {
    pay: 0.3, exposure: 0.75,
    branches: {
      army: { name: 'Indian Army', icon: '🇮🇳', motto: 'Service Before Self', basic: 'recruit training at a regimental centre', officerSchool: 'the Indian Military Academy, Dehradun',
        enlisted: ['Sepoy (Agniveer)', 'Lance Naik', 'Naik', 'Havildar', 'Naib Subedar', 'Subedar', 'Subedar Major', 'Honorary Lieutenant', 'Honorary Captain'],
        officer: ['Lieutenant', 'Captain', 'Major', 'Lieutenant Colonel', 'Colonel', 'Brigadier', 'Major General', 'Lieutenant General', 'Vice Chief of the Army Staff', 'General (Chief of the Army Staff)'] },
      navy: { name: 'Indian Navy', icon: '⚓', motto: 'Shaṃ No Varuṇaḥ', basic: 'INS Chilka', officerSchool: 'the Indian Naval Academy, Ezhimala',
        enlisted: ['Sailor (Agniveer)', 'Seaman 1', 'Leading Seaman', 'Petty Officer', 'Chief Petty Officer', 'Master Chief Petty Officer 2nd Class', 'Master Chief Petty Officer 1st Class', 'Honorary Sub Lieutenant', 'Honorary Lieutenant'],
        officer: ['Sub Lieutenant', 'Lieutenant', 'Lieutenant Commander', 'Commander', 'Captain', 'Commodore', 'Rear Admiral', 'Vice Admiral', 'Vice Chief of the Naval Staff', 'Admiral'] },
      airforce: { name: 'Indian Air Force', icon: '✈️', motto: 'Touch the Sky with Glory', basic: 'Airmen Training School, Belagavi', officerSchool: 'the Air Force Academy, Dundigal',
        enlisted: ['Airman (Agniveer)', 'Leading Aircraftman', 'Corporal', 'Sergeant', 'Junior Warrant Officer', 'Warrant Officer', 'Master Warrant Officer', 'Honorary Flying Officer', 'Honorary Flight Lieutenant'],
        officer: ['Flying Officer', 'Flight Lieutenant', 'Squadron Leader', 'Wing Commander', 'Group Captain', 'Air Commodore', 'Air Vice Marshal', 'Air Marshal', 'Vice Chief of the Air Staff', 'Air Chief Marshal'] },
    },
    bases: {
      army: [['delhi', 'Delhi Cantonment'], ['varanasi', 'Varanasi Cantonment'], ['kolkata', 'Eastern Command, Fort William'], ['bengaluru', 'ASC Centre, Bengaluru'], ['chennai', 'Dakshin Bharat Area']],
      navy: [['mumbai', 'Western Naval Command'], ['chennai', 'INS Adyar'], ['kolkata', 'INS Netaji Subhas']],
      airforce: [['delhi', 'Air Force Station Palam'], ['bengaluru', 'Air Force Station Yelahanka'], ['chennai', 'Air Force Station Tambaram']],
    },
    overseas: {
      army: [['Democratic Republic of the Congo', 'MONUSCO', 1, false], ['Lebanon', 'UNIFIL', 1, false], ['South Sudan', 'UNMISS', 1, false]],
      navy: [['Gulf of Aden', 'anti-piracy patrol', 1, false]],
    },
  },
  AU: {
    pay: 0.95, exposure: 0.5,
    branches: {
      army: { name: 'Australian Army', icon: '🦘', motto: 'Serving Australia', basic: 'the Army Recruit Training Centre, Kapooka', officerSchool: 'the Royal Military College, Duntroon',
        enlisted: ['Private', 'Lance Corporal', 'Corporal', 'Sergeant', 'Staff Sergeant', 'Warrant Officer Class 2', 'Warrant Officer Class 1', 'Warrant Officer Class 1 (RSM)', 'Regimental Sergeant Major of the Army'], officer: ARMY_OFFICERS_EN },
      navy: { name: 'Royal Australian Navy', icon: '⚓', motto: 'Serving Australia with Pride', basic: 'HMAS Cerberus (Recruit School)', officerSchool: 'HMAS Creswell',
        enlisted: ['Seaman', 'Able Seaman', 'Leading Seaman', 'Petty Officer', 'Chief Petty Officer', 'Warrant Officer', 'Warrant Officer (Command)', 'Warrant Officer (Fleet)', 'Warrant Officer of the Navy'],
        officer: ['Midshipman', 'Sub-Lieutenant', 'Lieutenant', 'Lieutenant Commander', 'Commander', 'Captain', 'Commodore', 'Rear Admiral', 'Vice Admiral', 'Admiral'] },
      airforce: { name: 'Royal Australian Air Force', icon: '✈️', motto: 'Per ardua ad astra', basic: 'Recruit training at RAAF Base Wagga', officerSchool: 'Officers\' Training School, RAAF Base East Sale',
        enlisted: ['Aircraftman', 'Leading Aircraftman', 'Corporal', 'Sergeant', 'Flight Sergeant', 'Warrant Officer', 'Warrant Officer (Wing)', 'Warrant Officer (Command)', 'Warrant Officer of the Air Force'],
        officer: ['Pilot Officer', 'Flying Officer', 'Flight Lieutenant', 'Squadron Leader', 'Wing Commander', 'Group Captain', 'Air Commodore', 'Air Vice-Marshal', 'Air Marshal', 'Air Chief Marshal'] },
      guard: { name: 'Army Reserve', icon: '🛡️', motto: 'Serving Australia', basic: 'Reserve recruit training at Kapooka', officerSchool: 'the Royal Military College (Reserve)',
        enlisted: ['Private', 'Lance Corporal', 'Corporal', 'Sergeant', 'Staff Sergeant', 'Warrant Officer Class 2', 'Warrant Officer Class 1', 'Warrant Officer Class 1 (RSM)', 'Regimental Sergeant Major of the Army'], officer: ARMY_OFFICERS_EN },
    },
    bases: {
      army: [['townsville', 'Lavarack Barracks'], ['darwin', 'Robertson Barracks'], ['brisbane', 'Gallipoli Barracks, Enoggera'], ['sydney', 'Holsworthy Barracks'], ['adelaide', 'RAAF Base Edinburgh (7 RAR)'], ['canberra', 'Royal Military College, Duntroon'], ['toowoomba', 'Army Aviation Centre Oakey'], ['launceston', 'Paterson Barracks'], ['alicesprings', 'Joint Defence Facility Pine Gap']],
      navy: [['sydney', 'Fleet Base East (HMAS Kuttabul)'], ['perth', 'Fleet Base West (HMAS Stirling)'], ['darwin', 'HMAS Coonawarra']],
      airforce: [['sydney', 'RAAF Base Richmond'], ['brisbane', 'RAAF Base Amberley'], ['darwin', 'RAAF Base Darwin'], ['townsville', 'RAAF Base Townsville'], ['darwin', 'RAAF Base Tindal'], ['mildura', 'RAAF Base East Sale']],
    },
    overseas: {
      army: [['Malaysia', 'Rifle Company Butterworth', 1, false], ['Middle East', 'Operation Okra', 1, false], ['Solomon Islands', 'regional assistance mission', 1, false]],
      navy: [['Bahrain', 'Combined Maritime Forces', 1, false], ['South China Sea', 'Indo-Pacific Endeavour', 1, false]],
      airforce: [['United Arab Emirates', 'Al Minhad Air Base', 1, false]],
    },
  },
  FR: {
    pay: 0.7, exposure: 0.9,
    branches: {
      army: { name: 'Armée de Terre', icon: '🇫🇷', motto: 'Honneur et Patrie', basic: 'formation générale initiale at a regiment', officerSchool: 'the École spéciale militaire de Saint-Cyr',
        enlisted: ['Soldat de 2e classe', 'Soldat de 1re classe', 'Caporal', 'Caporal-chef', 'Sergent', 'Sergent-chef', 'Adjudant', 'Adjudant-chef', 'Major'],
        officer: ['Sous-lieutenant', 'Lieutenant', 'Capitaine', 'Commandant', 'Lieutenant-colonel', 'Colonel', 'Général de brigade', 'Général de division', 'Général de corps d\'armée', 'Général d\'armée'] },
      navy: { name: 'Marine nationale', icon: '⚓', motto: 'Honneur, Patrie, Valeur, Discipline', basic: 'the Centre de formation maritime, Hourtin', officerSchool: 'the École navale, Brest',
        enlisted: ['Matelot', 'Matelot breveté', 'Quartier-maître de 2e classe', 'Quartier-maître de 1re classe', 'Second-maître', 'Maître', 'Premier maître', 'Maître principal', 'Major'],
        officer: ['Aspirant', 'Enseigne de vaisseau de 2e classe', 'Enseigne de vaisseau de 1re classe', 'Lieutenant de vaisseau', 'Capitaine de corvette', 'Capitaine de frégate', 'Capitaine de vaisseau', 'Contre-amiral', 'Vice-amiral', 'Amiral'] },
      airforce: { name: 'Armée de l\'Air et de l\'Espace', icon: '✈️', motto: 'Faire face', basic: 'BA 721 Rochefort', officerSchool: 'the École de l\'air et de l\'espace, Salon-de-Provence',
        enlisted: ['Aviateur de 2e classe', 'Aviateur de 1re classe', 'Caporal', 'Caporal-chef', 'Sergent', 'Sergent-chef', 'Adjudant', 'Adjudant-chef', 'Major'],
        officer: ['Sous-lieutenant', 'Lieutenant', 'Capitaine', 'Commandant', 'Lieutenant-colonel', 'Colonel', 'Général de brigade aérienne', 'Général de division aérienne', 'Général de corps aérien', 'Général d\'armée aérienne'] },
      // The Foreign Legion takes volunteers of any nationality; after three years they may apply to become French.
      marines: { name: 'Légion étrangère', icon: '🎖️', motto: 'Legio Patria Nostra', basic: 'the 4e régiment étranger, Castelnaudary', officerSchool: 'Saint-Cyr (Legion officers come from the army)', openToForeigners: true,
        enlisted: ['Légionnaire de 2e classe', 'Légionnaire de 1re classe', 'Caporal', 'Caporal-chef', 'Sergent', 'Sergent-chef', 'Adjudant', 'Adjudant-chef', 'Major'],
        officer: ['Sous-lieutenant', 'Lieutenant', 'Capitaine', 'Commandant', 'Lieutenant-colonel', 'Colonel', 'Général de brigade', 'Général de division', 'Général de corps d\'armée', 'Général d\'armée'] },
      guard: { name: 'Réserve opérationnelle', icon: '🛡️', motto: 'Honneur et Patrie', basic: 'formation militaire initiale du réserviste', officerSchool: 'the reserve officer course at Saint-Cyr',
        enlisted: ['Soldat de 2e classe', 'Soldat de 1re classe', 'Caporal', 'Caporal-chef', 'Sergent', 'Sergent-chef', 'Adjudant', 'Adjudant-chef', 'Major'],
        officer: ['Sous-lieutenant', 'Lieutenant', 'Capitaine', 'Commandant', 'Lieutenant-colonel', 'Colonel', 'Général de brigade', 'Général de division', 'Général de corps d\'armée', 'Général d\'armée'] },
    },
    bases: {
      army: [['paris', 'Fort de Vincennes'], ['strasbourg', 'Quartier Lizé (2e division blindée)'], ['lyon', 'Quartier Général-Frère'], ['bordeaux', 'Camp de Souge'], ['toulouse', '11e brigade parachutiste'], ['marseille', 'Camp de Carpiagne']],
      navy: [['toulon', 'Base navale de Toulon'], ['brest', 'Base navale de Brest']],
      airforce: [['bordeaux', 'BA 106 Bordeaux-Mérignac'], ['marseille', 'BA 701 Salon-de-Provence'], ['strasbourg', 'BA 133 Nancy-Ochey']],
      marines: [['marseille', '1er régiment étranger, Aubagne'], ['toulouse', '4e régiment étranger, Castelnaudary'], ['toulon', '1er régiment étranger de cavalerie, Carpiagne']],
    },
    overseas: {
      army: [['Djibouti', 'Forces françaises stationnées à Djibouti', 2, true], ['Côte d\'Ivoire', 'Forces françaises en Côte d\'Ivoire', 2, true], ['Estonia', 'Mission Lynx', 1, false], ['Lebanon', 'UNIFIL', 1, false]],
      navy: [['Djibouti', 'Base navale de Djibouti', 2, true], ['New Caledonia', 'Forces armées en Nouvelle-Calédonie', 2, true]],
      airforce: [['United Arab Emirates', 'Base aérienne 104 Al Dhafra', 2, true], ['Jordan', 'Opération Chammal', 1, false]],
      marines: [['French Guiana', '3e régiment étranger d\'infanterie', 2, true], ['Mayotte', 'Détachement de Légion étrangère de Mayotte', 2, true]],
    },
  },
};
fromPacks(FORCES, 'FORCES');
// Countries built from a short spec get their own ranks in place of the generic table (RankFamilies.js).
applyRankFamilies(FORCES);

/*
 * The US has two uniformed services that aren't armed forces: the Public Health Service
 * Commissioned Corps and the NOAA Corps. Few countries have anything quite like them; the nearest
 * equivalents are laid over the same templates ('usphs', 'noaa'):
 *   Health     the joint military medical services (Britain's Defence Medical Services, France's
 *              Service de santé des armées, Germany's Sanitätsdienst — its own service branch),
 *              commissioned doctors, nurses, pharmacists and health scientists. They are armed
 *              forces, so they go to war (behind the line), unlike the USPHS.
 *   Ocean      Canada's civilian Coast Guard (science ships, icebreakers, surveys), the Japan Coast
 *              Guard's hydrographic department, and the navies' survey flotillas elsewhere.
 * Countries without one simply don't list it.
 */
const HEALTH_CORPS = {
  GB: ['Defence Medical Services', 'In arduis fidelis', 'the Defence Medical Academy, Whittington'],
  CA: ['Canadian Forces Health Services', 'Militi succurrimus', 'the CF Health Services Training Centre, Borden'],
  AU: ['Joint Health Command', 'Ready to care', 'the Army Logistic Training Centre, Bandiana'],
  NZ: ['Defence Health', 'Ready to care', 'the Defence Health School, Burnham'],
  FR: ['Service de santé des armées', 'Pro patria et humanitate', 'the École de santé des armées, Lyon-Bron', 'the École du Val-de-Grâce'],
  DE: ['Sanitätsdienst der Bundeswehr', 'Wir. Dienen. Deutschland.', 'the Sanitätsakademie der Bundeswehr, Munich', null, ['Leutnant (Sanitätsoffizier-Anwärter)', 'Oberleutnant', 'Stabsarzt', 'Oberstabsarzt', 'Oberfeldarzt', 'Oberstarzt', 'Generalarzt', 'Generalstabsarzt', 'Generaloberstabsarzt', 'Generaloberstabsarzt (Inspekteur)']],
  IT: ['Corpo sanitario dell\'Esercito', 'Per la salute del soldato', 'the Scuola di Sanità e Veterinaria Militare, Rome'],
  ES: ['Cuerpo Militar de Sanidad', 'Por la salud de los ejércitos', 'the Escuela Militar de Sanidad, Madrid'],
  NL: ['Defensie Gezondheidszorg Organisatie', 'Zorg voor de zorg', 'the Defensie Gezondheidszorg Opleidingscentrum, Hilversum'],
  JP: ['JSDF Medical Service', 'To protect lives', 'the National Defense Medical College, Tokorozawa'],
  KR: ['Armed Forces Medical Command', 'Saving lives', 'the Armed Forces Medical School, Daejeon'],
  IN: ['Armed Forces Medical Services', 'Sarve Santu Niramaya', 'the Armed Forces Medical College, Pune'],
  IL: ['IDF Medical Corps', 'For the life of every soldier', 'the IDF School of Military Medicine'],
  SG: ['SAF Medical Corps', 'Fit to fight', 'the SAF Medical Training Institute'],
  BR: ['Serviço de Saúde do Exército', 'Saúde e vida', 'the Escola de Saúde do Exército, Rio de Janeiro'],
};
for (const [cc, [name, motto, school, officerSchool, officer]] of Object.entries(HEALTH_CORPS)) {
  const f = FORCES[cc];
  if (!f?.branches?.army) continue;
  f.branches.usphs = { name, icon: '⚕️', motto, basic: school, officerSchool: officerSchool ?? school, enlisted: [], officer: officer ?? f.branches.army.officer, nonCombat: false, healthCorps: true, desc: `${name}: commissioned doctors, nurses, pharmacists and health officers of the armed forces. They deploy with the fighting units, behind the line.` };
}
const NAVY_SURVEY = (cc, name, desc) => (FORCES[cc]?.branches?.navy ? { name, icon: '🌊', motto: 'Charting the seas', basic: FORCES[cc].branches.navy.basic, officerSchool: FORCES[cc].branches.navy.officerSchool, enlisted: [], officer: FORCES[cc].branches.navy.officer, nonCombat: false, desc } : null);
const OCEAN_CORPS = {
  CA: { name: 'Canadian Coast Guard', icon: '🍁', motto: 'Safety first, service always', basic: 'the Canadian Coast Guard College, Sydney (Nova Scotia)', officerSchool: 'the Canadian Coast Guard College', enlisted: [], officer: ['Officer Cadet', 'Third Officer', 'Second Officer', 'First Officer', 'Chief Officer', 'Commanding Officer', 'Senior Commanding Officer', 'Superintendent', 'Assistant Commissioner', 'Commissioner'], civilian: true, desc: 'A civilian fleet in uniform: science and fisheries ships, icebreakers in the Arctic, hydrographic surveys and search and rescue.' },
  JP: { name: 'JCG Hydrographic and Oceanographic Department', icon: '🌊', motto: 'Guarding the seas', basic: 'the Japan Coast Guard Academy, Kure', officerSchool: 'the Japan Coast Guard Academy, Kure', enlisted: [], officer: ['Coast Guard Officer 3rd Grade', 'Coast Guard Officer 2nd Grade', 'Coast Guard Officer 1st Grade', 'Coast Guard Inspector 3rd Grade', 'Coast Guard Inspector 2nd Grade', 'Coast Guard Inspector 1st Grade', 'Superintendent 3rd Grade', 'Superintendent 2nd Grade', 'Superintendent 1st Grade', 'Commandant'], civilian: true, desc: 'The Japan Coast Guard\'s survey ships and oceanographers: seafloor charts, tides, and volcanic islands that appear overnight.' },
  GB: NAVY_SURVEY('GB', 'Royal Navy Hydrographic Branch', 'Survey ships and the hydrographers who chart the world\'s oceans for the Admiralty charts.'),
  AU: NAVY_SURVEY('AU', 'Australian Hydrographic Service', 'The Navy\'s survey ships charting the Australian continental shelf and the Antarctic approaches.'),
  FR: NAVY_SURVEY('FR', 'Service hydrographique et océanographique de la Marine (SHOM)', 'The Navy\'s hydrographers and oceanographers.'),
  IN: NAVY_SURVEY('IN', 'Indian Naval Hydrographic Department', 'Survey ships charting the Indian Ocean.'),
};
for (const [cc, def] of Object.entries(OCEAN_CORPS)) if (def && FORCES[cc]) FORCES[cc].branches.noaa = def;
// Corps with no enlisted ranks (survey services, health corps) take commissioned officers only;
// they fight, when they do, at sea (survey ships) or ashore (field hospitals).
for (const f of Object.values(FORCES)) for (const b of Object.values(f?.branches ?? {})) {
  if (Array.isArray(b.enlisted) && !b.enlisted.length && b.officer?.length) b.officerOnly = true;
  if (b === f.branches.noaa) b.theater ??= 'naval';
  if (b === f.branches.usphs) b.theater ??= 'ground';
}

/** The national branch laid over a template, or null. */
export function nationalBranch(countryId, templateId) {
  const def = FORCES[countryId]?.branches?.[templateId];
  return def ? { ...def, warrant: [], country: countryId } : null;
}

/**
 * Where a country's "guard" entry is just its army's reserve (the British Army Reserve, Canada's
 * Primary Reserve, the IDF's miluim), part-time soldiers join that — the army itself has no second
 * reserve. Home guards, national guards and gendarmeries are separate forces and don't count.
 */
export const armyReserveIsGuard = (countryId) => /reserv|miluim|nsmen|miliz|askar wataniah|tiro de guerra/i.test(FORCES[countryId]?.branches?.guard?.name ?? '');

/** Template ids of a country's forces, in display order. */
export const nationalBranchIds = (countryId) => Object.keys(FORCES[countryId]?.branches ?? {});
export const nationalBases = (countryId, templateId) => FORCES[countryId]?.bases?.[templateId] ?? FORCES[countryId]?.bases?.army ?? [];
export const nationalOverseas = (countryId, templateId) => FORCES[countryId]?.overseas?.[templateId] ?? [];
export const nationalPay = (countryId) => FORCES[countryId]?.pay ?? 1;
export const nationalExposure = (countryId) => FORCES[countryId]?.exposure ?? 1;

/**
 * How often a country's forces actually fight outside a war: the chance a peacetime tour
 * abroad sees combat, relative to the US. Most militaries' deployments are deterrence
 * (the Baltic), training, peacekeeping or disaster relief — Japan's and Ireland's almost
 * never see a shot fired; France's Sahel and Indian and Philippine counter-insurgency do.
 */
export const COMBAT_TEMPO = {
  US: 1, GB: 0.35, FR: 0.5, AU: 0.15, CA: 0.1, DE: 0.08, IT: 0.08, JP: 0.01, KR: 0.03,
  MX: 0.35, PH: 0.5, IN: 0.45, NZ: 0.05, IE: 0.04, NL: 0.08, SE: 0.03, ES: 0.08, BR: 0.12,
};
fromPacks(COMBAT_TEMPO, 'COMBAT_TEMPO');
export const combatTempo = (countryId) => (!countryId || countryId === 'US' ? 1 : COMBAT_TEMPO[countryId] ?? 0.2);

/**
 * The highest officer grade a country's forces have (0 = second lieutenant … 9 = full general or
 * admiral): small forces stop short. New Zealand's and Ireland's chiefs are lieutenant generals;
 * Malta's a brigadier; Papua New Guinea's and Brunei's major generals. Countries not listed have
 * four-star chiefs. (Five-star ranks are for great wars: Wartime.js FIVE_STAR_NATIONS.)
 */
export const TOP_GRADE = {
  NZ: 8, IE: 8, CH: 8, IL: 8, EE: 8, LV: 8, LT: 8, LU: 8, CY: 8, JM: 8, GH: 8, XK: 8, BA: 8, BT: 8, SO: 8, SS: 8, TD: 8, NE: 8, ML: 8,
  PG: 7, BN: 7, GM: 7, MW: 7, DJ: 7, CF: 7, LR: 7, GW: 7,
  MT: 6, TO: 6, BS: 6, VU: 5, SB: 5, MH: 4,
};
export const topOfficerGrade = (countryId) => TOP_GRADE[countryId] ?? 9;

/**
 * How big a country's forces are (active strength, today):
 *   large   over ~150,000: corps, armies and military districts above the division
 *   medium  ~30,000–150,000: brigades and divisions, a field army at the top
 *   small   ~5,000–30,000: a brigade or two; the army's chief is its top commander
 *   micro   under ~5,000: a battalion and a patrol boat; one or two colonels' posts
 * Size decides which commands exist and how scarce senior promotions are. Countries not listed
 * are medium (or small/micro where their top rank says so). In the world wars the belligerents
 * swelled; the 19th-century US Army was tiny between its wars.
 */
export const FORCE_SIZE = {
  US: 'large', CN: 'large', IN: 'large', RU: 'large', KP: 'large', KR: 'large', PK: 'large', IR: 'large', VN: 'large', EG: 'large', TR: 'large',
  ID: 'large', TH: 'large', BR: 'large', CO: 'large', FR: 'large', JP: 'large', SA: 'large', MX: 'large', UA: 'large', MM: 'large', PL: 'large', DE: 'large', IT: 'large', GB: 'large', TW: 'large', IL: 'large',
  AU: 'medium', CA: 'medium', ES: 'medium', NL: 'medium', GR: 'medium', RO: 'medium', ZA: 'medium', AR: 'medium', CL: 'medium', PE: 'medium', SG: 'medium', MY: 'medium', PH: 'medium', NG: 'medium', MA: 'medium', DZ: 'medium',
  NZ: 'small', IE: 'small', DK: 'small', NO: 'small', FI: 'small', SE: 'small', BE: 'small', PT: 'small', AT: 'small', CH: 'small', CZ: 'small', HU: 'small', BG: 'small', RS: 'small', HR: 'small', SK: 'small', SI: 'small',
  EE: 'small', LV: 'small', LT: 'small', CY: 'small', KE: 'small', GH: 'small', UY: 'small', BN: 'small', NA: 'small', BW: 'small', AL: 'small', MK: 'small', ME: 'micro', IS: 'micro',
  MT: 'micro', LU: 'micro', JM: 'micro', BS: 'micro', PG: 'micro', FJ: 'micro', TO: 'micro', VU: 'micro', SB: 'micro', MH: 'micro', CR: 'micro', PA: 'small', TT: 'micro', BZ: 'micro', GM: 'micro', DJ: 'micro',
};
fromPacks(FORCE_SIZE, 'FORCE_SIZE');
const SIZES = ['micro', 'small', 'medium', 'large'];
const WORLD_WAR_POWERS = ['GB', 'FR', 'DE', 'IT', 'JP', 'US', 'RU', 'CA', 'AU', 'NZ', 'IN', 'ZA', 'PL', 'BE', 'NL'];
/** A force's size in the year being played. */
export function forceSizeOf(cc = 'US') {
  const y = eraYear();
  let size = FORCE_SIZE[cc] ?? (topOfficerGrade(cc) <= 6 ? 'micro' : topOfficerGrade(cc) <= 8 ? 'small' : 'medium');
  if (cc === 'US') size = y < 1861 || (y > 1865 && y < 1898) ? 'small' : y < 1941 && !(y >= 1917 && y <= 1918) ? 'medium' : 'large';
  if (WORLD_WAR_POWERS.includes(cc) && ((y >= 1914 && y <= 1918) || (y >= 1939 && y <= 1945))) size = SIZES[Math.min(3, SIZES.indexOf(size) + 1)];
  return size;
}
/** How much harder senior promotion is in a smaller force (fewer posts above each rank). */
export const SIZE_PROMOTION = { micro: 0.55, small: 0.75, medium: 0.9, large: 1 };
export const SIZE_LABEL = {
  micro: 'Very small — a battalion or two; few posts above major',
  small: 'Small — a brigade or two; senior posts are scarce',
  medium: 'Mid-sized — brigades and divisions',
  large: 'Large — corps, armies and military districts',
};

