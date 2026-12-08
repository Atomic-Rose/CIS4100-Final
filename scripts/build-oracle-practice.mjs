import { mkdir, writeFile } from 'node:fs/promises';
import { practiceSqlFiles } from '../src/data/sql-practice-schema.js';

const folder = new URL('../sql/', import.meta.url);
await mkdir(folder, { recursive: true });
for (const file of Object.values(practiceSqlFiles)) {
  await writeFile(new URL(file.name, folder), file.text, 'utf8');
}
