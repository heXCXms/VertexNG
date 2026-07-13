import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const root = path.resolve('libs/design-system/src/lib/material/components');
const output = path.resolve('apps/demo/src/app/component/examples/shared/component-api.generated.ts');

function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? files(full) : entry.name.endsWith('.component.ts') ? [full] : [];
  });
}

function componentSelector(node, source) {
  const decorators = ts.canHaveDecorators(node) ? ts.getDecorators(node) ?? [] : [];
  for (const decorator of decorators) {
    const call = decorator.expression;
    if (!ts.isCallExpression(call) || call.expression.getText(source) !== 'Component') continue;
    const metadata = call.arguments[0];
    if (!metadata || !ts.isObjectLiteralExpression(metadata)) continue;
    const selector = metadata.properties.find(property => ts.isPropertyAssignment(property) && property.name.getText(source) === 'selector');
    if (selector && ts.isPropertyAssignment(selector) && ts.isStringLiteralLike(selector.initializer)) {
      return selector.initializer.text.split(',').map(value => value.trim()).find(value => value.startsWith('ui-')) ?? selector.initializer.text;
    }
  }
  return '';
}

function inferredType(expression, source) {
  if (!expression) return 'unknown';
  if (ts.isStringLiteralLike(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) return 'string';
  if (expression.kind === ts.SyntaxKind.TrueKeyword || expression.kind === ts.SyntaxKind.FalseKeyword) return 'boolean';
  if (ts.isNumericLiteral(expression)) return 'number';
  if (ts.isArrayLiteralExpression(expression)) return 'readonly unknown[]';
  if (ts.isObjectLiteralExpression(expression)) return 'object';
  return 'inferred';
}

function defaultValue(expression, source, required) {
  if (required || !expression) return '-';
  const text = expression.getText(source).replace(/\s+/g, ' ');
  return text.length > 42 ? `${text.slice(0, 39)}...` : text;
}

function aliasFromCall(call, source) {
  const options = call.arguments[1];
  if (!options || !ts.isObjectLiteralExpression(options)) return '';
  const alias = options.properties.find(property => ts.isPropertyAssignment(property) && property.name.getText(source) === 'alias');
  return alias && ts.isPropertyAssignment(alias) && ts.isStringLiteralLike(alias.initializer) ? alias.initializer.text : '';
}

const descriptions = {
  control: 'Signal Forms field bound to the component value and state.',
  label: 'Visible label for the control.',
  hint: 'Supporting text displayed below the control.',
  disabled: 'Disables user interaction when true.',
  readonly: 'Prevents value changes while preserving readable content.',
  required: 'Marks the value as required.',
  ariaLabel: 'Accessible label used when visible text is insufficient.',
  valueChange: 'Emits the normalized value after a user change.',
  onBlur: 'Emits when focus leaves the control.'
};

function humanize(name) {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').toLowerCase();
}

function memberDescription(name, kind) {
  if (descriptions[name]) return descriptions[name];
  const words = humanize(name);
  if (kind === 'input') return `Input value for ${words}.`;
  if (kind === 'output') return `Emits when ${words} occurs.`;
  return `Two-way value for ${words}.`;
}

const definitions = {};
for (const file of files(root)) {
  const text = fs.readFileSync(file, 'utf8');
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  for (const statement of source.statements) {
    if (!ts.isClassDeclaration(statement)) continue;
    const selector = componentSelector(statement, source);
    if (!selector || selector.startsWith('[') || selector.includes('file-upload-item') || selector.includes('image-editor') || selector.includes('preview-dialog') || selector === 'ui-tab-panel') continue;
    const rows = [];
    for (const member of statement.members) {
      if (!ts.isPropertyDeclaration(member) || !member.initializer || !ts.isCallExpression(member.initializer)) continue;
      const call = member.initializer;
      const callee = call.expression.getText(source);
      const kind = callee === 'input' || callee === 'input.required' ? 'input' : callee === 'model' ? 'model' : callee === 'output' ? 'output' : '';
      if (!kind) continue;
      const declaredName = member.name.getText(source);
      const name = kind === 'input' ? aliasFromCall(call, source) || declaredName : declaredName;
      const required = callee === 'input.required';
      const type = call.typeArguments?.[0]?.getText(source) ?? inferredType(call.arguments[0], source);
      const property = kind === 'input' ? `[${name}]` : kind === 'output' ? `(${name})` : `[(${name})]`;
      const description = memberDescription(name, kind);
      rows.push({ property, description, type, defaultValue: kind === 'output' ? '-' : defaultValue(call.arguments[0], source, required) });
    }
    definitions[selector] = { selector: `<${selector}>`, rows };
  }
}

const banner = `// Generated by scripts/generate-component-api.mjs. Do not edit manually.\nimport type { ApiDocRow } from './api-docs.component';\n\nexport interface GeneratedComponentApi {\n  selector: string;\n  rows: readonly ApiDocRow[];\n}\n\n`;
const body = `export const COMPONENT_API_DOCS = ${JSON.stringify(definitions, null, 2)} as const satisfies Readonly<Record<string, GeneratedComponentApi>>;\n`;
const generated = banner + body;
if (process.argv.includes('--check')) {
  const current = fs.existsSync(output) ? fs.readFileSync(output, 'utf8') : '';
  if (current !== generated) {
    console.error('Generated component API metadata is stale. Run npm run ds:api.');
    process.exit(1);
  }
  console.log(`Verified ${Object.keys(definitions).length} component API definitions.`);
} else {
  fs.writeFileSync(output, generated);
  console.log(`Generated ${Object.keys(definitions).length} component API definitions.`);
}
