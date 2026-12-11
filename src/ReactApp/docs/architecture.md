# Demo App architecture

This guide defines the dependency direction, ownership boundaries, and quality checks for the learning application.

## Folder structure

```
src/
  main.tsx                         entry point: creates the store and router
  index.css                        global theme and base styles
  utils/Routes.ts                  shared route paths
  icons/                           SVG icon components
  store/                           app-wide state and store composition
    index.ts                       root reducer, store factory, middleware registration
    app/                           login placeholder state and sessionStorage helper
    layout/                        side-navigation state and selectors
  containers/                      application-level composition
    App/AppContainer.tsx           authentication state and top-level composition
    Frame/FrameContainer.tsx       routes, frame state, route-to-page composition
  components/App/                  presentational application shell
  features/
    chart/
      model/chartTypes.ts          framework-independent chart contracts
      components/                  ChartCard
      containers/                  ChartContainer
      middleware/chartService.ts   chart request orchestration
      store/                       chart actions, reducer and selectors
    dashboard/
      components/                  Dashboard and StatusCard
      containers/                  DashboardContainer
    employee/
      model/employeeTypes.ts       Employee and NewEmployee contracts
      components/                  Employee page and child components
      containers/                  EmployeeContainer
      api/employeeService.ts       mock data adapter (replace with HTTP later)
      store/employeeApi.ts         RTK Query endpoints and generated hooks
packages/
  platform-ui/                     reusable, feature-agnostic UI primitives
tests/
  architecture.test.mjs            dependency-boundary regression checks
docs/                               architecture guide and diagrams
```

## Dependency rules

- **Application entry point** creates the store and router once. It does not contain feature behavior.
- **Application containers** compose the shell and routes. They own React Redux hooks, dispatch, selectors and cross-feature orchestration.
- **Feature containers** connect feature UI to state and data access. They coordinate user interactions and loading/error states.
- **Feature components** are presentational. They receive data and callbacks through props and must not import containers, Redux hooks, store implementation, or RTK Query hooks.
- **Feature models** own framework-independent domain contracts. Models must not import React, Redux, or UI implementation details.
- **Feature APIs** own data access adapters. The employee mock adapter can be replaced with HTTP calls without changing page components.
- **Feature stores** own feature reducers, selectors, actions and API definitions. The root store composes these at the application boundary.
- **Platform UI** contains feature-agnostic primitives only. Feature code imports through the public `@demo/platform-ui` entry point.

The intended dependency direction is:

```
main.tsx
   |
   v
application containers ------> app store composition
   |
   v
feature containers ----------> feature store / API / model
   |
   v
feature components ----------> feature model + platform-ui
   |
   v
platform-ui (no feature dependencies)
```

Avoid introducing abstraction layers without a concrete use case. Keep business contracts close to their owning feature.

## Application and routing flow

1. `main.tsx` creates the Redux store and wraps the app in `Provider` and `BrowserRouter`.
2. `AppContainer` reads the mock authentication state and composes the application shell.
3. `App` renders the login placeholder or its children; it does not know about containers.
4. `FrameContainer` maps route paths to page containers and connects frame layout state.
5. `Frame` and `Content` render layout only. They do not define routes or import containers.
6. `SideNav` renders navigation links using the shared route constants.

## State and data flows

### Chart (hand-written middleware example)

1. `ChartContainer` dispatches `loadChartData`.
2. `features/chart/middleware/chartService.ts` intercepts the request, dispatches the loading action, loads chart JSON, and dispatches success or failure.
3. `chartSlice` updates state; selectors derive the total, loading state and chart bars.
4. `ChartContainer` passes plain props to `ChartCard`.
5. `DashboardContainer` uses the same chart selectors and request action. Refresh is disabled while the chart request is in progress.

The middleware ignores duplicate work while a request is already active, but still forwards the action through Redux. The data URL uses Vite's `BASE_URL`, so it supports deployments under a path prefix.

### Employee (RTK Query example)

1. `EmployeeContainer` calls generated RTK Query hooks and owns add/edit/delete panel state.
2. `features/employee/store/employeeApi.ts` declares queries and mutations and invalidates the employee tag after changes.
3. `features/employee/api/employeeService.ts` provides the mock in-memory adapter and loads seed JSON once.
4. `features/employee/model/employeeTypes.ts` defines contracts shared by the UI, service and API.
5. Employee components receive data, pending flags, errors and callbacks as props.

The mock adapter is intentionally in-memory: changes are lost after a page refresh. A production backend must own identity generation, persistence, validation, authorization and concurrency control.

## Shared UI

`packages/platform-ui` exposes `SidePanel`, `DataTable` and `BarChart` from its public `src/index.ts` entry point.

The SidePanel renders through a portal and provides:
- Dialog semantics with an accessible title.
- Initial focus and focus containment, including recovery from programmatic focus escape.
- Focus restoration when closed.
- Background inertness and body scroll locking.
- Escape and backdrop dismissal.
- Reduced-motion support.

These behaviors should be verified with browser-level accessibility tests when a UI test runner is introduced. Native browser and assistive-technology behavior should be tested in supported browsers rather than assumed from static inspection.

## Authentication note

The login button and the `sessionStorage` user (`{ name }`) are teaching placeholders only. They do not authenticate a real user and must not be treated as a security boundary. The session ends after 15 minutes without mouse or keyboard activity, as a simple stand-in for UI3's inactivity sign-out. A production app needs an identity provider, tokens with expiry, and server-side authorization on every protected API.

## Quality gates

- `pnpm run typecheck`: TypeScript application check.
- `pnpm run lint`: ESLint.
- `pnpm run format:check`: Prettier formatting check.
- `pnpm run build`: TypeScript project build and Vite production build.
- `pnpm test`: dependency-boundary and architecture regression checks.
- `pnpm run check:all`: typecheck, lint, format check and production build.

GitHub Actions runs the quality gates on pushes to fix branches and on pull requests to `master`. Component, service and end-to-end behavioral tests remain a separate future test layer; the architecture tests are not a substitute for them.

## Adding a page

1. Add the path to `utils/Routes.ts`.
2. Create the page under `features/<feature>/components/` with typed props and no store imports.
3. Create a container under `features/<feature>/containers/` for state or orchestration.
4. Add the route in `containers/Frame/FrameContainer.tsx`.
5. Add the navigation link in `components/App/Frame/SideNav/SideNav.tsx`.
6. Add or update architecture tests when introducing a new dependency boundary.

## Adding employee behavior

Add domain contracts under `features/employee/model`, data access under `features/employee/api`, and endpoints under `features/employee/store/employeeApi.ts`. Keep query and mutation hooks in containers, and pass plain props into UI components.

## Package manager and versions

The repository uses pnpm with `pnpm-lock.yaml` as the authoritative lockfile. Keep the package manager version aligned with the `packageManager` field in `package.json`.

React 19, React Router 7, React Redux 9, Redux Toolkit 2, TypeScript 6, Vite 8.
