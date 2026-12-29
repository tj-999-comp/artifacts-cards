import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { build, collectDiagramData, parseDiagramMetadata } from "../scripts/build.mjs";

const metadata = (title, date, tags = "JavaScript, 基礎") => `
  <meta content="${tags}" name="tags">
  <meta name="date" content="${date}">
  <meta name="description" content="${title}の説明">
  <meta content="${title}" name="title">
`;

test("parseDiagramMetadata reads required metadata in any attribute order", () => {
  assert.deepEqual(parseDiagramMetadata(metadata("イベントループ", "2026-12-10")), {
    title: "イベントループ",
    description: "イベントループの説明",
    date: "2026-12-10",
    tags: ["JavaScript", "基礎"],
  });
});

test("parseDiagramMetadata rejects invalid dates and missing tags", () => {
  assert.throws(
    () => parseDiagramMetadata(metadata("無効", "2026-02-30")),
    /YYYY-MM-DD/,
  );
  assert.throws(
    () => parseDiagramMetadata(metadata("タグなし", "2026-12-10", " , ")),
    /missing metadata|at least one/,
  );
});

test("build discovers nested diagrams and sorts by newest date", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "artifacts-cards-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, "src"));
  await mkdir(path.join(root, "diagrams", "nested"), { recursive: true });
  await writeFile(path.join(root, "src", "index.html"), "<h1>Gallery</h1>");
  await writeFile(
    path.join(root, "diagrams", "older.html"),
    metadata("古い図解", "2026-01-01"),
  );
  await writeFile(
    path.join(root, "diagrams", "nested", "newer.html"),
    metadata("新しい図解", "2026-12-01", "Web, JavaScript"),
  );

  const diagrams = await build(root);
  assert.deepEqual(
    diagrams.map(({ title }) => title),
    ["新しい図解", "古い図解"],
  );
  assert.equal(diagrams[0].path, "diagrams/nested/newer.html");
  assert.deepEqual(await collectDiagramData(path.join(root, "diagrams")), diagrams);
});
