# Demo App

A small React + TypeScript learning app demonstrating presentational components, application and feature containers, Redux Toolkit, RTK Query, and a reusable UI workspace package.

## Run it

```bash
pnpm install
pnpm run dev
pnpm test              # architecture boundary regression checks
pnpm run check:all     # typecheck, lint, format check and production build
pnpm run fix           # fix lint problems and reformat the source
```

## Structure

- `src/components/App/` — presentational application shell
- `src/containers/` — application composition: authentication and route-to-page wiring
- `src/features/<name>/` — feature-owned components, containers, models, data access and state
- `src/store/` — app-wide store composition and app-level state
- `packages/platform-ui/` — reusable, feature-agnostic UI primitives (`SidePanel`, `DataTable`, `BarChart`)
- `tests/` — architecture dependency-boundary regression checks
- `docs/architecture.md` — dependency rules, data flows and extension guide

## Quality checks

The GitHub Actions workflow runs architecture tests, TypeScript checks, ESLint, Prettier and a production build. Browser-level component and end-to-end tests are not yet configured and should be added before treating this learning app as production-ready.

## Versions

React 19, React Router 7, React Redux 9, Redux Toolkit 2, TypeScript 6, Vite 8.
