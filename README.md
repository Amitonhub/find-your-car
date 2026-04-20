# Find Your Car

Car research MVP: a guided wizard captures budget, body style, fuel, priorities, and seating. The **Next.js API** ranks a seeded dataset with transparent scoring, shows reasons per car, supports a **shortlist** (persisted in `localStorage`), and offers **side-by-side compare** (top 3 or saved cars).

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Wizard → **Get recommendations** → save picks → **Shortlist** in the header or `/compare`.

```bash
npm run build && npm start   # production
```

## Stack

- **Next.js 16** (App Router), **TypeScript**, **Tailwind CSS 4**, **shadcn/ui**
- **Redux Toolkit** for wizard + shortlist state
- **No separate Python service** in this repo: ranking runs in `src/lib/recommend.ts` and is exposed via `POST /api/recommend` (easy to swap for a Python microservice later)

## Theme

Brand accent **`#f75d34`** on **white / black** surfaces (light default; **dark mode** toggle in the header uses the same accent).

## Project layout (key paths)

| Path | Purpose |
|------|---------|
| `src/data/cars.ts` | Demo inventory |
| `src/lib/recommend.ts` | Filters + weighted score + “why” reasons |
| `src/app/api/recommend/route.ts` | JSON API for rankings |
| `src/components/car-wizard.tsx` | Wizard, results, compare tabs |
| `src/app/compare/page.tsx` | Dedicated shortlist compare |

## Assignment notes (fill for your submission)

- **What you built / what you cut** — edit here.
- **AI vs manual** — edit here.
- **If you had +4 hours** — e.g. auth, real DB, Python service for heavier ML, dealer APIs.
