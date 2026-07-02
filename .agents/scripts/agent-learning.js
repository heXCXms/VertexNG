const fs = require('fs');
const path = require('path');

const repoRoot = process.cwd();
const learningRoot = path.join(repoRoot, '.agents', 'learnings');
const skillsRoot = path.join(repoRoot, '.agents', 'skills');
const priorities = ['critical', 'standard', 'nice-to-have'];
const sources = ['reviewer-correction', 'repeated-correction', 'self-review', 'code-review', 'eval-failure', 'user-instruction', 'other'];

function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

function todayIsoDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function parseArgs(args) {
  const flags = {};
  const positionals = [];
  let command = null;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = args[index + 1];
      if (next && !next.startsWith('--')) {
        flags[key] = next;
        index += 1;
      } else {
        flags[key] = true;
      }
    } else if (!command) {
      command = arg;
    } else {
      positionals.push(arg);
    }
  }

  return { command, flags, positionals };
}

function requireFlag(flags, name) {
  const value = flags[name];
  if (typeof value !== 'string' || !value.trim()) {
    fail(`Missing required --${name}.`);
  }
  return value.trim();
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50)
    .replace(/-+$/g, '') || 'learning-note';
}

function queuePaths() {
  const pendingDir = path.join(learningRoot, 'pending');
  const archiveDir = path.join(learningRoot, 'archive');
  fs.mkdirSync(pendingDir, { recursive: true });
  fs.mkdirSync(archiveDir, { recursive: true });
  return { pendingDir, archiveDir };
}

function listAreas() {
  const skillAreas = fs.existsSync(skillsRoot)
    ? fs.readdirSync(skillsRoot, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name)
    : [];
  return Array.from(new Set([...skillAreas, 'angular-signal-form-design-system', 'README'])).sort();
}

function runListAreas() {
  for (const area of listAreas()) {
    console.log(area);
  }
}

function runList() {
  const { pendingDir } = queuePaths();
  const notes = fs.readdirSync(pendingDir).filter((file) => file.endsWith('.md')).sort();
  if (notes.length === 0) {
    console.log('No pending learning notes found.');
    return;
  }
  for (const note of notes) {
    console.log(note.replace(/\.md$/, ''));
  }
}

function runTemplate() {
  console.log(`---
status: pending
area: ui-components
priority: standard
source: user-instruction
linked_task: n/a
created: ${todayIsoDate()}
outcome:
outcome_target:
archived:
---

# Short Learning Title

## Summary

One concise sentence describing the lesson.

## Evidence

- path/to/file.ts:42
- Short explanation of what was observed.

## Recommendation

What should change if this is promoted.

## Proposed Destination

- Existing skill: .agents/skills/ui-components/SKILL.md

## Review Notes
`);
}

function runRecord(flags) {
  if (flags.yes || flags.force) {
    fail('`--yes` and `--force` are intentionally unsupported.');
  }

  const area = requireFlag(flags, 'area');
  const priority = requireFlag(flags, 'priority');
  const source = requireFlag(flags, 'source');
  const task = requireFlag(flags, 'task');
  const summary = requireFlag(flags, 'summary');
  const evidence = requireFlag(flags, 'evidence');
  const recommendation = requireFlag(flags, 'recommendation');

  if (!listAreas().includes(area)) {
    fail(`Invalid --area "${area}". Run list-areas to see valid values.`);
  }

  if (!priorities.includes(priority)) {
    fail(`Invalid --priority "${priority}". Use: ${priorities.join(' | ')}.`);
  }

  if (!sources.includes(source)) {
    fail(`Invalid --source "${source}". Use: ${sources.join(' | ')}.`);
  }

  const created = todayIsoDate();
  const slug = slugify(flags.slug || summary);
  const title = flags.title || summary;
  const noteId = `${created}-${area}-${slug}`;
  const { pendingDir } = queuePaths();
  const notePath = path.join(pendingDir, `${noteId}.md`);

  if (fs.existsSync(notePath)) {
    fail(`Pending note already exists: ${noteId}.`);
  }

  const markdown = `---
status: pending
area: ${area}
priority: ${priority}
source: ${source}
linked_task: ${task}
created: ${created}
outcome:
outcome_target:
archived:
---

# ${title}

## Summary

${summary}

## Evidence

${evidence.split('\n').map((line) => `- ${line.replace(/^- /, '')}`).join('\n')}

## Recommendation

${recommendation}

## Proposed Destination

TBD during review.

## Review Notes
`;

  fs.writeFileSync(notePath, markdown, { flag: 'wx' });
  console.log(`Recorded pending learning note: ${path.relative(repoRoot, notePath)}`);
}

function runArchive(flags, positionals) {
  const noteId = positionals[0];
  const outcome = requireFlag(flags, 'outcome');
  if (!noteId) {
    fail('Missing <note-id> for archive.');
  }

  const { pendingDir, archiveDir } = queuePaths();
  const pendingPath = path.join(pendingDir, `${noteId}.md`);
  const archivePath = path.join(archiveDir, `${noteId}.md`);

  if (!fs.existsSync(pendingPath)) {
    fail(`Pending note not found: ${noteId}.`);
  }
  if (fs.existsSync(archivePath)) {
    fail(`Archive note already exists: ${noteId}.`);
  }

  const content = fs.readFileSync(pendingPath, 'utf8')
    .replace(/^status: pending$/m, 'status: archived')
    .replace(/^outcome:.*$/m, `outcome: ${outcome}`)
    .replace(/^archived:.*$/m, `archived: ${todayIsoDate()}`);

  fs.writeFileSync(archivePath, content, { flag: 'wx' });
  fs.unlinkSync(pendingPath);
  console.log(`Archived learning note: ${path.relative(repoRoot, archivePath)}`);
}

function printHelp() {
  console.log(`Usage:
  npm run agent:learn -- template
  npm run agent:learn -- list
  npm run agent:learn -- list-areas
  npm run agent:learn -- record --area <area> --priority <priority> --source <source> --task <task> --summary <text> --evidence <text> --recommendation <text>
  npm run agent:learn -- archive <note-id> --outcome <outcome>
`);
}

const { command, flags, positionals } = parseArgs(process.argv.slice(2));

switch (command) {
  case 'template':
    runTemplate();
    break;
  case 'list':
    runList();
    break;
  case 'list-areas':
    runListAreas();
    break;
  case 'record':
    runRecord(flags);
    break;
  case 'archive':
    runArchive(flags, positionals);
    break;
  default:
    printHelp();
}
