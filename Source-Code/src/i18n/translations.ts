export type AppLanguage = 'en' | 'ta';
export type FontScaleMode = 'large' | 'extraLarge';

export type TranslationKeys = {
  // Navigation tabs
  tabHome: string;
  tabSummary: string;
  tabMap: string;
  tabLedger: string;
  tabGoBag: string;
  tabGuides: string;
  tabTheme: string;

  // Language & Font
  languageHeading: string;
  languageDesc: string;
  fontSizeLabel: string;
  fontLarge: string;
  fontExtraLarge: string;

  // Home & Crisis
  calmMode: string;
  crisisMode: string;
  amISafe: string;
  captureDamage: string;
  captureDamageBlocked: string;
  callHelp: string;
  doNotEnter: string;
  heroTitle: string;
  heroSubtitle: string;
  appearance: string;
  switchToLight: string;
  switchToDark: string;

  // Safety Check
  safetyCheckTitle: string;
  safetyCheckSubtitle: string;

  // Offline Safety Guides
  guidesTitle: string;
  guidesSubtitle: string;
  offlineReady: string;
  doNow: string;
  neverDo: string;
  after: string;
  source: string;
  ndmaNote: string;

  // House Map
  houseMapTitle: string;
  houseMapSubtitle: string;
  severityLegend: string;

  // Go-Bag
  goBagTitle: string;
  goBagSubtitle: string;
  packed: string;
  expiringSoon: string;
  expired: string;
  addGoBagItem: string;
  addItem: string;

  // Rupee Ledger
  ledgerTitle: string;
  ledgerSubtitle: string;
  summaryRupees: string;
  estimatedLoss: string;
  repairSpending: string;
  reliefInsurance: string;
  netImpact: string;
  addLedgerEntry: string;
  addToLedger: string;

  // Summary
  summaryTitle: string;
  summarySubtitle: string;
  damageCounts: string;
  open: string;
  inRepair: string;
  fixed: string;
  severeOpen: string;
  moneyTotals: string;
  claimReadyPdf: string;
  generateSharePdf: string;
  lastUpdate: string;
  openHouseMap: string;
  openRupeeLedger: string;

  // Theme / Settings
  themeTitle: string;
  themeSubtitle: string;
  modeSelection: string;
};

export const TRANSLATIONS: Record<AppLanguage, TranslationKeys> = {
  en: {
    tabHome: 'Home',
    tabSummary: 'Summary',
    tabMap: 'Map',
    tabLedger: 'Ledger',
    tabGoBag: 'Go-Bag',
    tabGuides: 'Guides',
    tabTheme: 'Theme',

    languageHeading: 'Language & Large Text',
    languageDesc: 'Switch between English and Tamil, or increase text size.',
    fontSizeLabel: 'Text Size',
    fontLarge: 'Large (18px)',
    fontExtraLarge: 'Extra Large (22px)',

    calmMode: 'Calm',
    crisisMode: 'Crisis',
    amISafe: 'Am I Safe',
    captureDamage: 'Capture Damage',
    captureDamageBlocked: 'Capture Damage (Blocked)',
    callHelp: 'Call Help',
    doNotEnter: 'DO NOT ENTER',
    heroTitle: 'Deep Slate & Signal Blue',
    heroSubtitle:
      'Built with large accessible text, minimum 56px touch targets, and full light and dark mode support.',
    appearance: 'Appearance',
    switchToLight: 'Switch to Light Mode',
    switchToDark: 'Switch to Dark Mode',

    safetyCheckTitle: 'Am I Safe?',
    safetyCheckSubtitle:
      'Check each hazard before entering. Answering Yes to any item blocks damage capture.',

    guidesTitle: 'Offline Safety Guides',
    guidesSubtitle:
      'Action cards for Flood, Cyclone, Fire, and Earthquake based on NDMA India guidance. Available with no internet connection.',
    offlineReady: 'Offline Ready',
    doNow: 'Do Now',
    neverDo: 'Never Do',
    after: 'After',
    source: 'Source',
    ndmaNote:
      'National Disaster Management Authority (NDMA), Government of India. Saved locally for offline access.',

    houseMapTitle: 'House Map',
    houseMapSubtitle:
      'Tap any room to log or manage damages. Each room’s color reflects its worst open damage.',
    severityLegend: 'Severity Legend',

    goBagTitle: 'Go-Bag Checklist',
    goBagSubtitle:
      'Track emergency supplies, expiry dates, and local expiry reminders.',
    packed: 'Packed',
    expiringSoon: 'Expiring Soon',
    expired: 'Expired',
    addGoBagItem: 'Add Go-Bag Item',
    addItem: 'Add Item',

    ledgerTitle: 'Rupee Ledger',
    ledgerSubtitle:
      'Track estimated loss, repair spending, and relief or insurance received in ₹.',
    summaryRupees: 'Summary (₹)',
    estimatedLoss: 'Estimated Loss',
    repairSpending: 'Repair Spending',
    reliefInsurance: 'Relief / Insurance',
    netImpact: 'Net Impact',
    addLedgerEntry: 'Add Ledger Entry',
    addToLedger: 'Add to Rupee Ledger',

    summaryTitle: 'Summary',
    summarySubtitle:
      'Overview of damage counts, severity-weighted recovery, rupee totals, and latest activity.',
    damageCounts: 'Damage Counts',
    open: 'Open',
    inRepair: 'In Repair',
    fixed: 'Fixed',
    severeOpen: 'Severe (Open)',
    moneyTotals: 'Money Totals (₹)',
    claimReadyPdf: 'Claim-Ready PDF',
    generateSharePdf: 'Generate & Share Claim PDF',
    lastUpdate: 'Last Update',
    openHouseMap: 'Open House Map',
    openRupeeLedger: 'Open Rupee Ledger',

    themeTitle: 'Theme & Accessibility',
    themeSubtitle:
      'Customize light/dark mode, Tamil/English language, large text, and optional app lock.',
    modeSelection: 'Mode Selection',
  },
  ta: {
    tabHome: 'முகப்பு',
    tabSummary: 'சுருக்கம்',
    tabMap: 'வரைபடம்',
    tabLedger: 'கணக்கு',
    tabGoBag: 'அவசர பை',
    tabGuides: 'வழிகாட்டி',
    tabTheme: 'தீம்',

    languageHeading: 'மொழி மற்றும் பெரிய எழுத்து',
    languageDesc: 'தமிழ் அல்லது ஆங்கிலத்தைத் தேர்ந்தெடுத்து எழுத்து அளவை மாற்றலாம்.',
    fontSizeLabel: 'எழுத்து அளவு',
    fontLarge: 'பெரியது (18px)',
    fontExtraLarge: 'மிகப் பெரியது (22px)',

    calmMode: 'அமைதி',
    crisisMode: 'அவசர நிலை',
    amISafe: 'நான் பாதுகாப்பா?',
    captureDamage: 'சேதம் படம் எடு',
    captureDamageBlocked: 'படம் எடுப்பது தடுக்கப்பட்டது',
    callHelp: 'உதவி அழை',
    doNotEnter: 'உள்ளே செல்ல வேண்டாம்',
    heroTitle: 'டீப் ஸ்லேட் & சிக்னல் நீலம்',
    heroSubtitle:
      'பெரிய எழுத்துகள், 56px தொடு பொத்தான்கள் மற்றும் பகல்/இரவு பயன்முறையுடன் உருவாக்கப்பட்டது.',
    appearance: 'தோற்றம்',
    switchToLight: 'பகல் பயன்முறைக்கு மாற்று',
    switchToDark: 'இரவு பயன்முறைக்கு மாற்று',

    safetyCheckTitle: 'நான் பாதுகாப்பாக உள்ளேனா?',
    safetyCheckSubtitle:
      'உள்ளே செல்லும் முன் ஒவ்வொரு ஆபத்தையும் சரிபார்க்கவும். எதற்கேனும் "ஆம்" எனில் படம் எடுப்பது தடுக்கப்படும்.',

    guidesTitle: 'ஆஃப்லைன் பாதுகாப்பு வழிகாட்டி',
    guidesSubtitle:
      'வெள்ளம், புயல், தீ மற்றும் நிலநடுக்கத்திற்கான NDMA இந்தியா வழிகாட்டுதல். இணையம் இல்லாமலும் செயல்படும்.',
    offlineReady: 'ஆஃப்லைன் தயார்',
    doNow: 'உடனே செய்யவும்',
    neverDo: 'ஒருபோதும் செய்யாதீர்',
    after: 'பிறகு செய்யவும்',
    source: 'ஆதாரம்',
    ndmaNote:
      'தேசிய பேரிடர் மேலாண்மை ஆணையம் (NDMA), இந்திய அரசு. ஆஃப்லைன் பயன்பாட்டிற்காக சேமிக்கப்பட்டது.',

    houseMapTitle: 'வீட்டு வரைபடம்',
    houseMapSubtitle:
      'சேதங்களைப் பதிவு செய்ய அறையினைத் தட்டவும். நிறம் மிகக் கடுமையான திறந்த சேதத்தைக் காட்டும்.',
    severityLegend: 'தீவிர நிலை விளக்கம்',

    goBagTitle: 'அவசர பை பட்டியல்',
    goBagSubtitle:
      'அவசர பொருட்கள், காலாவதி தேதி மற்றும் உள்ளூர் நினைவூட்டல்களைக் கண்காணிக்கவும்.',
    packed: 'தயார்',
    expiringSoon: 'விரைவில் காலாவதி',
    expired: 'காலாவதியானது',
    addGoBagItem: 'புதிய பொருள் சேர்',
    addItem: 'பொருளைச் சேர்',

    ledgerTitle: 'ரூபாய் கணக்குப் புத்தகம்',
    ledgerSubtitle:
      'மதிப்பிடப்பட்ட இழப்பு, பழுதுபார்ப்பு செலவு மற்றும் நிவாரணம்/காப்பீடு தொகையை ₹-இல் கண்காணிக்கவும்.',
    summaryRupees: 'சுருக்கம் (₹)',
    estimatedLoss: 'மதிப்பிடப்பட்ட இழப்பு',
    repairSpending: 'பழுதுபார்ப்பு செலவு',
    reliefInsurance: 'நிவாரணம் / காப்பீடு',
    netImpact: 'நிகர செலவு',
    addLedgerEntry: 'புதிய பதிவு சேர்',
    addToLedger: 'கணக்கில் சேர்',

    summaryTitle: 'சுருக்கம்',
    summarySubtitle:
      'சேத எண்ணிக்கை, மீட்பு சதவீதம், ரூபாய் மொத்தம் மற்றும் கடைசி தகவல்.',
    damageCounts: 'சேத எண்ணிக்கை',
    open: 'திறந்தவை',
    inRepair: 'பழுதில்',
    fixed: 'சரிசெய்யப்பட்டது',
    severeOpen: 'கடுமையானவை',
    moneyTotals: 'பண விவரம் (₹)',
    claimReadyPdf: 'காப்பீட்டு கோரிக்கை PDF',
    generateSharePdf: 'PDF உருவாக்கி பகிரவும்',
    lastUpdate: 'கடைசி தகவல்',
    openHouseMap: 'வீட்டு வரைபடம் திற',
    openRupeeLedger: 'ரூபாய் கணக்கு திற',

    themeTitle: 'தீம் மற்றும் அணுகல்',
    themeSubtitle:
      'பகல்/இரவு பயன்முறை, தமிழ்/ஆங்கிலம், பெரிய எழுத்து மற்றும் பாதுகாப்பு பூட்டு.',
    modeSelection: 'பயன்முறை தேர்வு',
  },
};
