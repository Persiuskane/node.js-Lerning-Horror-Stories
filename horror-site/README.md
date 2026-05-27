# 🕯️ Shadow Confessions · 幽灵告白

A horror encounter sharing website blending **Chinese** and **European gothic** design aesthetics.

## Features

- **Home Page** — Atmospheric landing with live stats and recent encounters preview
- **Encounters Archive** — Filterable, searchable grid of all horror accounts
- **Submit Page** — Validated form to add new encounters
- **404 Page** — Haunted lost-in-the-dark error page
- Blood-red/jade/gold dark colour palette
- UnifrakturMaguntia (German blackletter) + Noto Serif SC (Chinese) typography
- Animated particles, blood drips, lantern glow effects
- Client-side routing via URL hashes
- localStorage data persistence with 8 pre-seeded sample encounters
- Responsive for mobile

## Setup

```bash
# Install dependencies
npm install

# Start server
npm start

# Development (auto-restart)
npm run dev
```

Open http://localhost:3000

## Structure

```
horror-site/
├── server.js           ← Express server
├── package.json
└── public/
    ├── index.html      ← Single-page app (all 4 pages)
    ├── css/
    │   └── styles.css  ← Full stylesheet
    └── js/
        └── app.js      ← Router, data, filters, forms
```

## Encounter Data Format

```json
{
  "id": 1,
  "title": "The Red Lady of Wuthering Cliff",
  "date": "2024-10-31",
  "location": "Yorkshire Moors, England",
  "details": "Full account of the encounter...",
  "submitter": "Edmund Ashford"
}
```

Data is stored in the browser's `localStorage`. To add a backend database, replace the `loadEncounters()` / `saveEncounters()` functions in `app.js` with API calls.
