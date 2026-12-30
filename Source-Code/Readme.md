# Slate Signal — Disaster Safety & Home Recovery App

**Slate Signal** is an offline-first **Expo Router (SDK 58 / React Native / TypeScript)** app designed for disaster preparedness, immediate safety checks, damage documentation, and claim-ready recovery tracking.

## Key Features

- **Deep Slate & Signal Dark Blue Theme** — High-contrast light/dark/system modes, minimum **56px touch targets**, and large accessible typography (`18px` body, toggleable to `22px` Extra Large).
- **Bilingual Support (English & Tamil)** — Full UI and NDMA India offline safety card translations with Tamil script line-height boost.
- **Calm / Crisis Toggle** — Crisis mode hides clutter and shows only **Am I Safe**, **Capture Damage**, and **Call Help**.
- **Am I Safe? Hazard Check** — Checks for *gas smell*, *live wires*, *wall cracks*, and *rising water*; any **Yes** shows **DO NOT ENTER** and blocks damage capture.
- **Optional PIN / Fingerprint Lock** — SHA-256 hashed PIN in `expo-secure-store` + biometric unlock via `expo-local-authentication`. Safety and emergency screens are **never blocked**.
- **Emergency Calls & Safety SMS** — One-tap dialing for **112**, **101**, **108**, and **1078** plus a family SMS draft with current GPS location and safety status.
- **Offline NDMA India Guidance Cards** — Bundled **Do Now / Never Do / After** cards for *Flood*, *Cyclone*, *Fire*, and *Earthquake* with official NDMA source attribution.
- **Go-Bag Checklist** — Track supplies, expiry dates (`YYYY-MM-DD`), and local expiry reminder notifications (`expo-notifications`).
- **Tappable House Map & Priority Ranking** — Room tiles colored by worst open damage, icon-tile damage logger with auto-filled title & room, **Fix This First** ranking (safety risk, severity, days waiting), and severity-weighted **Recovery % Ring** (`1, 2, 3`).
- **Guided 3-Shot Camera Capture** — Wide, Close-Up, and Close-Up with scale object (`expo-camera`), saved with timestamp, optional GPS location, SHA-256 fingerprint (`expo-crypto`), and a faint **angle-match overlay** on retake.
- **5-Stage Damage Timeline & Before/After Slider** — Track *Found → Inspect → Replace → Repair → Fixed* with notes, photos, costs, and a draggable before/after comparison slider.
- **Voice Notes** — Record, play/pause, and delete local voice notes (`expo-audio`).
- **Rupee Ledger (`₹`)** — Track estimated loss, repair spending, and relief/insurance received with net impact totals.
- **Claim-Ready PDF & Sharing** — Generate and share a PDF report grouped by room with timestamps, SHA-256 fingerprints, timeline, and `₹` costs (`expo-print` + `expo-sharing`).
- **ZIP Backup & Restore** — Export all SQLite tables + photos into a single `.zip` and restore inside an exclusive transaction after an explicit overwrite warning (`expo-file-system`, `expo-document-picker`, `jszip`).
- **Flooded House Demo Mode** — Clearly labeled `[DEMO]` sample data loader for testing and walkthroughs.

## Tech Stack

- **Framework:** Expo SDK 58, Expo Router, React Native 0.88, TypeScript (strict)
- **Database:** `expo-sqlite` (schema versioned `v1` → `v7` via `PRAGMA user_version`)
- **Media & Hardware:** `expo-camera`, `expo-audio`, `expo-location`, `expo-local-authentication`, `expo-notifications`, `expo-sms`
- **Export & Storage:** `expo-print`, `expo-sharing`, `expo-file-system`, `expo-document-picker`, `expo-secure-store`, `expo-crypto`, `jszip`
- **Testing:** Jest (`ts-jest`)

## Project Structure

```text
Source-Code/
  app.json                 # Icon, splash screen, Android package, and permission messages
  eas.json                 # EAS Build profiles (preview builds an Android APK)
  src/
    app/                   # Expo Router tabs: index, summary, house-map, go-bag, ledger, guides, explore
    components/ui/         # Accessible 56px+ controls, modals, cards, sliders, recovery ring
    context/               # Theme, Language/FontScale, Database, Safety, AppLock providers
    data/                  # Bundled offline NDMA India safety cards (EN & TA)
    db/                    # SQLite schema migrations (v1-v7) and typed repositories
    i18n/                  # English & Tamil UI translations
    lib/                   # PDF export, ZIP backup/restore, SHA-256, ranking, recovery score, demo mode
    lib/__tests__/         # Jest unit tests for recovery score and damage priority ranking
```

## Run Locally

```bash
cd Source-Code
npm install
npm start          # Expo dev server
npm run android    # Open on Android emulator or device
npm run web        # Run in browser
```

## Verify Types & Tests

```bash
cd Source-Code
npx tsc --noEmit
npm test -- --watchAll=false
```

## Build an Android APK with EAS Build

1. Install EAS CLI (if not installed) and sign in:

```bash
npm install -g eas-cli
eas login
```

2. Run the `preview` profile (configured in `eas.json` with `"buildType": "apk"`):

```bash
cd Source-Code
eas build --platform android --profile preview
```

3. Download the generated `.apk` from the Expo build link and install it on your Android device.

## Permissions Used

| Permission | Purpose |
| :--- | :--- |
| Camera | Guided 3-shot damage documentation |
| Microphone | Optional voice notes |
| Location (When in Use) | Optional GPS coordinates on photos and family safety SMS draft |
| Biometrics / Fingerprint | Optional app lock (safety and emergency screens stay unblocked) |
| Notifications | Local Go-Bag expiry reminders |
