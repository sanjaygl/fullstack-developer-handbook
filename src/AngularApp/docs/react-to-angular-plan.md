# Plan: rebuild the React learning app in Angular

Written for: you, as a learning exercise. It maps every feature of `src/ReactApp` to an Angular equivalent and lists the order to build it in.

## 1. What exists today

**Source app (`src/ReactApp`)**, React 19 + Redux Toolkit + RTK Query + React Router 7, Vite 8, pnpm workspace. About 3,800 lines of TypeScript, TSX, CSS and tests.

| Feature | What it does | Redux style it demonstrates |
|---|---|---|
| Login placeholder | Saves `{ name: 'Demo user' }` to sessionStorage and Redux. Logs out after 15 minutes without activity | Plain slice (`appSlice`) plus side effects in a container |
| Frame | Side nav (rail or full, toggled), header with profile menu and logout, footer, content area | Layout slice (`layoutSlice`) |
| Dashboard `/` | Shows the chart total and a Refresh button | Shared selectors and the chart request action |
| Chart `/chart` | Bar chart from `chart.json`, 800 ms delay, "Load with error" option, duplicate-click guard | RTK slice plus hand-written middleware |
| Employees `/employees` | Table with add, edit and delete in a side panel. Validation on the form | RTK Query: endpoints, tags, generated hooks |
| Customers `/customers` | The same page, built the classic way (string action types, switch reducer, class components) | Classic Redux plus middleware and `connect()` |
| Shared UI (`packages/platform-ui`) | `SidePanel` (portal, focus trap, scroll lock), `DataTable` (cards under 640 px), `BarChart` | Feature-agnostic components |

The React app also has architecture rules (`tests/architecture.test.mjs`): presentational components must not import containers or the store, models must not import frameworks, and shared UI must not import features. Those rules carry over to Angular unchanged, and they are a good learning target.

**Target app (`src/AngularApp`)**, already tracked in git. Upgraded to the latest stable Angular, **22.3** (CLI 22.3.1, `@angular/build`), with standalone components, Tailwind v4, Vitest and SSR with prerender. The upgrade used `ng update @angular/core@22 @angular/cli@22`. The migrations changed `app.ts` (`ChangeDetectionStrategy.Eager`), `app.config.ts` (`withXhr`, `withNoIncrementalHydration`), `tsconfig.app.json` and `server.ts` (`trustProxyHeaders`). `ng build` passes. The stock `app.spec.ts` fails because it expects an `<h1>` "Hello" heading that the test page never had. Replace that spec in step 0. It has:
- An empty `app.routes.ts`.
- A test page in `app.ts` / `app.html` that logs in and fetches orders from an ASP.NET API at `https://localhost:44351`.
- `auth/auth.service.ts` and `auth/token.interceptor.ts`: cookie-based login with silent refresh on 401.

Things to decide or fix before building:
- `app.ts` has a hard-coded username and password. Remove it when you replace the test page.
- The scaffold uses SSR (`outputMode: "server"`), but the React app is a pure SPA. Code that touches `sessionStorage`, `window` or timers must not run on the server. Choose one option in section 3.

## 2. Mapping: React to Angular

| React (ReactApp) | Angular (AngularApp) | Notes |
|---|---|---|
| `main.tsx` with `createRoot`, `Provider`, `BrowserRouter` | `main.ts` with `bootstrapApplication(App, appConfig)` | `appConfig` holds the providers: router, HttpClient, store, effects |
| `Routes.ts` constants | Route `path` strings in `app.routes.ts` (or a `const` object if you want parity) | Lazy-load features with `loadComponent` to show the idea |
| `AppContainer` (auth and inactivity) | `authGuard` (`CanActivateFn`) plus `AuthService` | Guard replaces the ternary in `App.tsx` |
| `App.tsx` (login or children) | Two routes: `/login` and the shell route guarded by `authGuard` | Angular's router does the job of the if/else |
| `FrameContainer` (routes and layout state) | Shell component with `<router-outlet>` as the route container | Keep layout state in the store or a signal service |
| `appSlice`, `loadAuth`, `saveAuth` | `AuthService` with signals (`user = signal<AuthUser \| null>`) and sessionStorage calls | Keep storage calls out of reducers, as the React docs say |
| 15-minute inactivity timer (`useEffect`) | RxJS: `merge(fromEvent(...))` then `switchMap(() => timer(15 min))`, with `takeUntilDestroyed` | Start it only when logged in |
| `layoutSlice` (`toggleSideNav`) | NgRx slice, or a `signal` in a `LayoutService` | Either works. Use the store if you want Redux parity |
| `chartSlice` plus `chartActions` | NgRx `createActionGroup`, `createReducer`, `createFeature` | Mirrors RTK |
| `chartService` middleware | NgRx `createEffect` with `exhaustMap` (or `filter` on `isLoading`) | Effects are the closest match to hand-written middleware |
| Chart selectors (`chartSelectors.ts`) | `createSelector` from NgRx | Same idea |
| `employeeApi` (RTK Query) | `resource()` or `httpResource()` for the list, service methods for create, update and delete, then `reload()` after each change | This is the "invalidate the tag, then refetch" step, done by hand |
| `employeeService.ts` mock adapter | `EmployeeService` in `features/employee/api/`, with an in-memory list loaded once from `public/data/employees.json` | Same design as the React adapter |
| `customerMiddleware` plus `connect()` container | Effects plus a smart container component that injects the store | Angular has no `connect()`. A container is just a component that calls `store.select` |
| Class components (`CustomerForm`, `CustomerPage`) | Standalone components with `input()` and `output()` | Angular has one component model. Note in your learning doc that the class-versus-function comparison does not translate |
| Hand-made validation in `CustomerForm` | Reactive forms: `FormGroup`, `Validators.required`, `Validators.email` | A good comparison point. Angular's forms replace the class `state` |
| `SidePanel` (portal, focus trap, inert, scroll lock) | `<dialog>` element with `showModal()`, plus a small scroll-lock effect | `showModal()` provides focus trap, inert background, Escape and focus restore. Scroll lock is still manual |
| `DataTable` with `render(row)` columns | Generic component with `ng-template` columns (`ContentChildren` or `contentChild`) | Learning point: content projection replaces the render prop |
| `BarChart` | Standalone component with SVG or CSS bars, fed by `input()` | No chart library, same as React |
| `tests/architecture.test.mjs` | Same `node:test` regex approach, or `eslint-plugin-boundaries` / `dependency-cruiser` | Keep the same rules |
| `public/data/*.json` | `public/data/*.json` (Angular 22 serves `public/` as static assets) | Load with `HttpClient` using a relative URL |
| Vite `BASE_URL` | `<base href="/">` already set in `index.html`. Use relative URLs | Angular has no `import.meta.env.BASE_URL` |
| Tailwind not used (plain CSS per component) | Keep plain component CSS. Tailwind's Preflight would change base styles | Decide in step 0. Recommended: remove the Tailwind import from `styles.css` for parity |

## 3. Decisions to make first

| Decision | Recommendation | Why |
|---|---|---|
| Angular version | Latest stable, 22.3 (done). Use `@ngrx/*` 22.x to match | You asked for the latest version. Upgrade with `ng update` one major at a time, never by hand-editing versions |
| Where to build | Inside `src/AngularApp`, replacing the test page | It is already tracked, has the router, Vitest and the auth code in place |
| SSR | Remove SSR for now (`outputMode: "static"` or drop the server build). Add it back later as its own step | The React app is a SPA. SSR adds an extra class of bugs (browser APIs on the server) that this exercise does not need |
| State approach | NgRx for chart and customer (mirrors RTK and classic Redux). Resource and service for employees (mirrors RTK Query) | Shows all three React styles side by side, as the React app does. If that is too much, use NgRx for everything |
| Login | Keep the mock login for parity with React first. Wire `AuthService` to the real API later, behind the same interface | The React app stresses that its login is a placeholder. Real cookie auth can come after the UI works |
| Shared UI location | `src/app/shared/platform-ui/` (simple). Use `ng generate library platform-ui` only if you want the package boundary | A library adds build setup that is not part of the learning goal |
| Styling | Copy the React CSS files, drop the Tailwind import | Keeps the screens comparable |

## 4. Target folder structure

```
src/AngularApp/
  docs/
    react-to-angular-plan.md          this file
    architecture.md                   written at the end, like the React docs
  public/data/
    chart.json, customers.json, employees.json      copied from ReactApp
  src/
    main.ts                           bootstrapApplication(App, appConfig)
    app/
      app.ts, app.html, app.css       root component: <router-outlet> only
      app.config.ts                   providers: router, http, store, effects
      app.routes.ts                   /login, shell with children, guard, 404
      core/
        auth/                         AuthService, authGuard, auth-storage.ts, inactivity.ts
        layout/                       side nav state (store or signal)
      shell/                          Frame, Header, ProfileMenu, SideNav, Footer, Content
      shared/platform-ui/             SidePanel (dialog), DataTable, BarChart
      features/
        chart/
          model/chart.model.ts        ChartPoint (no framework imports)
          api/chart.service.ts        fetch chart.json with the 800 ms delay and the validator
          store/                      chart.actions.ts, chart.reducer.ts, chart.effects.ts, chart.selectors.ts
          components/chart-card/      presentational
          pages/chart-page/           smart component, injects the store
        dashboard/
          pages/dashboard-page/       smart component, reads chart selectors
          components/status-card/     presentational
        employee/
          model/employee.model.ts     Employee and NewEmployee
          api/employee.service.ts     mock adapter, the React one ported as-is
          data/employee.resource.ts   list resource, plus reload() after mutations
          components/                 employee-list, employee-form, employee-delete-confirm, employee-page (presentational)
          pages/employee-page/        smart component: resource, mutations, panel state
        customer/
          model/customer.model.ts
          api/customer.service.ts
          store/                      actions, reducer, effects, selectors
          components/                 customer-list, customer-form (reactive forms), customer-delete-confirm
          pages/customer-page/        smart component: store.select, dispatch
```

Keep the same rules as the React docs:
- Presentational components take `input()`s and emit `output()`s. They do not inject the store, services or the router.
- Models are plain TypeScript.
- Only `shared/platform-ui` knows nothing about features.

## 5. Build order

Each step ends with `ng build`, `ng test` and a manual check in the browser. Stop after any step if you want to pause.

**Step 0: baseline (done)**
- Done: upgraded to Angular 22.3. SSR removed (server files, `angular.json` server and ssr settings, `@angular/ssr`, `@angular/platform-server`, express). Hydration providers removed.
- Done: Tailwind removed (`styles.css` is now plain global CSS, `.postcssrc.json` deleted, tailwind and postcss packages uninstalled).
- Done: `app.ts` / `app.html` replaced with a minimal shell that renders `<router-outlet>`. The hard-coded credentials and the test page are gone.
- Done: `app.spec.ts` replaced with two passing shell tests.
- Verified: `ng build` passes, `ng test` passes (2 tests), `tsc` passes, and the dev server returns 200 with the app shell.

**Step 1: routing and shell (done)**
- Done: routes in `app.routes.ts`. Every page sits under the `Frame` shell. Feature pages are lazy-loaded with `loadComponent`. Unknown paths show the 404 inside the frame, as in React.
- Done: `Frame` (smart, holds `<router-outlet>`), `SideNav` (presentational, `isOpen` input and `toggle` output, rail or full), `Header` (search only), `Footer`.
- Done: layout state in `core/layout/layout.service.ts` as a signal. Chose a signal here, not NgRx.
- Deviation: React's `Content` wrapper is a pass-through, so Angular puts `<router-outlet>` directly in the Frame. No separate component.
- Deviation: the profile menu and logout move to step 2, where they have something to call.
- Placeholder pages for dashboard, chart, employees and customers are in their feature folders. Steps 4 to 6 replace them.
- Verified: `ng build` passes, `ng test` passes (12 tests: routes, layout service, side nav toggle), and `tsc` passes.

**Step 2: auth (done)**
- Done: `core/auth/auth-storage.ts` holds `loadAuth` and `saveAuth` (sessionStorage key `authUser`).
- Done: the service is named `SessionService` (`core/auth/session.service.ts`), not `AuthService`. The existing backend cookie service in `src/app/auth/` keeps that name, so the two don't collide. It holds a `user` signal, `isAuthenticated` computed, `login()` and `logout()`. It restores the saved session at startup through `provideAppInitializer`.
- Done: `authGuard` sends logged-out visitors from the frame to `/login`. `guestGuard` sends logged-in users away from `/login`.
- Done: login page (`shell/login/`) with the React placeholder button. Profile menu (`shell/header/profile-menu/`) with Log out, Escape to close. Header and frame pass the logout request up to the session.
- Done: inactivity timeout in `SessionService` with RxJS. Each activity event restarts a 15-minute `timer` through `switchMap`. Logout cancels it, and so does a fresh login.
- Verified: `ng build` passes, `tsc` passes for app and spec, and `ng test` passes (30 tests). The timeout tests use fake timers, so they cover the full 15 minutes without waiting.
- Still open: the real cookie login in `src/app/auth/` is not wired in. That is the optional last step.

**Step 3: shared UI (done)**
- Done: `shared/platform-ui/` with `SidePanel`, `DataTable` and `BarChart`, exported from `index.ts`. Nothing in the folder imports from features, core or shell.
- Done: `SidePanel` is a native `<dialog>` opened with `showModal()`. It adds the body scroll lock and backdrop click. Escape is handled through the `cancel` event, so the parent removes the panel. Closing on destroy returns focus.
- Done: `DataTable` takes columns from `<ng-template appDataTableColumn header="...">` children (`contentChildren`), with the card layout below 640 px.
- Done: `BarChart` computes its layout in a `computed` signal and keeps the screen-reader data list.
- Learning point: Angular 22 components are OnPush by default. `ChangeDetectionStrategy.Eager` is the old default. Test hosts that change plain properties need signals.
- Verified: `ng build` passes, `tsc` passes for app and spec, and `ng test` passes (48 tests). The SidePanel tests check our calls to `showModal` and `close`, with a stand-in if jsdom lacks them. They do not check native focus trapping, which needs a real browser.

**Step 4: chart and dashboard (NgRx) (done)**
- Done: NgRx 22 installed (`@ngrx/store`, `@ngrx/effects`). `provideStore()` is in `app.config.ts`. The chart registers its own slice and effect through `provideChartFeature()`.
- Done: `chart.actions.ts` uses `createActionGroup` (Load Data, Load Start, Load Success, Load Failure). `chart.reducer.ts` uses `createFeature`, which generates `selectIsLoading`, `selectError` and `selectData`.
- Done: `chart.effects.ts` is the counterpart of the React middleware. It uses `exhaustMap`, which ignores a new request while one is running (the duplicate-click guard). `ChartService` waits 800 ms, then fails on purpose or loads `data/chart.json` through HttpClient and validates it.
- Done: `chart.selectors.ts` (total and bars). Chart page and dashboard page are smart and read these through `store.selectSignal`. `ChartCard`, `DashboardView` and `StatusCard` are presentational.
- Done: the dashboard's Refresh button is disabled while loading, and a failed refresh shows an alert, as in React.
- Verified: `ng build` passes, `tsc` passes for app and spec, and `ng test` passes (67 tests). The store tests run the real reducer, effect and service with HTTP mocked and fake timers. They cover success, both failure paths, invalid data, the duplicate-click guard, and a retry after failure.

**Step 5: employees (resource plus service) (done)**
- Done: `api/employee.service.ts` is a port of the React mock adapter. It loads `data/employees.json` once through HttpClient, keeps an in-memory list, and returns copies. It is Promise-based, like the React async functions.
- Done: `data/employee-data.ts` is the RTK Query counterpart. A `resource()` holds the list. Create, update and delete set a pending flag, call the service, then call `list.reload()` on success.
- Done: reactive form (`components/employee-form`) with trimmed validators and the React validation message. Fields are disabled while saving.
- Done: presentational `EmployeeView`, `EmployeeList` (DataTable with templated columns), `EmployeeForm` and `EmployeeDeleteConfirm`. `pages/employee-page.ts` is smart. It owns the panel union (closed, form, delete) and closes the panel only after a save or delete succeeds.
- Done: the first load shows Loading. A refresh after a save does not blank the table.
- Changed: `DataTableColumnDef` now types the cell context as `any`, because the directive cannot see the row type. Templates like `let-employee` need it to read fields.
- Added: `shared/testing/dialog-polyfill.ts`, a test-only stand-in for `showModal` and `close`, which jsdom lacks. Both the SidePanel spec and the page spec use it.
- Verified: `ng build` passes, `tsc` passes for app and spec, and `ng test` passes (94 tests). The page test runs the real resource, data layer and service through add, edit, delete and cancel, with HTTP mocked and fake timers.
- Test lesson: the mock service edits its list in place, so each test must flush a fresh copy of the seed data. Sharing one array leaks state between tests.

**Step 6: customers (NgRx, classic style) (done)**
- Done: `store/customer.actions.ts` uses string constants and creator functions in the UI3 shape `{ type, data, error, meta }`. It is the contrast with the chart's `createActionGroup`. `CustomerAction` is a union of all creators.
- Done: `store/customer.reducer.ts` is a plain `switch` reducer with `isLoading`, `isSaving`, `isDeleting`, `loadError`, `saveError`, `deleteError` and `panel`. A save or delete success closes the panel. Closing is ignored while a save or delete runs.
- Done: `store/customer.effects.ts` replaces the React middleware. Each request stream uses `exhaustMap`, which covers the isLoading, isSaving and isDeleting guards.
- Done: `api/customer.service.ts` is Observable-based. The seed list is cached with `shareReplay`, which resets on error so a failed load can be retried. Save, delete and load use `delay(300)`.
- Done: `store/customer.selectors.ts` uses `createFeatureSelector`. The panel error comes from whichever request the open panel started.
- Done: smart `CustomerPage` dispatches load on `ngOnInit` (the React componentDidMount). `store.selectSignal` stands in for connect. The presentational `CustomerView` mirrors the React CustomerPage.
- Done: `CustomerForm` is a reactive form instead of the React class with its own state. `CustomerList` and `CustomerDeleteConfirm` are presentational.
- Verified: `ng build` passes, `tsc` passes for app and spec, and `ng test` passes (130 tests). The store tests run the real reducer, effects and service, covering the duplicate guard, load, add, edit, delete, both error paths, and the rule that the panel stays open while a save runs.
- Boundary check: customer components import no store, NgRx or API code. Shared UI imports no NgRx or features.

**Step 7: tests and quality gates**
- Unit tests with Vitest (`ng test`): reducers, selectors, the chart effect (with `fakeAsync` or a marble test), `EmployeeService`, the auth guard, and the form validators.
- Component tests for `DataTable`, `SidePanel` and the forms. These are the browser-behavior tests the React docs say are still missing.
- Boundary tests: port `architecture.test.mjs` so it reads the Angular files. Rules: components do not import `store/`, `api/` or `@ngrx`; models import nothing from Angular or NgRx; `shared/platform-ui` imports no features.
- Formatting and lint: Prettier (already in `.prettierrc`), plus the Angular ESLint setup if you want it.
- Add `npm run check:all` as a script that runs build, tests and boundary tests, to match the React app.

Status: done.
- Done: `tests/architecture.test.mjs` (Node test runner, 10 rules) reads the Angular source. 10 of 10 pass.
- Done: `angular-eslint` added (`eslint.config.js`, `ng lint`). The first run found 11 errors: 7 outputs named like DOM events (`cancel`, `close`, `load`, `toggle`), 2 `any` uses, and 2 accessibility findings on the side-panel backdrop click. Outputs were renamed (`cancelled`, `dismissed`, `loadRequested`, `toggleRequested`) with all consumers and specs updated. The `any` in `token.interceptor.ts` became `unknown`. The `any` in `DataTableColumnDef` keeps a disable comment with a reason. The backdrop click keeps a scoped disable comment, because keyboard dismissal is the native Escape event.
- Done: Prettier formatting applied with `npm run format`. `npm run format:check` passes.
- Verified with `npm run check:all` (typecheck, lint, format:check, build): exit 0.
- Verified with `npm run test:unit`: 21 files, 130 tests pass.
- Not done: no CI workflow exists in this repo (no `.github/workflows`), so the gates run only when invoked by hand.

**Step 8: documentation**
- `docs/architecture.md`: folder layout, dependency rules, flows for chart, employee and customer, and the login flow. Use the React docs as the template.
- Keep this plan as the record of decisions.

Status: done.
- Done: `docs/architecture.md` written from the Angular code, not copied from the React guide. It covers the folder layout, the 10 boundary rules, routing and guards, the three state approaches (NgRx feature for chart, classic NgRx for customer, resource for employee), shared UI, the placeholder-auth note (including the unwired `src/app/auth/` scaffold), and the quality gates.
- Differences from the React guide, stated in the doc: SidePanel uses the native `<dialog>` element rather than a portal; the tooling is npm and Angular CLI rather than pnpm and Vite; and there is no CI workflow yet.

## 6. Angular-specific things to watch

- **Change detection**: use signals and `OnPush` in presentational components. Avoid mutating arrays in place. Angular only sees new references.
- **Async data in templates**: use `@if` and `@for` with `track`. Use the `async` pipe or signals instead of subscribing in components.
- **Forms**: reactive forms are the only form approach in this plan. Do not mix template-driven forms in.
- **Dialog**: `showModal()` must be called after the element is in the DOM. Use `viewChild` and `afterNextRender`, or call it from an effect.
- **SSR, if kept**: `sessionStorage`, `window`, `document` and timers must run only in the browser. Use `isPlatformBrowser` or `afterNextRender`. This is why removing SSR is the recommended default.
- **Routing**: functional guards (`CanActivateFn`) and `loadComponent` are the modern forms. Avoid `NgModule` routing.
- **Security**: remove the hard-coded credentials from `app.ts`. Do not store real tokens in sessionStorage. The React docs make the same point.

## 7. Parity checklist

Mark each item when it works the same as the React app.

- [ ] Login placeholder with sessionStorage restore on refresh
- [ ] Logout button in the profile menu
- [ ] 15-minute inactivity logout (shortened for testing)
- [ ] Side nav in rail and full modes, toggled from the header
- [ ] Dashboard total, Refresh disabled while loading
- [ ] Chart: load, load with error, duplicate-click guard, 800 ms delay
- [ ] Employees: list, loading and error states, add, edit, delete, cancel
- [ ] Customers: same as employees, built in the classic style
- [ ] Form validation messages match React
- [ ] Side panel: Escape and backdrop close, focus restored on close
- [ ] Responsive table: cards under 640 px
- [ ] 404 page for unknown routes
- [x] Boundary tests pass
- [x] `ng build` and `ng test` pass

## 8. Next steps for you

1. Confirm the decisions in section 3. The defaults are: build in `src/AngularApp`, remove SSR, use NgRx for chart and customer, use a resource for employees, keep the mock login, and drop Tailwind.
2. Start with step 0 and step 1.

Once the basics are working, the real `AuthService` and token interceptor in the scaffold can replace the mock login. That is the last step and is optional.
