# Legacy Standalone Single-Page Application (SPA)

This directory preserves the historical standalone vanilla JavaScript SPA (`index.html` and `app.js`) that preceded the Next.js App Router implementation.

## Active Application Architecture

The active, modern application is located in:
- **`app/`**: Next.js App Router pages and layout (`/dashboard`, `/pricing`, `/calculator`, `/value-analysis`, `/benchmarks`, `/recommend`, `/comparison`).
- **`components/`**: React UI components (Dashboard, Calculators, Heatmaps, Charts, Modals, etc.).
- **`context/`**: React contexts (`PricingContext`, `ThemeContext`).
- **`src/` & `lib/`**: Core calculation logic, data normalization pipelines, and official provider overlays.

Files in this archive directory are kept for historical reference and are not bundled or served by the Next.js production build.
