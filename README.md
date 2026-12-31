# AI Model Pricing & FinOps Calculator

A **Next.js (React/TypeScript)** web & **Capacitor Android** application for comparing AI model pricing, evaluating Cost vs. Intelligence benchmarks, and running enterprise AI FinOps forecasts across **Google Gemini, OpenAI, Anthropic, Mistral, Meta Llama, DeepSeek, Groq, xAI, and Cohere**.

* **Live Web App (GitHub Pages):** https://kesavan1990.github.io/AI-Model-Pricing-React-NextJS/dashboard/
* **Enterprise FinOps Hub:** https://kesavan1990.github.io/AI-Model-Pricing-React-NextJS/enterprise/
* **Privacy Policy (Play Store):** https://kesavan1990.github.io/AI-Model-Pricing-React-NextJS/privacy/

---

## Key Features

### 1. Enterprise AI FinOps & Governance (`/enterprise/`)
* **Cloud VPC & Marketplace Filters:** Filter models by deployment availability on **AWS Bedrock**, **Azure AI Foundry**, **Google Vertex AI**, or **Direct Provider API**.
* **Compliance Posture Filters:** Filter by **SOC 2 Type II**, **HIPAA BAA**, **Zero Data Retention (ZDR)**, and **EU Data Residency**.
* **12-Month Growth Forecast & Executive PDF Report:** Apply negotiated **Enterprise Discounts (0–40%)** and **Month-over-Month (MoM) Traffic Growth**, visualize 12-month compounding spend, and export a print-ready **Executive PDF Business Case** or **CSV**.
* **Hybrid Model Routing Simulator:** Model a tiered semantic router (e.g., 80% routine traffic to a fast model + 20% escalated to a flagship model, including classifier token overhead) to quantify monthly and annual savings.
* **Serverless API vs. Self-Hosted GPU TCO Calculator:** Compare pay-as-you-go API costs for open-weights models against dedicated GPU clusters (`L40S`, `A100`, `2×/4×/8× H100`) with editable hourly rates, replicas, uptime, MLOps overhead, and automatic **break-even request volume**.

### 2. Cost vs. Intelligence Benchmarks (`/benchmarks/`)
* **Interactive Pareto Frontier Matrix:** Logarithmic cost vs. intelligence scatter plot supporting **MMLU**, **LMSYS Arena Elo**, **HumanEval (Coding)**, and **GSM8K (Math)** with hover & mobile tap-to-inspect cards.
* **Monthly Cost Component Breakdown:** Stacked visual comparison separating **Regular Input**, **Cached Input**, and **Output Generation** spend.
* **Built-in Quick Guide:** Explains the Top-Left Sweet Spot, Pareto Frontier, metric definitions, and workload baselines for new users.

### 3. Global Synced Workload State & Shareable Links
* Workload assumptions (`monthlyRequests`, `inputTokensPerReq`, `outputTokensPerReq`, `cachedPercentage`, `useBatchPricing`, `currency`, `enterpriseDiscountPct`, `monthlyGrowthRatePct`), Cloud VPC filters, and Compliance filters sync automatically across pages via **`WorkloadContext`** + `localStorage` + one-click **Shareable URLs**.
* Includes quick workload presets: **Standard**, **Support Bot**, **RAG Pipeline**, **Code Copilot**, and **Batch Docs**.

### 4. Core Pricing, Calculators & Comparison Suite
* **Dashboard (`/dashboard/`):** Provider KPI summary cards, model type switcher, and cost leaderboard.
* **Pricing Catalog (`/pricing/`):** Multi-provider pricing grid with tiered context pricing (e.g., `≤200K` vs `>200K`) and retired model filtering.
* **Calculators (`/calculator/`):** Pricing calculator, **Multi-Step Agent & RAG Pipeline Builder**, Prompt cost estimator, Context window checker, and Production cost simulator.
* **Model Comparison (`/comparison/`):** Searchable, sortable comparison table with **Side-by-Side Model Comparator Modal** and CSV/PDF export.
* **Value Analysis (`/value-analysis/`), AI Recommender (`/recommend/`), & Pricing History Modal:** Frontier quadrant analysis, diversified use-case recommendations, and daily snapshot diffing.
* **Light & Dark Mode:** Full theme toggle (`☀️`/`🌙`) with system preference detection.

### 5. Mobile App, PWA & Google Play Store (Android)
* **Dedicated Mobile Shell (`< 768px` Only):** Desktop layout (`>= 768px`) remains completely separate with its left sidebar, while mobile devices get a native-style **bottom tab bar** (`Home`, `Calc`, `Bench`, `FinOps`, `More`) and slide-up drawer with Android 15 edge-to-edge safe-area support.
* **PWA & Offline Support:** Includes `public/manifest.json`, offline-capable Service Worker (`public/sw.js`), and custom **Isometric AI Token Prism** icons (`192×192`, `512×512`, maskable).
* **Capacitor Android Project (`android/`):** Targets **Android 15 (API 35)** (`com.kesavan.aifinops.pricing`) with all `mipmap-*` launcher densities and Play Store listing assets (`public/store-assets/feature-graphic-1024x500.png` & `play-store-icon-512.png`).

---

## Automated Data & Build Pipelines (GitHub Actions)

| Workflow | File | Schedule / Trigger | Purpose |
| :--- | :--- | :--- | :--- |
| **Update Pricing** | [`.github/workflows/update-pricing.yml`](.github/workflows/update-pricing.yml) | Daily `06:00 UTC` + manual | Fetches latest pricing from Vizra API, validates against `schemas/pricing.schema.json`, commits `public/pricing.json` if changed. |
| **Update Pricing History** | [`.github/workflows/update-pricing-history.yml`](.github/workflows/update-pricing-history.yml) | Daily IST midnight + post-pricing | Appends daily snapshots to `public/pricing-history.json` for the History comparison modal. |
| **Update Benchmarks** | [`.github/workflows/update-benchmarks.yml`](.github/workflows/update-benchmarks.yml) | Weekly Sun `03:00 UTC` + manual | Merges LMSYS Arena & HF Leaderboard scores into `public/benchmarks.json`. |
| **Deploy GitHub Pages** | [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) | Push to `main` | Builds static Next.js export (`GITHUB_PAGES=1`) and deploys to GitHub Pages. |
| **Build Android AAB / APK** | [`.github/workflows/build-android.yml`](.github/workflows/build-android.yml) | Manual dispatch + `v*` tags | Builds `CAPACITOR_BUILD=1` static export, syncs `android/`, compiles R8-minified `.aab` & debug `.apk` artifacts. |

---

## Security Posture

* **Zero Production Runtime Vulnerabilities:** Verified via `npm audit --omit=dev` (`found 0 vulnerabilities`).
* **Web Hardening:** HTML-escaped report exports using sandboxed Blob URLs (`noopener,noreferrer`), CSV formula-injection neutralization (`=`, `+`, `-`, `@`), strict allowlists for URL query parameters & `localStorage`, and `rel="noopener noreferrer"` on external links.
* **Android Hardening:** `android:allowBackup="false"`, `android:usesCleartextTraffic="false"` (HTTPS-only), `allowMixedContent: false`, `webContentsDebuggingEnabled: false`, R8/ProGuard `minifyEnabled true` + `shrinkResources true`, and narrowed `<cache-path>` FileProvider scope.
* **Privacy-First:** Zero PII collection, zero backend database, all user settings remain strictly on-device.

---

## Routes & Project Structure

| Route | Description |
| :--- | :--- |
| `/dashboard/` | Home KPI cards, provider averages, and cost leaderboard |
| `/pricing/` | Full multi-provider pricing catalog with context tiers |
| `/calculator/` | Pricing, Agent & RAG Pipeline, Prompt, Context, and Production calculators |
| `/comparison/` | Filterable model comparison matrix + Side-by-Side Comparator modal |
| `/benchmarks/` | Cost vs. Intelligence Pareto scatter plot & Monthly Cost Component Breakdown |
| `/enterprise/` | 12-Month FinOps Forecast, PDF Business Case, Hybrid Router, GPU TCO & Governance Matrix |
| `/value-analysis/` | Cost vs. Performance value frontier analysis |
| `/recommend/` | Use-case model recommender |
| `/privacy/` | Google Play Store Privacy Policy & Trademark Disclaimer |

```text
app/                        # Next.js App Router pages (dashboard, pricing, calculator, benchmarks, enterprise, privacy, ...)
components/
  ├── layout/               # DashboardLayout (desktop Sidebar + mobile MobileNav)
  ├── pricing-ts/           # TypeScript FinOps & visualization suite (CostBenchmarkChart, CostBreakdownChart,
  │                         #   EnterpriseFilterBar, EnterpriseForecastReport, HybridRouterSimulator,
  │                         #   SelfHostedTcoCalculator, PipelineCalculator, CompareModal)
  └── sections/             # Core dashboard sections (Overview, Models, Calculators, ValueAnalysis, Recommend)
context/                    # PricingContext, ThemeContext, WorkloadContext (global synced workload + URL/localStorage)
src/
  ├── data/                 # AI_MODELS catalog, providers, enterpriseMetadata (Cloud VPC & Compliance), official overlays
  ├── lib/                  # calculator.ts (caching, batch, enterprise discount, currency), export.ts
  └── types/                # TypeScript definitions (pricing.ts)
android/                    # Capacitor Android project (API 35, custom mipmap icons, R8 release config)
public/
  ├── icons/                # PWA icons (192px, 512px, maskable)
  ├── store-assets/         # Play Store 512x512 icon & 1024x500 feature graphic
  ├── manifest.json & sw.js # PWA manifest and offline-first Service Worker
  └── *.json                # Automated pricing.json, benchmarks.json, pricing-history.json
docs/                       # PLAY_STORE_LAUNCH.md, DEPLOY.md, FEATURES.md, UI.md, API.md, BENCHMARKS.md, ...
```

---

## Local Development & Builds

> **Requirements:** Node.js `>= 20.9.0` (for Next.js 16 builds) and Java 17 / Android Studio (for local `.aab` signing).

```bash
# 1. Install dependencies
npm ci

# 2. Run web app locally (http://localhost:3000)
npm run dev

# 3. Build static export for GitHub Pages
GITHUB_PAGES=1 npm run build

# 4. Build static export & sync Android Capacitor project
CAPACITOR_BUILD=1 npm run build
npx cap sync android
npx cap open android   # Generate Signed App Bundle (.aab) in Android Studio
```

See [docs/PLAY_STORE_LAUNCH.md](docs/PLAY_STORE_LAUNCH.md) for the complete Google Play Console release checklist and [docs/DEPLOY.md](docs/DEPLOY.md) for web hosting details.
