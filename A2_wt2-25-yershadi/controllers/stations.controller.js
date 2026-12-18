// Controller: talks to req/res and to the service. No fs, no business rules.
import * as service from "../services/stations.service.js";
import { SORT_FIELDS } from "../services/stations.service.js";
import { STATUSES } from "../models/station.schema.js";

const FLASH = new Map([
  ["created", "Station created"],
  ["updated", "Station updated"],
  ["deleted", "Station deleted"],
]);

function flashFrom(req) {
  return typeof req.query.msg === "string" ? FLASH.get(req.query.msg) : undefined;
}

// ---------- HTML pages ----------
export async function listPage(req, res) {
  const result = await service.list(req.query, { paginate: true });

  // keep the current filters in the Previous / Next links
  const pageLink = (page) => {
    const params = new URLSearchParams();
    for (const key of ["q", "status", "sort", "order"]) {
      if (result.query[key]) params.set(key, result.query[key]);
    }
    params.set("limit", result.limit);
    params.set("page", page);
    return `/stations?${params}`;
  };

  res.render("stations/list", {
    title: "Stations",
    ...result,
    statuses: STATUSES,
    sortFields: SORT_FIELDS,
    flash: flashFrom(req),
    pageLink,
  });
}

export function newPage(req, res) {
  res.render("stations/form", {
    values: { status: "active" },
  });
}

export function showPage(req, res) {
  res.render("stations/show", { title: req.item.name, station: req.item, flash: flashFrom(req) });
}

export function editPage(req, res) {
  res.render("stations/form", { values: req.item });
}

// ---------- form actions (Post/Redirect/Get) ----------
export async function create(req, res) {
  const station = await service.create(req.valid);
  res.redirect(303, `/stations/${station.id}?msg=created`);
}

export async function update(req, res) {
  const station = await service.update(req.item.id, req.valid);
  res.redirect(303, `/stations/${station.id}?msg=updated`);
}

export async function remove(req, res) {
  await service.remove(req.item.id);
  res.redirect(303, "/stations?msg=deleted");
}

// ---------- JSON (same service, other response format) ----------
export async function listJson(req, res) {
  const { items } = await service.list(req.query);
  res.json(items);
}

export function showJson(req, res) {
  res.json(req.item);
}
