import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const diagramsDir = path.join(root, 'diagrams');
const outputDir = path.join(root, 'dist');
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function validDate(value) {
  if (typeof value !== 'string' || !datePattern.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

const entries = (await readdir(diagramsDir, { withFileTypes: true }).catch((error) => {
  if (error.code === 'ENOENT') return [];
  throw error;
})).filter((entry) => entry.isDirectory()).sort((a, b) => a.name.localeCompare(b.name));
const diagrams = [];
const errors = [];

for (const entry of entries) {
  const slug = entry.name;
  const folder = path.join(diagramsDir, slug);
  let metadata;
  try {
    metadata = JSON.parse(await readFile(path.join(folder, 'meta.json'), 'utf8'));
  } catch (error) {
    errors.push(`${slug}: cannot read meta.json (${error.message})`);
    continue;
  }
  if (!(await readFile(path.join(folder, 'index.html')).then(() => true).catch(() => false))) errors.push(`${slug}: index.html is missing`);
  if (typeof metadata.title !== 'string' || !metadata.title.trim()) errors.push(`${slug}: title must be a non-empty string`);
  if (typeof metadata.description !== 'string' || !metadata.description.trim()) errors.push(`${slug}: description must be a non-empty string`);
  if (!validDate(metadata.createdAt)) errors.push(`${slug}: createdAt must be a real YYYY-MM-DD date`);
  if (!Array.isArray(metadata.tags) || metadata.tags.some((tag) => typeof tag !== 'string' || !tag.trim())) errors.push(`${slug}: tags must be an array of non-empty strings`);
  if (errors.some((message) => message.startsWith(`${slug}:`))) continue;
  diagrams.push({
    slug,
    title: metadata.title.trim(),
    description: metadata.description.trim(),
    createdAt: metadata.createdAt,
    tags: [...new Set(metadata.tags.map((tag) => tag.trim()))],
    url: `/diagrams/${encodeURIComponent(slug)}/index.html`,
  });
}

if (errors.length) {
  console.error('Diagram validation failed:\n- ' + errors.join('\n- '));
  process.exitCode = 1;
} else {
  diagrams.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.title.localeCompare(b.title, 'ja'));
  await rm(outputDir, { recursive: true, force: true });
  await mkdir(outputDir, { recursive: true });
  for (const file of ['index.html', 'styles.css', 'gallery.js']) await cp(path.join(root, file), path.join(outputDir, file));
  if (entries.length) await cp(diagramsDir, path.join(outputDir, 'diagrams'), { recursive: true });
  await writeFile(path.join(outputDir, 'gallery-data.json'), `${JSON.stringify(diagrams, null, 2)}\n`);
  console.log(`Built gallery with ${diagrams.length} diagram${diagrams.length === 1 ? '' : 's'} in dist/.`);
}
