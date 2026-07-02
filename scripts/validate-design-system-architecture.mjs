import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const designSystemRoot = join(root, 'libs', 'design-system', 'src', 'lib');
const typesRoot = join(root, 'libs', 'design-system-types', 'src', 'lib');
const componentsRoot = join(designSystemRoot, 'components');

const errors = [];

function fail(message) {
  errors.push(message);
}

function assertDir(path) {
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    fail(`Missing directory: ${relative(root, path)}`);
  }
}

function read(path) {
  return readFileSync(path, 'utf8');
}

for (const project of ['design-system', 'design-system-types']) {
  assertDir(join(root, 'libs', project));
}

const unexpectedLibs = existsSync(join(root, 'libs'))
  ? readdirSync(join(root, 'libs')).filter((name) => !['design-system', 'design-system-types'].includes(name))
  : [];

if (unexpectedLibs.length > 0) {
  fail(`Unexpected libraries under libs/: ${unexpectedLibs.join(', ')}`);
}

for (const folder of ['components', 'base', 'services', 'config', 'registry', 'assets', 'themes', 'styles', 'i18n']) {
  assertDir(join(designSystemRoot, folder));
}

for (const folder of ['enums', 'models', 'helpers', 'validators', 'utilities', 'constants']) {
  assertDir(join(typesRoot, folder));
}

const categories = ['actions', 'forms', 'feedback', 'overlays', 'data-display'];
const requiredSuffixes = [
  'component.ts',
  'component.html',
  'component.scss',
  'types.ts',
  'index.ts'
];

for (const category of categories) {
  const categoryRoot = join(componentsRoot, category);
  assertDir(categoryRoot);

  if (!existsSync(categoryRoot)) {
    continue;
  }

  for (const entry of readdirSync(categoryRoot)) {
    const componentRoot = join(categoryRoot, entry);

    if (!statSync(componentRoot).isDirectory()) {
      continue;
    }

    if (!entry.startsWith('ui-')) {
      fail(`Component folder must use ui-* prefix: ${relative(root, componentRoot)}`);
    }

    for (const suffix of requiredSuffixes) {
      const expected = suffix === 'index.ts' ? join(componentRoot, suffix) : join(componentRoot, `${entry}.${suffix}`);
      if (!existsSync(expected)) {
        fail(`Missing component file: ${relative(root, expected)}`);
      }
    }

    const componentFile = join(componentRoot, `${entry}.component.ts`);
    if (!existsSync(componentFile)) {
      continue;
    }

    const source = read(componentFile);

    if (!source.includes('standalone: true')) {
      fail(`Component must be standalone: ${relative(root, componentFile)}`);
    }

    if (!source.includes('ChangeDetectionStrategy.OnPush')) {
      fail(`Component must use OnPush: ${relative(root, componentFile)}`);
    }

    if (/assets\/|\.svg['"`]/.test(source)) {
      fail(`Component must use registries instead of direct asset paths: ${relative(root, componentFile)}`);
    }
  }
}

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join('\n'));
  process.exit(1);
}

console.log('Design system architecture validation passed.');
