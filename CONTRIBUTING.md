# Contributing to AI Model Pricing App

Thank you for your interest in contributing to the **AI Model Pricing Intelligence Dashboard**!

## Project Overview

The project is a **Next.js (App Router) + React** web application with automated data pipelines for LLM pricing and benchmark aggregation.

### Directory Structure

```
├── app/               # Next.js App Router (pages & routes)
├── components/        # React components (Dashboard, Calculators, Charts, Layout)
├── context/           # React Context (PricingContext, ThemeContext)
├── lib/               # Shared pipeline logic (dataPipeline.js, modelTypes.js)
├── src/               # Core business logic:
│   ├── api/           # API fetch and fallback services
│   ├── data/          # Provider overlays (Gemini, OpenAI, Anthropic, Mistral)
│   ├── utils/         # Cache management, retired models filter, HTML escape
│   ├── calculator.js  # Pricing & token calculation logic
│   ├── valueChart.js  # Value analysis & Pareto frontier calculations
│   └── render.js      # CSV and PDF export helpers
├── schemas/           # JSON Schemas (AJV validation for pricing and benchmarks)
├── scripts/           # Ingestion and test scripts (update-pricing, test-pipeline, etc.)
├── public/            # Static assets and cached JSON data (pricing.json, benchmarks.json)
└── archive/           # Legacy standalone vanilla SPA (historical reference)
```

> **Note on Legacy Files**: The original standalone vanilla HTML/JS implementation is archived under `archive/legacy-spa/`. All active development should be made within `app/`, `components/`, `src/`, and `lib/`.

## Development Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/kesavan1990/AI-Model-Pricing-React-NextJS.git
   cd AI-Model-Pricing-React-NextJS
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start local development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Run Tests & Validation:**
   ```bash
   npm run test:pipeline     # Verify data pipeline invariants and model mappings
   npm run test:recommend    # Test recommendation engine scoring across use-cases
   ```

5. **Test Data Ingestion Scripts:**
   ```bash
   npm run update-pricing    # Test pricing update pipeline
   npm run update-benchmarks # Test benchmark scraper/merger
   ```

## Contribution Workflow

1. Create a feature branch (`git checkout -b feature/my-feature` or `fix/my-fix`).
2. Implement your changes following existing code style.
3. Ensure all tests pass (`npm run test:pipeline` and `npm run test:recommend`).
4. Commit with a clear, descriptive message.
5. Push to your branch and submit a Pull Request.
