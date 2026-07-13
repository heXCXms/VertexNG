import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const packageDirectories = [
  'dist/libs/design-system-types',
  'dist/libs/design-system',
];

async function prepareDirectory(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      await prepareDirectory(path);
      continue;
    }

    if (extname(entry.name) === '.map') {
      await rm(path);
      continue;
    }

    if (entry.name.endsWith('.mjs')) {
      const source = await readFile(path, 'utf8');
      const prepared = source.replace(/\r?\n\/\/# sourceMappingURL=.*?\.map\s*$/u, '\n');

      if (prepared !== source) {
        await writeFile(path, prepared, 'utf8');
      }
    }
  }
}

for (const directory of packageDirectories) {
  await prepareDirectory(directory);
}
