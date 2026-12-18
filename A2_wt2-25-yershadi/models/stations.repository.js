// Data layer: the ONLY place that knows about the JSON file.
// In A3 only this file is replaced with PostgreSQL queries.
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_FILE = path.resolve(__dirname, "..", "data", "stations.json");

// Read lazily so tests can point DATA_FILE to a temp copy.
const filePath = () => process.env.DATA_FILE || DEFAULT_FILE;

// Serialize writes so two requests cannot overwrite each other.
let queue = Promise.resolve();
function locked(task) {
  const run = queue.then(task, task);
  queue = run.catch(() => {});
  return run;
}

async function readAll() {
  try {
    const raw = await fs.readFile(filePath(), "utf8");
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

async function writeAll(items) {
  const target = filePath();
  const tmp = `${target}.tmp`;
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(tmp, JSON.stringify(items, null, 2) + "\n", "utf8");
  await fs.rename(tmp, target);
}

export function findAll() {
  return readAll();
}

export async function findById(id) {
  const items = await readAll();
  return items.find((s) => s.id === id) ?? null;
}

export function insert(record) {
  return locked(async () => {
    const items = await readAll();
    items.push(record);
    await writeAll(items);
    return record;
  });
}

export function replace(id, record) {
  return locked(async () => {
    const items = await readAll();
    const idx = items.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    items[idx] = record;
    await writeAll(items);
    return record;
  });
}

export function remove(id) {
  return locked(async () => {
    const items = await readAll();
    const next = items.filter((s) => s.id !== id);
    if (next.length === items.length) return false;
    await writeAll(next);
    return true;
  });
}
