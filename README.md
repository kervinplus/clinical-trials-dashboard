# 🏥 Clinical Trials Monitor — Remote Patient Monitoring

A single-page React dashboard that pulls **live** data from the
[ClinicalTrials.gov API v2](https://clinicaltrials.gov/data-api/api) and turns it
into a few decision-useful views about the **remote patient monitoring /
physiological AI** trial landscape.

> Built for Task 3 of an AI Operations take-home. The brief: *"Show judgment
> about what's worth showing — don't just dump the raw API. A couple of clear,
> decision-useful views beat twenty noisy ones."*

## What it shows

| View | Question it answers |
|------|---------------------|
| **KPI cards** | How big and how active is this space right now? |
| **Trials by phase** | Is the field early-stage or already in Phase 3/4? |
| **Trials by sponsor type** | Who's funding it — industry or academia/government? |
| **Trial starts over time** | Is research activity in this space accelerating? |
| **Recently updated table** | What is moving *now*? (click → ClinicalTrials.gov) |

## Why these choices

- **Live, not cached at build time.** Data is fetched in the browser every time
  the app loads (and on demand via **Refresh**), so it's always current.
- **No API key, no backend, no proxy.** The API is public and CORS-enabled
  (`Access-Control-Allow-Origin: *`), so the app is 100% static — cheap and
  trivial to deploy. Total cost: **$0**.
- **Defensive against messy data.** Trials routinely have empty `phases`,
  missing sponsors, or partial dates. Everything is normalized to explicit
  buckets (e.g. `Not Specified`) so charts never break or silently drop records.
- **Polite to the API.** Pagination is sequential with a 200 ms delay between
  pages; only the fields actually rendered are requested.

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173
```

Build / preview a production bundle:

```bash
npm run build
npm run preview
```

## Deploy to Vercel

**Option A — Git (recommended):** push this repo to GitHub, then import it at
[vercel.com/new](https://vercel.com/new). Vercel auto-detects Vite; no env vars
needed. Every push redeploys.

**Option B — CLI:**

```bash
npm i -g vercel
vercel               # follow the prompts → public URL
```

(Alternative: `netlify deploy --prod` works the same way.)

## Project structure

```
src/
├── App.jsx                  # Orchestrates fetch, loading/error/refresh, layout
├── api/clinicalTrials.js    # Fetch + pagination + error handling
├── utils/dataProcessing.js  # API response → KPIs / chart data (defensive)
└── components/
    ├── KPICards.jsx         PhaseChart.jsx       SponsorChart.jsx
    ├── TimelineChart.jsx    TrialsTable.jsx
    ├── LoadingState.jsx     ErrorState.jsx       EmptyState.jsx
```

## Tech

React + Vite · Recharts · Tailwind CSS · deployed as a static site.

---

Data source: ClinicalTrials.gov API v2. Search term: `remote patient monitoring`.
