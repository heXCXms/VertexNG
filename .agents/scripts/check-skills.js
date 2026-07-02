const fs = require('fs');
const path = require('path');

const repoRoot = process.cwd();
const skillsRoot = path.join(repoRoot, '.agents', 'skills');
const softLineLimit = 200;
const hardLineLimit = 250;

function readFile(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function listSkillDirs() {
  if (!fs.existsSync(skillsRoot)) {
    return [];
  }

  return fs
    .readdirSync(skillsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(skillsRoot, entry.name))
    .sort();
}

function extractFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---\n/);
  return match?.[1] ?? null;
}

function hasSection(content, heading) {
  return content.includes(`## ${heading}`);
}

function collectReferencePaths(content) {
  const matches = content.matchAll(/references\/[A-Za-z0-9-_/]+\.md/g);
  return Array.from(new Set(Array.from(matches, (match) => match[0])));
}

function validateSkill(skillDir) {
  const issues = [];
  const skillName = path.basename(skillDir);
  const skillMdPath = path.join(skillDir, 'SKILL.md');

  if (!fs.existsSync(skillMdPath)) {
    return [{ level: 'error', skill: skillName, message: 'missing SKILL.md' }];
  }

  const content = readFile(skillMdPath);
  const frontmatter = extractFrontmatter(content);
  const lines = content.split('\n').length;

  if (!frontmatter) {
    issues.push({ level: 'error', skill: skillName, message: 'missing YAML frontmatter' });
  } else {
    const nameMatch = frontmatter.match(/^name:\s*(.+)$/m);
    const descriptionMatch = frontmatter.match(/^description:\s*(.+)$/m);

    if (!nameMatch) {
      issues.push({ level: 'error', skill: skillName, message: 'frontmatter missing `name`' });
    } else {
      const declaredName = nameMatch[1].trim().replace(/^['"]|['"]$/g, '');
      if (declaredName !== skillName) {
        issues.push({
          level: 'error',
          skill: skillName,
          message: `frontmatter name must match directory (${declaredName} !== ${skillName})`,
        });
      }
    }

    if (!descriptionMatch) {
      issues.push({ level: 'error', skill: skillName, message: 'frontmatter missing `description`' });
    } else if (descriptionMatch[1].trim().length > 1024) {
      issues.push({ level: 'error', skill: skillName, message: 'frontmatter description exceeds 1024 characters' });
    }
  }

  if (!hasSection(content, 'When to use')) {
    issues.push({ level: 'error', skill: skillName, message: 'missing `## When to use` section' });
  }

  if (!hasSection(content, 'Rules')) {
    issues.push({ level: 'error', skill: skillName, message: 'missing `## Rules` section' });
  }

  if (lines > softLineLimit) {
    issues.push({ level: 'warning', skill: skillName, message: `SKILL.md is ${lines} lines; target is <= ${softLineLimit}` });
  }

  if (lines > hardLineLimit) {
    issues.push({ level: 'error', skill: skillName, message: `SKILL.md exceeds hard limit (${lines} > ${hardLineLimit})` });
  }

  for (const relativeRefPath of collectReferencePaths(content)) {
    const absoluteRefPath = path.join(skillDir, relativeRefPath);
    if (!fs.existsSync(absoluteRefPath)) {
      issues.push({ level: 'error', skill: skillName, message: `referenced file does not exist: ${relativeRefPath}` });
    }
  }

  return issues;
}

const skillDirs = listSkillDirs();
const issues = skillDirs.flatMap(validateSkill);
const warnings = issues.filter((issue) => issue.level === 'warning');
const errors = issues.filter((issue) => issue.level === 'error');

if (warnings.length > 0) {
  console.log('Skill warnings:');
  for (const warning of warnings) {
    console.log(`  WARN  ${warning.skill}: ${warning.message}`);
  }
  console.log('');
}

if (errors.length > 0) {
  console.error('Skill validation failed:');
  for (const error of errors) {
    console.error(`  ERROR ${error.skill}: ${error.message}`);
  }
  process.exit(1);
}

console.log(`Skill validation passed for ${skillDirs.length} skills.`);

