# Rwanda Explorer Trips (TypeScript)

A trip planner for Rwanda. You set a budget, browse destinations, build a 3-day itinerary and book it. The booking service is simulated, so no real booking or payment happens.

This project was converted from JavaScript to **strict TypeScript**. The conversion is the main point of the project: every file is typed, and the type checker found real weaknesses in the original code (see [REFLECTION.md](REFLECTION.md)).

## Screenshots

| Desktop | Mobile |
|---|---|
| ![Desktop view](screenshots/desktop.png) | ![Mobile view](screenshots/mobile.png) |

| Over budget | Booking success | Booking failure | Redux DevTools |
|---|---|---|---|
| ![Over budget warning](screenshots/over-budget.png) | ![Booking success](screenshots/success.png) | ![Booking failure](screenshots/failure.png) | ![Redux state](screenshots/redux.png) |

## Features

- **Budget:** set a total budget in RWF. The app shows how much is spent and what is left, and warns when you go over budget.
- **Destinations:** six Rwanda destinations loaded from `public/data/destinations.json` (Kigali City Tour, Musanze Volcano Hike, Rubavu Lake Kivu Kayaking, Nyungwe Canopy Walk, Akagera Safari, Huye Museum Visit).
- **Itinerary:** add destinations to Day 1, Day 2 or Day 3. You can move an activity to another day, reorder activities within a day, add a note, or remove an activity.
- **Checkout:** a 3-step flow: traveller details, review, then confirmation with a booking reference (for example `RWX-AB12CD`).
- **Preferences:** switch between light and dark theme, and between RWF and USD (fixed rate: 1 USD = 1350 RWF). Your choice is remembered.
- **Login:** a simple name and email login. Logging out clears the itinerary and booking.
- **Saved progress:** your itinerary and budget are saved in the browser, so a page refresh does not lose them.

## Tech stack

| Tool | What it is used for |
|---|---|
| React 19 | User interface |
| TypeScript (strict) | Type checking for the whole project |
| Vite | Dev server and production build |
| Redux Toolkit + React Redux | App state: itinerary, budget, booking |
| TanStack Query | Loading the destinations list (loading and error states) |
| React Router | Router wrapper around the app |
| Tailwind CSS 4 | Styling and dark mode |
| Vitest + Testing Library | Tests |
| Oxlint | Linting |

## Getting started

You need **Node.js 22 or newer** (the `.node-version` file says 22.12.0) and **npm**.

```bash
git clone https://github.com/kersy-merissa/react-ts-migration.git
cd react-ts-migration
npm install
npm run dev
```

Open the address shown in the terminal, usually `http://localhost:5173`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run typecheck` | Runs the TypeScript checker (`tsc --noEmit`) without producing files |
| `npm test -- --run` | Runs all tests once |
| `npm run lint` | Runs Oxlint |
| `npm run build` | Type checks, then builds the app into `dist/` |
| `npm run preview` | Serves the built app locally |

Before you push a change, run the same three checks that were used to verify this project:

```bash
npm run typecheck
npm test -- --run
npm run build
```

## Project structure

```
src/
├── main.tsx                  App entry: providers (Redux, Query, Router, Auth, Preferences)
├── App.tsx                   Header (login, theme, currency) and the four sections
├── types.ts                  Shared types: Destination, Activity, Traveller, RootState, ...
├── api/
│   ├── destinationsApi.ts    Fetches destinations.json
│   └── bookingApi.ts         Simulated booking service
├── app/
│   ├── store.ts              Redux store, saving to localStorage, AppDispatch type
│   ├── hooks.ts              Typed useAppDispatch and useAppSelector
│   └── actions.ts            sessionEnded action (used on logout)
├── context/
│   ├── AuthContext.tsx       Logged-in user, login and logout
│   └── PreferencesContext.tsx  Theme, currency and money formatting
├── features/
│   ├── budget/               BudgetSection + budgetSlice
│   ├── destinations/         DestinationsSection
│   ├── itinerary/            ItinerarySection + itinerarySlice
│   └── booking/              CheckoutSection + bookingSlice
└── tests/
    └── state.test.ts         Reducer and selector tests
```

## How it works

### State management

State is split in three Redux slices:

- **`itinerary`:** the three days and the list of activities. Actions: add, remove, update note, move to another day, reorder.
- **`budget`:** the total budget. Spent and remaining amounts are not stored; they are calculated from the itinerary with selectors (`selectTotalSpent`, `selectRemainingBudget`, `selectIsOverBudget`), so they can never get out of date.
- **`booking`:** the checkout step (1 to 3), traveller details, status (`idle`, `submitting`, `succeeded`, `failed`), an error message and the confirmation.

The booking slice uses an async thunk (`bookingSubmitted`). When it succeeds, the itinerary slice clears its activities. When the user logs out, the `sessionEnded` action resets the itinerary and booking.

### Saving data

- The **itinerary and budget** are saved to `localStorage` under `rwanda_explorer_state_v1`. Saving is throttled to once every 500 ms so it does not run on every change.
- The **theme and currency** are saved under `rwanda_explorer_prefs`.
- The **booking and the logged-in user** are not saved, on purpose.

### The simulated booking service

`submitBooking` waits 0.5 to 1.5 seconds and then **fails 20% of the time** with "The booking service is currently busy". This is intentional, so the failure screen and the retry flow can be tested. If a booking fails, press the button again.

## TypeScript conversion

The project went from JavaScript to strict TypeScript in small steps (see the commit history):

1. API files
2. Redux store and hooks
3. Context providers
4. Section components
5. `App` and `main`
6. Tests
7. Strict mode and final cleanup

Highlights:

- **Shared types** live in `src/types.ts`, so the whole app uses one definition of an `Activity`, a `Traveller` and so on.
- **Typed Redux hooks** (`useAppDispatch`, `useAppSelector`) make dispatching and selecting type safe. `AppDispatch` is exported from the store.
- **Generics:** `submitBooking<T>` returns the same payload plus a reference and timestamp. `readPref<K>` returns the type of the key you ask for.
- **Utility types:** `Pick` and `Partial` build `NewActivity` and handle partly saved preferences.
- **Null safety:** the `#root` element, `localStorage` reads and form elements are checked before use.
- No `any`, `@ts-ignore` or type casts hide errors in `src`.

[REFLECTION.md](REFLECTION.md) lists what the type checker caught, and [typecheck-before.txt](typecheck-before.txt) is the full error list from the original JavaScript (76 errors) before the conversion.

## Tests

`src/tests/state.test.ts` has 8 tests for the reducers and selectors:

1. The itinerary reducer does not change the previous state.
2. Adding an activity creates a unique ID.
3. Reordering swaps activities within the same day.
4. Moving an activity changes its day.
5. Notes can be updated and activities removed.
6. `selectIsOverBudget` is true when spending is above the budget.
7. `selectActivitiesForDay` returns only that day's activities.
8. A successful booking or `session/ended` clears the itinerary.

Run them with `npm test -- --run`.

## Known limits

- The booking service is simulated and does not store anything.
- The login is local only: there is no password or server.
- The exchange rate is fixed at 1 USD = 1350 RWF.
- Only the reducers and selectors are tested; the React components are not.
- Saved itinerary data is trusted when loaded; it is not validated.

## Deploying

This is a static site. To put it online, import the repository in Vercel or Netlify and use:

- Build command: `npm run build`
- Output directory: `dist`

## Author

Derrick Mugisha. Individual project.
