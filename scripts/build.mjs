import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const defaultRoot = path.resolve(scriptDirectory, "..");

function attributesFrom(tag) {
  const attributes = {};
  for (const match of tag.matchAll(/\s([^\s=/>]+)\s*=\s*(["'])(.*?)\2/gs)) {
    attributes[match[1].toLowerCase()] = match[3];
  }
  return attributes;
}

export function parseDiagramMetadata(html, source = "diagram") {
  const metadata = {};
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attributes = attributesFrom(match[0]);
    if (attributes.name) {
      metadata[attributes.name.toLowerCase()] = attributes.content?.trim() ?? "";
    }
  }

  const missing = ["title", "description", "date", "tags"].filter(
    (key) => !metadata[key],
  );
  if (missing.length) {
    throw new Error(`${source}: missing metadata: ${missing.join(", ")}`);
  }

  const date = metadata.date;
  const parsedDate = new Date(`${date}T00:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    throw new Error(`${source}: date must use the YYYY-MM-DD format`);
  }

  const tags = [...new Set(metadata.tags.split(",").map((tag) => tag.trim()).filter(Boolean))];
  if (!tags.length) {
    throw new Error(`${source}: tags must contain at least one tag`);
  }

  return {
    title: metadata.title,
    description: metadata.description,
    date,
    tags,
  };
}

async function htmlFilesIn(directory, prefix = "") {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const relativePath = path.posix.join(prefix, entry.name);
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await htmlFilesIn(absolutePath, relativePath)));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".html")) {
      files.push({ absolutePath, relativePath });
    }
  }

  return files;
}

export async function collectDiagramData(diagramsDirectory) {
  const files = await htmlFilesIn(diagramsDirectory);
  const diagrams = await Promise.all(
    files.map(async ({ absolutePath, relativePath }) => {
      const file = await readFile(absolutePath, "utf8");
      return {
        ...parseDiagramMetadata(file, relativePath),
        path: `diagrams/${relativePath.split(path.sep).map(encodeURIComponent).join("/")}`,
      };
    }),
  );

  return diagrams.sort(
    (a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "ja"),
  );
}

export async function build(rootDirectory = defaultRoot) {
  const sourceDirectory = path.join(rootDirectory, "src");
  const diagramsDirectory = path.join(rootDirectory, "diagrams");
  const outputDirectory = path.join(rootDirectory, "dist");

  if (!(await stat(diagramsDirectory)).isDirectory()) {
    throw new Error("The diagrams directory does not exist");
  }

  const diagrams = await collectDiagramData(diagramsDirectory);
  await rm(outputDirectory, { recursive: true, force: true });
  await mkdir(outputDirectory, { recursive: true });
  await cp(sourceDirectory, outputDirectory, { recursive: true });
  await cp(diagramsDirectory, path.join(outputDirectory, "diagrams"), {
    recursive: true,
  });
  await writeFile(
    path.join(outputDirectory, "diagrams.json"),
    `${JSON.stringify(diagrams, null, 2)}\n`,
  );
  return diagrams;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const diagrams = await build();
  console.log(`Built ${diagrams.length} diagram(s) in dist/`);
}
