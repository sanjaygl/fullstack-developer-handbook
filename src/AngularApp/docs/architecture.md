# Demo App architecture (Angular)

This guide defines the dependency direction, ownership boundaries and quality checks for the Angular version of the learning application. It is the Angular counterpart of the React guide in `src/ReactApp/docs/architecture.md`. The behaviour matches the React app; the structure follows Angular conventions. The decisions behind it are recorded in [react-to-angular-plan.md](react-to-angular-plan.md).

## Folder structure

```
src/
  main.ts                          entry point: bootstraps the root component with app.config
  styles.css                       global theme (light and dark variables) and base styles
  index.html                       document shell
  app/
    app.config.ts                  root providers: router, HTTP, NgRx store, feature providers
    app.routes.ts                  route table: login, the framed app, lazy feature pages, 404
    app.ts / app.html              root component: a single <router-outlet>
    core/                          app-wide services with no UI
      routes.ts                    shared route paths (AppRoutes)
      auth/                        placeholder session, sessionStorage helper, route guards
      layout/                      side-navigation open state
    auth/                          cookie-login scaffold (auth.service, token.interceptor); not wired in yet
    shell/                         the page frame and its presentational parts
      frame/                       smart layout: connects layout and session state, holds the outlet
      side-nav/  header/  footer/  presentational layout pieces
      login/  not-found/           stand-alone pages
    shared/
      platform-ui/                 reusable, feature-agnostic UI: SidePanel, DataTable, BarChart
      testing/                     test-only helpers (dialog polyfill for jsdom)
    features/
      chart/
        model/                     framework-independent chart contract (ChartPoint)
        api/chart.service.ts       loads chart JSON, simulates failures and latency
        store/                     NgRx actions, reducer, selectors, effects
        components/chart-card/     presentational card
        pages/chart-page.ts        smart page: reads the store, dispatches requests
        chart.providers.ts         provideChartFeature(): state and effects registration
      dashboard/
        components/                DashboardView and StatusCard (presentational)
        pages/dashboard-page.ts    smart page: reads chart state, dispatches refresh
      employee/
        model/                     Employee, NewEmployee and the panel union
        api/employee.service.ts    mock in-memory adapter (Promise-based, seeded from JSON)
        data/employee-data.ts      resource()-based list and mutations; no NgRx
        components/                presentational list, form, confirm and view
        pages/employee-page.ts     smart page: panel state and orchestration
      customer/
        model/                     Customer, NewCustomer and the panel union
        api/customer.service.ts    HTTP-backed adapter (Observable, shared data source)
        store/                     classic NgRx: action constants, switch reducer, selectors, effects
        components/                presentational list, form, confirm and view
        pages/customer-page.ts     smart page: dispatches to the store
        customer.providers.ts      provideCustomerFeature(): state and effects registration
public/data/                       mock JSON served as static assets (chart, customers, employees)
tests/
  architecture.test.mjs            dependency-boundary regression checks (Node test runner)
docs/                              this guide, the plan and the login-flow notes
```

## Dependency rules

These rules are enforced by `tests/architecture.test.mjs`. A change that breaks one fails `npm run test:architecture`.

- **Presentational components** (`components/` folders) receive data through `input()` and report through `output()`. They must not import `store/`, `@ngrx/*`, `api/`, `data/`, `pages/`, `@angular/common/http` or `core/auth`, `core/layout`.
- **Smart pages** (`pages/` folders) connect a feature to state and services. They own dispatch, `store.selectSignal` and orchestration.
- **Feature models** are framework-independent contracts. They import nothing from `@angular/*`, `@ngrx/*`, `rxjs` or `shared/`.
- **Features do not import each other.** The one exception is the dashboard reading chart state. Other cross-feature needs go through `app.config` providers or `core/`.
- **Shared platform UI** (`shared/platform-ui`) imports no feature, `core`, `shell`, `store` or `@ngrx` code, so it can be reused elsewhere.
- **Feature, shared and core code** never imports `app.config.ts` or `app.routes.ts`. Those are the composition root and depend on everything else, not the other way round.
- **Reducers** are pure. They import no HTTP, API or effect code.

The intended dependency direction is:

```
app.config.ts / app.routes.ts          composition root (providers, route table)
   |
   v
shell/frame (smart)  ----->  core/ (session, layout, routes)
   |
   v
feature pages (smart) ---->  feature store / data / api / model
   |
   v
feature components (presentational) -> feature model, shared/platform-ui
   |
   v
shared/platform-ui (no feature, core or store dependencies)
```

Avoid abstraction layers without a concrete use case. Keep business contracts close to their owning feature.

## Application and routing flow

1. `app.config.ts` registers the providers once: router, HTTP client with the XHR backend and the token interceptor, the NgRx store, and the chart and customer feature providers. An app initializer restores the session.
2. `app.ts` renders a single `<router-outlet>`.
3. `app.routes.ts` maps `/login` to the login page, guarded by `guestGuard` (a logged-in user is sent to `/`).
4. Every other route sits under `Frame`, guarded by `authGuard` (a logged-out visitor is sent to `/login`). The frame keeps the side navigation and header on screen while the child pages change.
5. Feature pages load lazily with `loadComponent`. Unknown paths under the frame show `NotFoundPage`.
6. Route titles come from the route table, so the browser tab title follows the page.

## State and data flows

### Chart (NgRx with createFeature and createActionGroup)

1. `ChartPage` calls `store.dispatch(chartActions.loadData({ shouldFail }))`.
2. `chart.effects.ts` (`loadChartEffect`) handles the action with `exhaustMap`, so a second click while a request is running is ignored. It emits `loadStart`, then calls `ChartService.load`, then `loadSuccess` or `loadFailure`.
3. `chartFeature` (from `createFeature`) holds `isLoading`, `error` and `data`. `chart.selectors.ts` derives the total and the bars.
4. `ChartCard` receives plain inputs and emits `loadRequested`.
5. `DashboardPage` reads the same selectors. Its Refresh button is disabled while the chart is loading.

The service simulates an 800 ms delay and a failure on request. The real data comes from `public/data/chart.json` through `HttpClient`, which is validated before use. HTTP errors become readable messages such as `Failed to load chart data (500)`.

### Customer (classic NgRx: string action types and a switch reducer)

1. `CustomerPage` dispatches `loadCustomers` on init, and `addCustomer`, `editCustomer` and `deleteCustomer` from the side panel.
2. `customer.effects.ts` uses functional effects with `exhaustMap`. Each request emits a start action, then a success or failure action.
3. `customer.reducer.ts` is a switch over the action union. A close action is ignored while a save or delete is running.
4. `customer.selectors.ts` reads the `customer` feature state through `createFeatureSelector`.
5. `CustomerService` reads `public/data/customers.json` once through `HttpClient` and shares the result with `shareReplay`. Each write pauses 300 ms to match the React app.

The classic style is kept on purpose: it shows the same pattern the React Redux slice uses, written out by hand.

### Employee (signals and resource, no NgRx)

1. `EmployeeData` exposes `list = resource({ loader })`, plus `isSaving` and `isDeleting` signals.
2. `create`, `update` and `remove` call the mock service. On success they call `list.reload()`.
3. `EmployeeService` loads `public/data/employees.json` once, keeps an in-memory copy and adds a 300 ms delay. Changes are lost on a page refresh.
4. `EmployeePage` holds the panel state in a signal. The panel cannot close while a save or delete is running.
5. Components receive data, pending flags, errors and callbacks as inputs and outputs only.

The mock is intentionally in-memory. A production backend must own identity generation, persistence, validation, authorization and concurrency control.

## Shared platform UI

`shared/platform-ui` exposes `SidePanel`, `DataTable`, `DataTableColumnDef`, `BarChart` and `BarChartItem` from `index.ts`.

- **SidePanel** wraps the native `<dialog>` element. `showModal()` gives focus containment, an inert background and focus restore. The component adds body scroll lock, backdrop-click dismissal and a labelled title. Escape is intercepted, so the parent decides whether the panel closes.
- **DataTable** is generic over the row type. Columns are declared with `ng-template appDataTableColumn` and projected with `contentChildren`. Under 640 px the rows display as cards, with a `data-label` on each cell.
- **BarChart** builds its geometry in a `computed` model and reports one of three states: empty, invalid or chart. Each bar also appears in a screen-reader list.

The native dialog gives correct focus behaviour in supported browsers, but jsdom does not implement `showModal()`. Tests that open a panel install `shared/testing/dialog-polyfill.ts`. Browser behaviour should be checked in a real browser; the unit tests only cover the component logic.

## Authentication note

The login button and the sessionStorage user (`{ name: 'Demo user' }`) are teaching placeholders. They do not authenticate anyone and are not a security boundary. The session ends after 15 minutes with no mouse, keyboard, pointer, touch, wheel or scroll activity. This is a stand-in for an inactivity sign-out.

`src/app/auth/` holds a cookie-based login scaffold (`AuthService` and a 401-retry `tokenInterceptor` that calls the backend refresh endpoint). It is not wired into the UI or the interceptor chain; wiring it in is an optional later step. A production app needs an identity provider, expiring tokens and server-side authorization on every protected API.

## Quality gates

Run these from `src/AngularApp`:

- `npm run typecheck`: TypeScript check of the application and spec projects.
- `npm run lint`: `ng lint` with angular-eslint and typescript-eslint, including template accessibility rules.
- `npm run format:check`: Prettier check of `src/**/*.{ts,html,css}`. Use `npm run format` to fix.
- `npm run build`: production build.
- `npm run test:architecture`: the 10 boundary rules in `tests/architecture.test.mjs`.
- `npm run test:unit`: Vitest through `ng test --watch=false`, covering components, store, services and routing.
- `npm test`: architecture tests followed by unit tests.
- `npm run check:all`: typecheck, lint, format check and production build.

There is no CI workflow in this repository yet. The React app documents GitHub Actions gates, but the Angular project's gates run only when invoked locally.

## Adding a page

1. Add the path to `core/routes.ts`.
2. Create the page under `features/<feature>/components/` with `input()`/`output()` only and no store imports.
3. Create a smart page under `features/<feature>/pages/` that dispatches or calls the data layer.
4. Add the lazy route in `app.routes.ts` under `Frame`, with a `title`.
5. Add the navigation link in `shell/side-nav/side-nav.html`.
6. Add or update architecture tests when a new dependency boundary is introduced.

## Adding employee or customer behaviour

Put domain contracts under `features/<feature>/model`, data access under `features/<feature>/api` (or `data/` for the employee resource), and store changes under `features/customer/store`. Keep dispatch and resource calls in smart pages or data services, and pass plain inputs into components.

## Versions

Angular 22 (standalone components, signals, `@let`, OnPush by default), NgRx 22, RxJS 7, TypeScript 6, Vitest 4 through `@angular/build:unit-test`, jsdom 28, Prettier 3. The project uses npm with `package-lock.json`.
