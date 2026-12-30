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
 * Government of India public Do's & Don'ts guidelines.
 */
export const NDMA_GUIDES: readonly NdmaGuideCard[] = [
  {
    id: 'flood',
    title: 'Flood',
    summary: 'Move to higher ground early and stay away from moving or standing floodwater.',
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
    summary: 'Shelter indoors away from windows and follow official IMD cyclone warnings.',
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
    summary: 'Alert others, stay low under smoke, exit via stairs, and call emergency services.',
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
    sourceUrl: 'https://ndma.gov.in/Man-made-Hazards/Chemical-Biological-Radiological-Nuclear/Fire',
  },
  {
    id: 'earthquake',
    title: 'Earthquake',
    summary: 'Drop, Cover, and Hold On during shaking; move to an open space afterwards.',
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
];
