import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = process.cwd();

const listFiles = (directory) =>
  readdirSync(path.join(root, directory)).flatMap((name) => {
    const relativePath = path.join(directory, name);
    const absolutePath = path.join(root, relativePath);
    return statSync(absolutePath).isDirectory()
      ? listFiles(relativePath)
      : [relativePath];
  });

const sourceFiles = (directory) =>
  listFiles(directory).filter((file) => /\.(ts|tsx)$/.test(file));

const read = (file) => readFileSync(path.join(root, file), 'utf8');

const forbiddenComponentImports =
  /(?:from\s*|import\s*\()\s*['"][^'"]*(?:\/containers(?:\/|['"])|\/store(?:\/|['"])|react-redux|@reduxjs\/toolkit\/query)/;

test('presentational components do not depend on containers or state infrastructure', () => {
  const componentFiles = [
    ...sourceFiles('src/components'),
    ...sourceFiles('src/features').filter((file) =>
      file.includes(`${path.sep}components${path.sep}`),
    ),
  ];

  const violations = componentFiles.filter((file) =>
    forbiddenComponentImports.test(read(file)),
  );

  assert.deepEqual(
    violations,
    [],
    `Presentational components must receive state and behavior through props:\n${violations.join('\n')}`,
  );
});

test('platform UI remains independent from application features and state', () => {
  const sharedFiles = sourceFiles('packages/platform-ui');
  const forbidden =
    /(?:from\s*|import\s*\()\s*['"][^'"]*(?:src\/features|src\/store|react-redux|@reduxjs\/toolkit)/;

  const violations = sharedFiles.filter((file) => forbidden.test(read(file)));
  assert.deepEqual(
    violations,
    [],
    `Shared UI must not depend on application or feature implementation:\n${violations.join('\n')}`,
  );
});

test('feature model contracts remain framework-independent', () => {
  const modelFiles = sourceFiles('src/features').filter((file) =>
    file.includes(`${path.sep}model${path.sep}`),
  );
  const forbidden =
    /(?:from\s*|import\s*\()\s*['"][^'"]*(?:react|redux|@reduxjs\/toolkit|platform-ui)/;

  const violations = modelFiles.filter((file) => forbidden.test(read(file)));
  assert.deepEqual(
    violations,
    [],
    `Feature models must not import UI or state frameworks:\n${violations.join('\n')}`,
  );
});

test('chart domain contracts are owned by the chart model', () => {
  assert.ok(
    read('src/features/chart/model/chartTypes.ts').includes('export interface ChartPoint'),
    'ChartPoint must be declared in features/chart/model/chartTypes.ts',
  );
  for (const file of [
    'src/features/chart/store/chartActions.ts',
    'src/features/chart/store/chartSlice.ts',
    'src/features/chart/middleware/chartService.ts',
  ]) {
    assert.match(
      read(file),
      /\.\.\/model\/chartTypes/,
      `${file} must import chart contracts from the feature model`,
    );
  }
});

test('dashboard refresh is disabled while chart data is loading', () => {
  assert.match(
    read('src/features/dashboard/components/Dashboard.tsx'),
    /disabled=\{isRefreshing\}/,
  );
  assert.match(
    read('src/features/dashboard/containers/DashboardContainer.tsx'),
    /selectChartIsLoading|selectChartError/,
  );
});

test('pnpm scripts expose architecture tests, conditional unit tests and a complete quality gate', () => {
  const packageJson = JSON.parse(read('package.json'));
  assert.equal(packageJson.scripts['test:architecture'], 'node --test tests/architecture.test.mjs');
  assert.equal(packageJson.scripts['test:unit'], 'node scripts/run-unit-tests.mjs');
  assert.equal(
    packageJson.scripts.test,
    'pnpm run test:architecture && pnpm run test:unit',
  );
  assert.match(packageJson.scripts['check:all'], /typecheck.*lint.*format:check.*build/);
});

test('SidePanel implements modal isolation and keyboard accessibility', () => {
  const sidePanel = read('packages/platform-ui/src/SidePanel/SidePanel.tsx');
  assert.match(sidePanel, /createPortal/);
  assert.match(sidePanel, /aria-modal="true"/);
  assert.match(sidePanel, /element\.inert = true/);
  assert.match(sidePanel, /document\.body\.style\.overflow = 'hidden'/);
  assert.match(sidePanel, /addEventListener\('focusin'/);
  assert.match(sidePanel, /event\.key === 'Escape'/);
  assert.match(sidePanel, /event\.key !== 'Tab'/);
});

test('chart feature selectors do not depend on the application root store', () => {
  const selectors = read('src/features/chart/store/chartSelectors.ts');
  assert.doesNotMatch(selectors, /store\/index/);
  assert.match(selectors, /interface ChartRootState/);
});
