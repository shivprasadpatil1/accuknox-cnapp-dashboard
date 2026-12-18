# CNAPP Dashboard

**Live demo:** https://accuknox-cnapp-dashboard-seven.vercel.app/

![CNAPP Dashboard](docs/dashboard.png)

A dynamic dashboard built for the AccuKnox Front-End Trainee assignment.
The dashboard is driven by JSON: categories contain widgets, and widgets
can be added, removed, hidden and searched at runtime. The user's layout
is saved in the browser, so it survives a page refresh.

## Tech stack

- React 19 + TypeScript (Vite)
- Tailwind CSS for styling
- Zustand for state management, with its `persist` middleware saving the
  layout to `localStorage`. Zustand was chosen because the dashboard state
  (categories, widget catalog, search) is small and shared by a few
  components — it gives a single store without Redux boilerplate.
- Chart.js (via react-chartjs-2) for the donut charts
- Vitest for store unit tests

## Features

- Dashboard rendered from `src/data/dashboard.json` — each category holds
  its own list of widgets, so adding a category or widget is a data change,
  not a code change. Four categories ship in the JSON: CSPM Executive
  Dashboard, CWPP Dashboard, Registry Scan and Ticket Dashboard, with
  donut charts, segmented severity bars and "No Graph data available!"
  placeholder widgets.
- **+ Add Widget** (per category, or the top-right button) opens a side
  panel with CSPM / CWPP / Image / Ticket tabs.
  - Checkbox list: check or uncheck a widget to show or hide it in that
    category instantly, the moment the checkbox changes.
  - Create a new widget by entering a widget name and widget text; it is
    added to the selected category. Empty text and duplicate names in the
    same category are rejected with an inline error.
- Every widget card has a **×** icon to remove it from its category.
  A removed widget can be brought back from the Add Widget panel, where
  its checkbox shows unchecked. A widget you created yourself also has
  a delete button in that panel, which removes it permanently.
- Search box filters widgets by name and text across all categories, with
  a result count and a clear button.
- Added, removed and hidden widgets persist across refresh
  (`localStorage`). **Reset dashboard** restores the original JSON layout.
- On mobile, each category is a horizontal snap-scroll row of compact
  cards, like a mobile app; on larger screens it becomes a grid.

## Run locally

Prerequisite: Node.js 18 or newer.

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Then open the URL Vite prints (by default http://localhost:5173).

## Tests and production build

```bash
npm test         # Vitest unit tests for the dashboard store
npm run build    # type-checks and builds into dist/
npm run preview  # preview the production build locally
```

## Project structure

```
src/
  data/dashboard.json        Categories and widgets (the JSON that drives the UI)
  types.ts                   Category / Widget / ChartSlice types
  store.ts                   Zustand store: categories, catalog, search, persistence
  store.test.ts              Unit tests for add / remove / toggle / reset
  components/
    WidgetCard.tsx           One widget card (donut / bar / empty / text)
    AddWidgetDrawer.tsx      Add Widget side panel with tabs and checkboxes
  App.tsx                    Header, search, category sections
```
