import type { AppLanguage } from '@/i18n/translations';

export type DisasterId = 'flood' | 'cyclone' | 'fire' | 'earthquake';

export type NdmaGuideCard = {
  id: DisasterId;
  title: string;
  summary: string;
  doNow: readonly string[];
  neverDo: readonly string[];
  after: readonly string[];
  sourceTitle: string;
  sourceUrl: string;
};

/**
 * Bundled offline guidance cards based on National Disaster Management Authority (NDMA),
 * Government of India public Do's & Don'ts guidelines (English & Tamil).
 */
export const NDMA_GUIDES_BY_LANG: Record<AppLanguage, readonly NdmaGuideCard[]> = {
  en: [
    {
      id: 'flood',
      title: 'Flood',
      summary:
        'Move to higher ground early and stay away from moving or standing floodwater.',
      doNow: [
        'Move immediately to higher ground or a designated relief shelter.',
        'Turn off electricity, gas, and water supply at the main switches if safe.',
        'Keep an emergency kit with drinking water, dry food, torch, and essential medicines.',
        'Listen to official IMD and district administration alerts for updates.',
      ],
      neverDo: [
        'Never walk, swim, or drive through moving or standing floodwater.',
        'Never touch electrical appliances, poles, or wet switches.',
        'Never drink untreated floodwater or eat food that touched floodwater.',
        'Never ignore evacuation orders from local authorities.',
      ],
      after: [
        'Return home only after authorities declare the area safe.',
        'Check for structural cracks, gas leaks, and damaged wiring before entering.',
        'Boil or purify water and clean contaminated surfaces with disinfectant.',
        'Document damage carefully and watch for snakes or waterborne hazards.',
      ],
      sourceTitle: 'NDMA India — Floods (Do’s & Don’ts)',
      sourceUrl: 'https://ndma.gov.in/Natural-Hazards/Floods',
    },
    {
      id: 'cyclone',
      title: 'Cyclone',
      summary:
        'Shelter indoors away from windows and follow official IMD cyclone warnings.',
      doNow: [
        'Stay indoors in the strongest central room away from glass windows and doors.',
        'Board up windows, secure loose outdoor items, and charge phones and power banks.',
        'Keep dry rations, clean drinking water, a battery radio, and first-aid ready.',
        'Evacuate promptly to a cyclone shelter if instructed by local authorities.',
      ],
      neverDo: [
        'Never venture outside during the calm “eye” of the cyclone — winds resume suddenly.',
        'Never go near the sea, beaches, or flood-prone coastal embankments.',
        'Never spread unverified rumours; rely only on official advisories.',
        'Never touch fallen power lines or damaged electrical poles.',
      ],
      after: [
        'Wait for the official “all clear” announcement before going outside.',
        'Stay clear of damaged buildings, uprooted trees, and hanging cables.',
        'Avoid driving on flooded or washed-out roads.',
        'Seek medical help immediately for injuries and drink only safe water.',
      ],
      sourceTitle: 'NDMA India — Cyclones (Do’s & Don’ts)',
      sourceUrl: 'https://ndma.gov.in/Natural-Hazards/Cyclone',
    },
    {
      id: 'fire',
      title: 'Fire',
      summary:
        'Alert others, stay low under smoke, exit via stairs, and call emergency services.',
      doNow: [
        'Raise the alarm immediately and evacuate everyone using the nearest safe exit.',
        'Stay low or crawl under smoke to breathe cleaner air.',
        'Check doors for heat with the back of your hand before opening them.',
        'Call Fire Services (101) or National Emergency Number (112) once outside.',
      ],
      neverDo: [
        'Never use lifts/elevators during a fire.',
        'Never pour water on electrical or grease/oil fires.',
        'Never go back inside a burning building to collect belongings.',
        'Never open windows unnecessarily, as fresh air feeds the fire.',
      ],
      after: [
        'Stay at a safe distance until fire personnel declare the building safe.',
        'Do not turn on electricity or gas until inspected by qualified technicians.',
        'Seek immediate medical attention for burns or smoke inhalation.',
        'Keep entryways clear for emergency responders and record visible damage safely.',
      ],
      sourceTitle: 'NDMA India — Fire Safety (Do’s & Don’ts)',
      sourceUrl:
        'https://ndma.gov.in/Man-made-Hazards/Chemical-Biological-Radiological-Nuclear/Fire',
    },
    {
      id: 'earthquake',
      title: 'Earthquake',
      summary:
        'Drop, Cover, and Hold On during shaking; move to an open space afterwards.',
      doNow: [
        'Drop to the floor, take Cover under sturdy furniture, and Hold On until shaking stops.',
        'If outdoors, move calmly to an open area away from buildings, trees, and wires.',
        'Protect your head and neck with your arms if no sturdy shelter is nearby.',
        'Turn off gas lines and main power after shaking stops if you suspect damage.',
      ],
      neverDo: [
        'Never run outside blindly while strong shaking is still happening.',
        'Never use lifts/elevators during or immediately after an earthquake.',
        'Never stand near glass windows, balconies, heavy shelves, or loose parapets.',
        'Never light matches or switches if you smell gas.',
      ],
      after: [
        'Expect aftershocks and stay away from cracked or leaning structures.',
        'Use stairs to exit damaged buildings and gather at a safe open spot.',
        'Check yourself and others for injuries and provide basic first aid.',
        'Keep phone lines free for emergencies — use SMS if possible.',
      ],
      sourceTitle: 'NDMA India — Earthquakes (Do’s & Don’ts)',
      sourceUrl: 'https://ndma.gov.in/Natural-Hazards/Earthquakes',
    },
  ],
  ta: [
    {
      id: 'flood',
      title: 'வெள்ளம்',
      summary:
        'உடனடியாக உயரமான இடத்திற்குச் செல்லவும்; ஓடும் அல்லது தேங்கிய வெள்ள நீரில் இறங்காதீர்.',
      doNow: [
        'உயரமான இடத்திற்கோ அல்லது அரசு நிவாரண முகாமிற்கோ உடனே செல்லவும்.',
        'பாதுகாப்பாக இருந்தால் மின்சாரம், எரிவாயு மற்றும் குடிநீர் பிரதான சுவிட்சுகளை அணைக்கவும்.',
        'குடிநீர், உலர் உணவு, டார்ச் மற்றும் அவசர மருந்துகளைத் தயாராக வைத்திருக்கவும்.',
        'IMD மற்றும் மாவட்ட நிர்வாகத்தின் அதிகாரப்பூர்வ அறிவிப்புகளைக் கேட்கவும்.',
      ],
      neverDo: [
        'வெள்ள நீரில் நடக்கவோ, நீந்தவோ அல்லது வாகனம் ஓட்டவோ கூடாது.',
        'ஈரமான மின் சுவிட்சுகள், கம்பிகள் அல்லது மின் சாதனங்களைத் தொடாதீர்.',
        'சுத்திகரிக்கப்படாத வெள்ள நீரைக் குடிக்கவோ, நனைந்த உணவை உண்ணவோ கூடாது.',
        'அதிகாரிகளின் வெளியேற்ற உத்தரவுகளைப் புறக்கணிக்காதீர்.',
      ],
      after: [
        'பகுதி பாதுகாப்பானது என அதிகாரிகள் அறிவித்த பின்னரே வீட்டிற்குத் திரும்பவும்.',
        'உள்ளே செல்லும் முன் சுவர் விரிசல், எரிவாயு கசிவு மற்றும் மின் வயர்களைச் சரிபார்க்கவும்.',
        'குடிநீரைக் கொதிக்க வைத்துப் பருகவும்; கிருமிநாசினியால் சுத்தம் செய்யவும்.',
        'பாம்புகள் மற்றும் நீர் மூலம் பரவும் நோய்களிடம் எச்சரிக்கையாக இருந்து சேதத்தைப் பதிவு செய்யவும்.',
      ],
      sourceTitle: 'NDMA இந்தியா — வெள்ளப் பாதுகாப்பு வழிகாட்டி',
      sourceUrl: 'https://ndma.gov.in/Natural-Hazards/Floods',
    },
    {
      id: 'cyclone',
      title: 'புயல்',
      summary:
        'கண்ணாடி ஜன்னல்களிலிருந்து விலகி வலுவான அறையில் பாதுகாப்பாக இருக்கவும்.',
      doNow: [
        'வீட்டின் மையப்பகுதியில் உள்ள வலுவான அறையில் ஜன்னல்களிலிருந்து விலகி இருக்கவும்.',
        'ஜன்னல்களைப் பாதுகாத்து, வெளியில் உள்ள தளர்வான பொருட்களைக் கட்டி வைக்கவும்; போனை சார்ஜ் செய்யவும்.',
        'உலர் உணவு, குடிநீர், பேட்டரி ரேடியோ மற்றும் முதலுதவிப் பெட்டியைத் தயாராக வைக்கவும்.',
        'அதிகாரிகள் அறிவுறுத்தினால் உடனடியாகப் புயல் பாதுகாப்பு மையத்திற்குச் செல்லவும்.',
      ],
      neverDo: [
        'புயலின் மையப் பகுதி (“கண்”) அமைதியாக இருக்கும்போது வெளியே செல்லாதீர் — காற்று திடீரென மீண்டும் வீசும்.',
        'கடற்கரை அல்லது வெள்ளம் சூழும் தாழ்வான பகுதிகளுக்குச் செல்லாதீர்.',
        'வதந்திகளைப் பரப்பாதீர்; அதிகாரப்பூர்வ அறிவிப்புகளை மட்டுமே நம்பவும்.',
        'அறுந்து விழுந்த மின் கம்பிகளை ஒருபோதும் தொடாதீர்.',
      ],
      after: [
        'அதிகாரப்பூர்வ “பாதுகாப்பு” அறிவிப்பு வரும் வரை வெளியே செல்ல வேண்டாம்.',
        'சேதமடைந்த கட்டிடங்கள், சாய்ந்த மரங்கள் மற்றும் தொங்கும் கம்பிகளிலிருந்து விலகி இருக்கவும்.',
        'வெள்ளம் சூழ்ந்த சாலைகளில் வாகனம் ஓட்டுவதைத் தவிர்க்கவும்.',
        'காயங்களுக்கு உடனே மருத்துவ உதவி பெறவும்; பாதுகாப்பான நீரை மட்டுமே குடிக்கவும்.',
      ],
      sourceTitle: 'NDMA இந்தியா — புயல் பாதுகாப்பு வழிகாட்டி',
      sourceUrl: 'https://ndma.gov.in/Natural-Hazards/Cyclone',
    },
    {
      id: 'fire',
      title: 'தீ விபத்து',
      summary:
        'உடனே எச்சரிக்கை எழுப்பி, புகையின் கீழ் தாழ்வாக நகர்ந்து படிக்கட்டு வழியே வெளியேறவும்.',
      doNow: [
        'உடனடியாக அலாரம் எழுப்பி அருகிலுள்ள பாதுகாப்பான வழியே அனைவரையும் வெளியேற்றவும்.',
        'புகையைச் சுவாசிக்காமல் இருக்கத் தாழ்வாக அல்லது தவழ்ந்து வெளியேறவும்.',
        'கதவைத் திறக்கும் முன் கையின் பின்புறத்தால் சூடு உள்ளதா எனச் சரிபார்க்கவும்.',
        'வெளியே வந்ததும் தீயணைப்பு (101) அல்லது அவசர எண் (112)-ஐ அழைக்கவும்.',
      ],
      neverDo: [
        'தீ விபத்தின் போது லிஃப்ட் (Lift) பயன்படுத்தாதீர்.',
        'மின்சாரம் அல்லது எண்ணெய் தீயில் தண்ணீர் ஊற்றாதீர்.',
        'பொருட்களை எடுக்க எரியும் கட்டிடத்திற்குள் திரும்பிச் செல்லாதீர்.',
        'தேவையில்லாமல் ஜன்னல்களைத் திறக்காதீர்; காற்று தீயை அதிகரிக்கும்.',
      ],
      after: [
        'தீயணைப்புத் துறையினர் பாதுகாப்பானது என அறிவிக்கும் வரை தூரத்தில் இருக்கவும்.',
        'தகுதியான தொழில்நுட்ப வல்லுநர் சரிபார்க்கும் வரை மின்சாரம்/எரிவாயுவை இயக்காதீர்.',
        'தீக்காயம் அல்லது புகை மூச்சடைப்பிற்கு உடனே மருத்துவ சிகிச்சை பெறவும்.',
        'மீட்புப் பணியாளர்களுக்கு வழிவிட்டு, சேதத்தைப் பாதுகாப்பாகப் பதிவு செய்யவும்.',
      ],
      sourceTitle: 'NDMA இந்தியா — தீ பாதுகாப்பு வழிகாட்டி',
      sourceUrl:
        'https://ndma.gov.in/Man-made-Hazards/Chemical-Biological-Radiological-Nuclear/Fire',
    },
    {
      id: 'earthquake',
      title: 'நிலநடுக்கம்',
      summary:
        'அதிர்வின் போது கீழே குனிந்து, தலையை மூடி, உறுதியான மேசையைப் பிடித்துக் கொள்ளவும்.',
      doNow: [
        'தரையில் குனிந்து, உறுதியான மேசையின் கீழ் மறைந்து, அதிர்வு நிற்கும் வரை பிடித்துக் கொள்ளவும்.',
        'வெளியில் இருந்தால் கட்டிடங்கள், மரங்கள் மற்றும் மின் கம்பிகளிலிருந்து விலகித் திறந்தவெளிக்குச் செல்லவும்.',
        'அருகில் மேசை இல்லாவிட்டால் கைகளால் தலை மற்றும் கழுத்தை மூடிப் பாதுகாக்கவும்.',
        'அதிர்வு நின்றதும் சேதம் தெரிந்தால் எரிவாயு மற்றும் மின்சாரத்தை அணைக்கவும்.',
      ],
      neverDo: [
        'பலமான அதிர்வு நடக்கும் போது அவசரப்பட்டு வெளியே ஓடாதீர்.',
        'நிலநடுக்கத்தின் போதோ அல்லது உடனடியாகப் பிறகோ லிஃப்ட் பயன்படுத்தாதீர்.',
        'கண்ணாடி ஜன்னல்கள், பால்கனி மற்றும் கனமான அலமாரிகளுக்கு அருகில் நிற்காதீர்.',
        'எரிவாயு வாசனை வந்தால் தீக்குச்சி அல்லது மின் சுவிட்சுகளைப் பயன்படுத்தாதீர்.',
      ],
      after: [
        'பின் அதிர்வுகள் (Aftershocks) வரலாம்; விரிசல் உள்ள கட்டிடங்களிலிருந்து விலகி இருக்கவும்.',
        'படிக்கட்டுகள் வழியாக வெளியேறித் திறந்தவெளியில் ஒன்றுகூடவும்.',
        'உங்களுக்கும் மற்றவர்களுக்கும் காயங்கள் உள்ளதா எனச் சரிபார்த்து முதலுதவி அளிக்கவும்.',
        'அவசர அழைப்புகளுக்குத் தொலைபேசி இணைப்பைத் தெளிவாக வைத்திருக்க SMS பயன்படுத்தவும்.',
      ],
      sourceTitle: 'NDMA இந்தியா — நிலநடுக்கப் பாதுகாப்பு வழிகாட்டி',
      sourceUrl: 'https://ndma.gov.in/Natural-Hazards/Earthquakes',
    },
  ],
};

export const NDMA_GUIDES = NDMA_GUIDES_BY_LANG.en;
