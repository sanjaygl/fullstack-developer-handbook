import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

// Architecture regression checks for the Angular learning app. They read source text, so they run
// without compiling. Behavioural tests live next to the code and run with `ng test`.

const root = process.cwd();
const appRoot = 'src/app';

const listFiles = (directory) =>
  readdirSync(path.join(root, directory)).flatMap((name) => {
    const relativePath = path.join(directory, name);
    return statSync(path.join(root, relativePath)).isDirectory()
      ? listFiles(relativePath)
      : [relativePath];
  });

// Production TypeScript only: spec files are excluded.
const sourceFiles = (directory) =>
  listFiles(directory).filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'));

const read = (file) => readFileSync(path.join(root, file), 'utf8');

const toPosix = (file) => file.split(path.sep).join('/');

// Import specifiers in a file. Relative ones are resolved to a path from the project root, so
// rules can check where an import really points, whatever the number of "../" steps.
const importsOf = (file) => {
  const text = read(file);
  const specifiers = [
    ...text.matchAll(/from\s+['"]([^'"]+)['"]/g),
    ...text.matchAll(/import\(\s*['"]([^'"]+)['"]\s*\)/g),
  ].map((match) => match[1]);

  return specifiers.map((specifier) =>
    specifier.startsWith('.')
      ? toPosix(path.normalize(path.join(path.dirname(file), specifier)))
      : specifier,
  );
};

const folderOf = (file) => toPosix(file).split('/');

const isComponentFile = (file) => folderOf(file).includes('components');

const violationsFor = (files, forbidden) =>
  files.flatMap((file) =>
    importsOf(file)
      .filter((specifier) => forbidden.some((pattern) => pattern.test(specifier)))
      .map((specifier) => `${toPosix(file)} imports ${specifier}`),
  );

test('presentational components do not depend on the store, API, data, pages or HTTP', () => {
  const componentFiles = sourceFiles(appRoot).filter(isComponentFile);
  const forbidden = [
    /(^|\/)store(\/|$)/,
    /^@ngrx\//,
    /(^|\/)api(\/|$)/,
    /(^|\/)data(\/|$)/,
    /(^|\/)pages(\/|$)/,
    /^@angular\/common\/http/,
    /(^|\/)core\/auth(\/|$)/,
    /(^|\/)core\/layout(\/|$)/,
  ];

  const violations = violationsFor(componentFiles, forbidden);
  assert.deepEqual(
    violations,
    [],
    `Presentational components must receive state and behaviour through inputs and outputs:\n${violations.join('\n')}`,
  );
});

test('shared platform UI stays independent from features, core, shell and state', () => {
  const sharedFiles = sourceFiles(`${appRoot}/shared`);
  // Anchored to the app's own source paths, so "@angular/core" is not mistaken for app/core.
  const forbidden = [
    /^src\/app\/features(\/|$)/,
    /^src\/app\/core(\/|$)/,
    /^src\/app\/shell(\/|$)/,
    /(^|\/)store(\/|$)/,
    /^@ngrx\//,
  ];

  const violations = violationsFor(sharedFiles, forbidden);
  assert.deepEqual(
    violations,
    [],
    `Shared UI must not depend on application or feature code:\n${violations.join('\n')}`,
  );
});

test('feature models are framework-independent contracts', () => {
  const modelFiles = sourceFiles(appRoot).filter(
    (file) => folderOf(file).includes('features') && folderOf(file).includes('model'),
  );
  const forbidden = [/^@angular\//, /^@ngrx\//, /^rxjs/, /(^|\/)shared(\/|$)/];

  const violations = violationsFor(modelFiles, forbidden);
  assert.deepEqual(
    violations,
    [],
    `Feature models must not import UI, state or framework code:\n${violations.join('\n')}`,
  );
});

test('features do not import each other, except the dashboard reading chart state', () => {
  const featureFiles = sourceFiles(appRoot).filter((file) => folderOf(file).includes('features'));
  const featureOf = (file) => folderOf(file)[folderOf(file).indexOf('features') + 1];

  const violations = featureFiles.flatMap((file) =>
    importsOf(file)
      .filter((specifier) => /(^|\/)features\/[^/]+\//.test(specifier))
      .map((specifier) => ({
        file,
        target: specifier.match(/features\/([^/]+)\//)[1],
        owner: featureOf(file),
      }))
      .filter(({ owner, target }) => owner !== target)
      .filter(({ owner, target }) => !(owner === 'dashboard' && target === 'chart'))
      .map(({ file: owner, target }) => `${toPosix(owner)} imports feature "${target}"`),
  );

  assert.deepEqual(violations, [], `Features must not reach into each other:\n${violations.join('\n')}`);
});

test('no feature, shared or core file imports the application root', () => {
  const files = [
    ...sourceFiles(`${appRoot}/features`),
    ...sourceFiles(`${appRoot}/shared`),
    ...sourceFiles(`${appRoot}/core`),
  ];
  const forbidden = [/(^|\/)src\/app\/app\.(config|routes|ts)$/, /(^|\/)app\.(config|routes)$/];

  const violations = violationsFor(files, forbidden);
  assert.deepEqual(violations, [], `Only the application root may import app config or routes:\n${violations.join('\n')}`);
});

test('reducers stay pure: they import no HTTP, API or effect code', () => {
  const reducerFiles = sourceFiles(appRoot).filter((file) => /\.reducer\.ts$/.test(file));
  assert.ok(reducerFiles.length >= 2, 'expected the chart and customer reducers');

  const forbidden = [/(^|\/)api(\/|$)/, /^@angular\/common\/http/, /(^|\/)effects(\/|$)/];
  const violations = violationsFor(reducerFiles, forbidden);
  assert.deepEqual(violations, [], `Reducers must not perform side effects:\n${violations.join('\n')}`);
});

test('the dashboard refresh button is disabled while chart data is loading', () => {
  const view = read(`${appRoot}/features/dashboard/components/dashboard-view/dashboard-view.html`);
  assert.match(view, /\[disabled\]="isRefreshing\(\)"/);

  const page = read(`${appRoot}/features/dashboard/pages/dashboard-page.ts`);
  assert.match(page, /chartFeature\.selectIsLoading|selectIsLoading/);
});

test('the side panel keeps modal behaviour: showModal, Escape handling, scroll lock', () => {
  const panel = read(`${appRoot}/shared/platform-ui/side-panel/side-panel.ts`);
  const template = read(`${appRoot}/shared/platform-ui/side-panel/side-panel.html`);

  assert.match(panel, /dialog\.showModal\(\)/);
  assert.match(panel, /document\.body\.style\.overflow = 'hidden'/);
  assert.match(panel, /event\.preventDefault\(\)/);
  assert.match(template, /\(cancel\)="onCancel\(\$event\)"/);
});

test('chart and customer effects guard duplicate requests with exhaustMap', () => {
  const chartEffects = read(`${appRoot}/features/chart/store/chart.effects.ts`);
  const customerEffects = read(`${appRoot}/features/customer/store/customer.effects.ts`);

  assert.match(chartEffects, /exhaustMap/);
  assert.match(customerEffects, /exhaustMap/);
});

test('package scripts expose architecture tests, unit tests and a complete quality gate', () => {
  const packageJson = JSON.parse(read('package.json'));
  assert.equal(packageJson.scripts['test:architecture'], 'node --test tests/architecture.test.mjs');
  assert.equal(packageJson.scripts['test:unit'], 'ng test --watch=false');
  assert.match(packageJson.scripts.test, /test:architecture/);
  assert.match(packageJson.scripts.test, /test:unit/);
  assert.match(packageJson.scripts['check:all'], /typecheck.*lint.*format:check.*build/);
});
