# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server (via Granite framework)
npm run build      # Build for production (via Granite)
npm run lint       # Run ESLint
npm run deploy     # Deploy via AIT CLI
npm run preview    # Preview production build with Vite
```

There are no tests in this project.

## Environment Setup

Copy `.env.example` to `.env` and fill in the Supabase credentials:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

## Architecture

This is a **Toss mini-app** (AIT platform) built with React + TypeScript + Vite, deployed inside the Toss app. The build tooling is `granite` (a Toss internal wrapper around Vite).

### Platform Context

- Runs inside the **Toss app** via `@apps-in-toss/web-framework`. Certain features (banner ads via `TossAds`) are only available in this environment.
- UI is built entirely with **`@toss/tds-mobile`** (Toss Design System). Prefer TDS components over raw HTML elements.
- Routing uses `react-router-dom` but the app has only 3 routes: `/`, `/data-info`, `/data-upload`.

### Data Flow

- **Backend**: Supabase (migrated from Firebase). Client is initialized in `src/supabase.ts`.
- **Database tables**: `regions` (region_id, sido, sigungu) and `subsidies` (region_id + subsidy details). `subsidies.region_id` is a foreign key to `regions.region_id`.
- Data is fetched client-side via two custom hooks:
  - `useRegions` — fetches all regions on mount, used to populate the sido/sigungu dropdowns.
  - `useSubsidies` — queries `subsidies` by `region_id` on user action.

### Key Files

- `src/SubsidySearch.tsx` — main page component; orchestrates region selection, search, and result display.
- `src/DataUploader.tsx` — admin page at `/data-upload` for uploading JSON subsidy data. Deletes existing rows for affected region IDs before inserting, uploads in chunks of 500.
- `src/utils/subsidyUtils.ts` — pure utility functions for filtering, sorting, and grouping subsidy data.
- `src/constants/manufacturers.ts` — `MANUFACTURER_ORDER` array defining display sort order. String values must exactly match DB manufacturer names (including spacing).

### Subsidy Data Update Process

When subsidy data needs to be updated, navigate to `/data-upload` in the app and paste a JSON array. The array can contain `Region` objects (have a `sido` field) and/or `Subsidy` objects mixed together — the uploader separates them automatically, uploads regions first (upsert on `region_id`), then deletes and re-inserts subsidies per region ID.
