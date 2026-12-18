// Business rules. No req/res, no fs here.
import crypto from "node:crypto";
import * as repo from "../models/stations.repository.js";
import { BadRequestError, ConflictError, NotFoundError, ValidationError } from "../lib/errors.js";

export const SORT_FIELDS = ["name", "capacity", "availableBikes", "latitude", "longitude"];
const TEXT_FIELDS = ["name"];
const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 50;

function single(value, name) {
  if (value === undefined) return undefined;
  if (typeof value !== "string") throw new BadRequestError(`${name} must be a single value`);
  return value;
}

function positiveInt(value, name, max) {
  if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > max) {
    throw new BadRequestError(`${name} must be an integer from 1 to ${max}`);
  }
  return Number(value);
}

// R5: any invalid sort / order / filter value -> 400.
export function parseListQuery(query = {}) {
  const q = (single(query.q, "q") ?? "").trim();
  const isActive = single(query.isActive, "isActive") ?? "";
  const sort = single(query.sort, "sort") ?? "name";
  const order = single(query.order, "order") ?? "asc";

  if (isActive !== "" && isActive !== "true" && isActive !== "false") {
    throw new BadRequestError("isActive must be true or false");
  }
  if (!SORT_FIELDS.includes(sort)) {
    throw new BadRequestError(`sort must be one of: ${SORT_FIELDS.join(", ")}`);
  }
  if (order !== "asc" && order !== "desc") {
    throw new BadRequestError("order must be asc or desc");
  }

  const rawPage = single(query.page, "page");
  const rawLimit = single(query.limit, "limit");
  const page = rawPage === undefined ? 1 : positiveInt(rawPage, "page", 1_000_000);
  const limit = rawLimit === undefined ? DEFAULT_LIMIT : positiveInt(rawLimit, "limit", MAX_LIMIT);

  return { q, isActive, sort, order, page, limit };
}

function compare(a, b, field) {
  const x = a[field];
  const y = b[field];
  if (typeof x === "number" && typeof y === "number") return x - y;
  return String(x).localeCompare(String(y), "en", { sensitivity: "base" });
}

export async function list(rawQuery, { paginate = false } = {}) {
  const query = parseListQuery(rawQuery);
  let items = await repo.findAll();

  if (query.q) {
    const needle = query.q.toLowerCase();
    items = items.filter((s) => TEXT_FIELDS.some((f) => String(s[f] ?? "").toLowerCase().includes(needle)));
  }
  if (query.isActive) {
    items = items.filter((s) => String(s.isActive) === query.isActive);
  }

  const dir = query.order === "desc" ? -1 : 1;
  items = [...items].sort((a, b) => dir * compare(a, b, query.sort));

  const total = items.length;
  if (!paginate) return { items, total, query };

  const totalPages = Math.max(1, Math.ceil(total / query.limit));
  const page = Math.min(query.page, totalPages);
  const start = (page - 1) * query.limit;
  return {
    items: items.slice(start, start + query.limit),
    total,
    page,
    limit: query.limit,
    totalPages,
    query,
  };
}

export async function getById(id) {
  const station = await repo.findById(id);
  if (!station) throw new NotFoundError(`Station ${id} not found`);
  return station;
}

// R8: domain rules that are more than field validation.
//  1) availableBikes <= capacity            -> 400
//  2) station name must be unique           -> 409
async function assertRules(data, selfId = null) {
  if (data.availableBikes > data.capacity) {
    throw new ValidationError([
      {
        field: "availableBikes",
        message: `Available bikes (${data.availableBikes}) cannot be greater than capacity (${data.capacity})`,
      },
    ]);
  }

  const all = await repo.findAll();
  const clash = all.find((s) => s.id !== selfId && s.name.toLowerCase() === data.name.toLowerCase());
  if (clash) {
    throw new ConflictError(`A station named "${clash.name}" already exists`, [
      { field: "name", message: `A station named "${clash.name}" already exists` },
    ]);
  }
}

export async function create(data) {
  await assertRules(data);
  const now = new Date().toISOString();
  const record = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };
  return repo.insert(record);
}

export async function update(id, data) {
  const existing = await getById(id);
  await assertRules(data, id);
  const record = { ...existing, ...data, id, createdAt: existing.createdAt, updatedAt: new Date().toISOString() };
  return repo.replace(id, record);
}

export async function remove(id) {
  const removed = await repo.remove(id);
  if (!removed) throw new NotFoundError(`Station ${id} not found`);
}
