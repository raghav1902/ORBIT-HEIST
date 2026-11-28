# ORBIT HEIST — Google Play Store Launch Guide

Everything in this project is pre-configured for **Google Play Store** (via Capacitor Android `.aab` or Trusted Web Activity / Bubblewrap) as well as **CrazyGames / Web**.

## What Is Included
- **8 Spaceships** (`NEON DART`, `SOLAR VIPER`, `VOID PHANTOM`, `AETHER CROWN`, `CRIMSON RAZOR`, `STARLIGHT NOVA`, `ECLIPSE CROWN`, `OMEGA PRIME`)
- **6 Trail Skins** (`PLASMA STREAM`, `SOLAR FLARE`, `PRISM SPECTRUM`, `STARLIGHT DUST`, `VOID RIFT`, `QUANTUM FLUX`)
- **4 Upgrades** (`AEGIS CAPACITOR`, `QUANTUM BATTERY`, `TRACTOR COIL`, `CRYSTAL EXTRACTOR`)
- **12 Sector Campaign Levels** across Sectors I–VI with 1–3 Star ratings & progressive unlocks
- **7-Day Login Rewards**, **Daily Contracts**, and **8 Achievement Medals**
- **Pilot ID / Account Login & Backup Code** (supports multiple Pilot Callsign + PIN profiles locally, plus Base64 Save Code backup/restore; automatically hides external login on CrazyGames)
- **Android Mobile Polish**: `viewport-fit=cover`, safe-area CSS insets, hardware `backbutton` pause/close handling, offline PWA `sw.js`, and updated `privacy.html`

---

## Option A: Build Android App Bundle (`.aab`) with Capacitor (Recommended)
Prerequisites: **Node.js**, **Android Studio** (with Android SDK & JDK 17+).

1. Install Capacitor packages and build `dist/`:
   ```bash
   npm install
   npm run build
   ```
2. Add the Android project & sync assets:
   ```bash
   npm run android:init
   npm run android:sync
   ```
3. Open in Android Studio:
   ```bash
   npm run android:open
   ```
4. In Android Studio:
   - Allow device rotation in `android/app/src/main/AndroidManifest.xml` by leaving the activity orientation unspecified.
   - Replace app icons using `assets/icon-512.png` (Right-click `res` → **New → Image Asset**).
   - Go to **Build → Generate Signed Bundle / APK → Android App Bundle (`.aab`)**, create/select your upload keystore, and build `release/app-release.aab`.

---

## Option B: Fast TWA Wrapper (PWABuilder / Bubblewrap)
If you host `dist/` on HTTPS (e.g., Firebase Hosting, Cloudflare Pages, GitHub Pages):
1. Open [PWABuilder](https://www.pwabuilder.com/) and paste your HTTPS URL.
2. Download the **Android TWA Package** (`.aab` + `assetlinks.json`).
3. Host `.well-known/assetlinks.json` on your domain so the URL bar disappears cleanly on Android.

---

## Google Play Console Checklist
- **App Icon**: `assets/icon-512.png` (`512×512`)
- **Feature Graphic / Promo Video**: Available in `READY TO UPLOD/` (`01_Cover_Landscape...` cropped/resized to `1024×500`, plus gameplay `.mp4` clips)
- **Privacy Policy**: Host `privacy.html` on an HTTPS URL and link it in Google Play Console → **App content → Privacy policy**
- **Data Safety**: Declare **No user data collected or shared with third parties** (all saves & Pilot profiles are local on-device)
- **Target API Level**: Android 14/15 (API 34/35) in Android Studio (`targetSdk 35`)

