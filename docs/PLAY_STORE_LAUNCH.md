# Google Play Store Launch Guide (Android App)

The web application keeps the **desktop layout completely separate** (`>= 768px`) while activating a dedicated **mobile bottom-navigation & drawer shell** (`< 768px`) with edge-to-edge safe-area support, PWA manifest, offline service worker, and a Play Store–compliant Privacy Policy (`/privacy/`).

---

## Option A: Capacitor Android Bundle (Recommended — 100% Offline Ready)

Capacitor wraps the static Next.js export (`out/`) directly into an Android `.aab` (Android App Bundle).

### 1. Build Static Bundle (Without GitHub Pages Base Path)
```bash
# Run on Node >= 20
NEXT_PUBLIC_BASE_PATH="" npm run build
```
*(This generates the standalone static bundle in `out/`.)*

### 2. Initialize Android Project with Capacitor
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
```

### 3. Build Signed Release `.aab` in Android Studio
```bash
npx cap open android
```
In Android Studio:
1. Ensure `compileSdk` and `targetSdk` are set to **35** (Android 15).
2. Copy `public/icons/icon-512.png` using **Image Asset Studio** (`res` → New → Image Asset) for adaptive launcher icons.
3. Go to **Build → Generate Signed App Bundle / APK → Android App Bundle (`.aab`)**.
4. Save your upload keystore securely.

---

## Option B: Trusted Web Activity (TWA via Bubblewrap)

If you want Play Store users to automatically receive live GitHub Pages updates without rebuilding an `.aab`:

```bash
npm install -g @bubblewrap/cli
bubblewrap init --manifest=https://kesavan1990.github.io/AI-Model-Pricing-React-NextJS/manifest.json
bubblewrap build
```
Then upload the generated `assetlinks.json` to `public/.well-known/assetlinks.json` so Chrome removes the URL bar inside the Android app.

---

## Google Play Console Checklist

| Requirement | Ready Value |
| :--- | :--- |
| **App Title (Trademark-Safe)** | `AI Model Pricing & FinOps` *(avoid putting third-party brand names like OpenAI/Gemini in the title)* |
| **Privacy Policy URL** | `https://kesavan1990.github.io/AI-Model-Pricing-React-NextJS/privacy/` |
| **Data Safety Form** | **No user data collected or shared** (all settings stored locally via `localStorage`) |
| **App Icons** | `public/icons/icon-512.png` & `public/icons/icon-maskable-512.png` |
| **Target API Level** | Android 15 (API 35+) |
| **Personal Account Testing** | 12+ opted-in closed testers for 14 continuous days (not required for Organization accounts) |
