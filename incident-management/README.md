# Incident Management

A single-page Angular 20 application for viewing and managing incidents. Built as part of a Cognyte technical assessment.

---

## Getting started

```bash
npm install
ng serve
```

Open `http://localhost:4200` in your browser.

```bash
ng build        # production build → dist/
ng test         # run unit tests with Karma
```

---

## Approach

### Architecture

The project follows a feature-based folder structure:

```
src/app/
├── core/
│   ├── models/        # shared TypeScript interfaces and enums
│   └── services/      # IncidentService (data layer)
├── features/
│   ├── incident-list/     # dashboard with filter + table
│   ├── incident-details/  # detail view with status update
│   └── incident-filter/   # reusable filter bar component
└── shared/
    ├── loading/           # spinner component
    └── no-data-state/     # empty-state component
```

Each feature is a standalone lazy-loaded component (`loadComponent` in the router), keeping the initial bundle small.

### State management

Component-local state is managed with Angular signals (`signal`, `computed`). No external state library is used — the scope doesn't warrant one. `IncidentService` holds the in-memory store as a `signal<Incident[]>` so updates (e.g. status change) are reflected reactively across the app without manual change detection.

### Data layer

`IncidentService` simulates a real API using `of(...).pipe(delay(500))` to mimic async latency. All public methods return `Observable<T>`, making it straightforward to swap in real HTTP calls later by replacing `of(...)` with `this.http.get/put(...)`.

### Templates

All templates use Angular's modern built-in control flow (`@if`, `@for`) introduced in Angular 17, replacing the deprecated `*ngIf` / `*ngFor` structural directives. `CommonModule` and individual directive imports (`NgIf`, `NgFor`, `NgClass`) have been removed entirely.

### Routing

Two routes are defined:

| Path | Component |
|---|---|
| `/` | `IncidentList` — dashboard |
| `/incident/:id` | `IncidentDetails` — detail view |

Both are lazy-loaded. `PreloadAllModules` is configured so the details chunk is preloaded in the background after the initial page load.

---

## What could be improved

**Real API integration**
The service currently uses mock data. Replacing `of(MOCK_INCIDENTS)` with `HttpClient` calls and adding an `environment.ts` API base URL would be the first production step.

**Pagination**
The incident table renders all rows at once. For large datasets, virtual scrolling (`@angular/cdk/scrolling`) or server-side pagination would be needed.

**Error boundary / global error handling**
Errors are handled per-component. A global `ErrorHandler` or an HTTP interceptor would centralise error reporting and avoid duplicated error-state logic in each feature.

**Status update UX**
After saving a status change the app navigates back to the list. A better UX would be an inline confirmation (toast / snackbar) without leaving the page, using Angular Material's `MatSnackBar`.

**Filter state persistence**
Active filters are lost on navigation. Persisting them in query params (`?status=OPEN&severity=HIGH`) would let users share filtered views and preserve state on back-navigation.

**Accessibility**
The incident table is a `<ul>/<li>` list styled as a grid. A semantic `<table>` with proper `<th scope>` attributes would be more accessible for screen readers.

**`formatLabel` utility**
The regex `replace('/_/g', ' ')` is a string, not a regex literal — it only replaces the literal characters `/_/g` rather than underscores. It should be `replace(/_/g, ' ')`. This is a minor bug that affects how labels like `IN_PROGRESS` are displayed.

---

## Testing strategy

### Unit tests — services

`IncidentService` is the most critical unit to test:

- `getIncidents()` returns the full list
- `getById(id)` returns the correct incident and emits an error observable for unknown IDs
- `updateStatus(id, status)` mutates the store and returns the updated incident
- Concurrent updates don't corrupt the store

Use `TestBed` with no real HTTP — the service is already observable-based with mock data, so tests run synchronously with `fakeAsync` / `tick`.

### Unit tests — components

Key scenarios per component:

**`IncidentList`**
- Renders the loading spinner while `loadState === 'loading'`
- Renders the error panel when the service errors
- Renders the table when incidents load successfully
- `applyFilter()` correctly narrows `filteredIncidents`
- Clicking a row navigates to `/incident/:id`

**`IncidentDetails`**
- Loads and displays the correct incident on `ngOnInit`
- The status dropdown is populated with all `INCIDENTS_STATUS` values
- Save button is disabled when status hasn't changed
- `updatedStatus()` calls the service and shows the success message
- Navigates back after the success timeout

**`IncidentFilter`**
- Emits `filterChange` on input/select change
- `reset()` clears all fields and emits an empty filter
- `hasActiveFilters` is `false` when all fields are empty

Use `RouterTestingModule` (or `provideRouter([])`) and stub `IncidentService` with a `jasmine.createSpyObj`.

### Integration / E2E

With Playwright or Cypress:

- Full flow: load dashboard → see incident list → click row → see details → change status → save → return to list with updated status
- Filter flow: apply severity filter → table narrows → clear filter → all rows return
- Error flow: mock a 500 response → error panel appears → retry succeeds
