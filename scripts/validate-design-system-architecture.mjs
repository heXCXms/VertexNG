import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const designSystemRoot = join(root, 'libs', 'design-system', 'src', 'lib');
const typesRoot = join(root, 'libs', 'design-system-types', 'src', 'lib');
const materialComponentsRoot = join(designSystemRoot, 'material', 'components');
const customComponentsRoot = join(designSystemRoot, 'custom', 'components');
const publicComponentIndex = join(materialComponentsRoot, 'index.ts');
const componentStatusFile = join(typesRoot, 'models', 'component-status.ts');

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

for (const folder of ['assets', 'custom', 'material', 'registry', 'services', 'styles', 'themes']) {
  assertDir(join(designSystemRoot, folder));
}

for (const folder of ['constants', 'enums', 'interface', 'mapper', 'models', 'types', 'utilities', 'validators']) {
  assertDir(join(typesRoot, folder));
}

const categories = ['actions', 'forms', 'feedback', 'overlays', 'data-display', 'layout'];
const helperFolders = new Set(['shared']);

for (const category of categories) {
  const categoryRoot = join(materialComponentsRoot, category);
  assertDir(categoryRoot);

  if (!existsSync(categoryRoot)) {
    continue;
  }

  for (const entry of readdirSync(categoryRoot)) {
    const componentRoot = join(categoryRoot, entry);

    if (!statSync(componentRoot).isDirectory()) {
      continue;
    }

    if (helperFolders.has(entry)) {
      continue;
    }

    if (!entry.startsWith('ui-')) {
      fail(`Component folder must use ui-* prefix: ${relative(root, componentRoot)}`);
    }

    const folderFiles = readdirSync(componentRoot);
    const componentFiles = folderFiles.filter(file => file.endsWith('.component.ts'));
    const templateFiles = folderFiles.filter(file => file.endsWith('.component.html'));
    const styleFiles = folderFiles.filter(file => file.endsWith('.component.scss'));

    if (componentFiles.length === 0) {
      fail(`Missing component TypeScript file in: ${relative(root, componentRoot)}`);
    }

    if (templateFiles.length === 0) {
      fail(`Missing component template file in: ${relative(root, componentRoot)}`);
    }

    if (styleFiles.length === 0) {
      fail(`Missing component stylesheet file in: ${relative(root, componentRoot)}`);
    }

    if (componentFiles.length === 0) {
      continue;
    }

    for (const fileName of componentFiles) {
      const componentFile = join(componentRoot, fileName);
      const source = read(componentFile);

      if (!source.includes('standalone: true')) {
        fail(`Component must be standalone: ${relative(root, componentFile)}`);
      }

      if (!source.includes('ChangeDetectionStrategy.OnPush')) {
        fail(`Component must use OnPush: ${relative(root, componentFile)}`);
      }

      if (/\.svg['"`]/.test(source)) {
        fail(`Component must use registries instead of direct SVG asset paths: ${relative(root, componentFile)}`);
      }
    }
  }
}

assertDir(customComponentsRoot);

function extractStatusSelectors(source, arrayName) {
  const block = source.match(new RegExp(`const ${arrayName} = \\[([\\s\\S]*?)\\] as const;`));

  if (!block) {
    fail(`Missing ${arrayName} component status list`);
    return [];
  }

  return [...block[1].matchAll(/'(ui-[^']+)'/g)].map(match => match[1]);
}

if (existsSync(publicComponentIndex) && existsSync(componentStatusFile)) {
  const componentIndexSource = read(publicComponentIndex);
  const publicSelectors = [];

  for (const componentExport of componentIndexSource.matchAll(/export \* from '([^']+\.component)'/g)) {
    const componentFile = join(materialComponentsRoot, `${componentExport[1]}.ts`);

    if (!existsSync(componentFile)) {
      fail(`Public component export does not exist: ${relative(root, componentFile)}`);
      continue;
    }

    for (const selectorDeclaration of read(componentFile).matchAll(/selector:\s*'([^']+)'/g)) {
      publicSelectors.push(...selectorDeclaration[1]
        .split(',')
        .map(selector => selector.trim())
        .filter(selector => selector.startsWith('ui-')));
    }
  }

  const statusSource = read(componentStatusFile);
  const statusSelectors = [
    ...extractStatusSelectors(statusSource, 'stable'),
    ...extractStatusSelectors(statusSource, 'preview')
  ];
  const duplicatedStatuses = statusSelectors.filter((selector, index) => statusSelectors.indexOf(selector) !== index);
  const missingStatuses = publicSelectors.filter(selector => !statusSelectors.includes(selector));
  const staleStatuses = statusSelectors.filter(selector => !publicSelectors.includes(selector));

  if (duplicatedStatuses.length > 0) {
    fail(`Duplicate component statuses: ${[...new Set(duplicatedStatuses)].join(', ')}`);
  }

  if (missingStatuses.length > 0) {
    fail(`Public components missing status metadata: ${missingStatuses.join(', ')}`);
  }

  if (staleStatuses.length > 0) {
    fail(`Status metadata without a public component: ${staleStatuses.join(', ')}`);
  }

  const excludedSelectors = ['ui-command-menu', 'ui-context-menu', 'ui-timeline', 'ui-bottom-sheet'];
  const implementedExclusions = excludedSelectors.filter(selector => publicSelectors.includes(selector));

  if (implementedExclusions.length > 0) {
    fail(`Out-of-scope components must not be exported: ${implementedExclusions.join(', ')}`);
  }
}

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join('\n'));
  process.exit(1);
}

console.log('Design system architecture validation passed.');
