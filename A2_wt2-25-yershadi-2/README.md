# Web Technologies 2 — Assignment 2 (Variant 25: City Bike Sharing)

Student: Nurassyl Yershadi (Group SE-2524)

## Overview
Express 5 + EJS application organized with the MVC pattern (routes → controllers → services → repository).
Main resource: **stations** (docking stations of a city bike sharing system) with full CRUD, search, filter,
sort and pagination on server-rendered pages, plus read-only JSON endpoints.
The A1 ride calculator (fares for 3 plans + CO₂ saved) is kept as one more feature.
Data is stored in `data/stations.json` (10 seed records). In A3 only `models/stations.repository.js` is replaced by PostgreSQL.

Runtime dependencies: `express` (5.x), `ejs`. Dev dependency: `supertest` (bonus tests only).

## Run & Test
```bash
npm install
npm run dev     # node --watch server.js
npm start       # node server.js  (PORT env or 3000)
npm test        # A1 calculator tests + validator tests + Supertest API tests
```

## Project structure
```
app.js, server.js
routes/        pages.routes.js, stations.routes.js, calculator.routes.js, api.routes.js
controllers/   stations.controller.js, calculator.controller.js
services/      stations.service.js            business rules, no req/res
models/        stations.repository.js         reads/writes data/stations.json
               station.schema.js              one schema for create + update + form attributes
middlewares/   logger.js, validate.js, load-item.js, not-found.js, error-handler.js, form-context.js
views/         partials (header, footer), home, about, calculator, error, stations/{list,show,form}
public/        css/, js/, images/
lib/           calculator.js (from A1, unchanged), errors.js, http.js, student.js
data/          stations.json
test/          calculator.test.js (A1), validate.test.js, stations.api.test.js, pages.test.js
```

## Station fields (Variant 25 card)
| Field | Type | Rules |
|---|---|---|
| id | UUID | generated |
| name | string | required, 2–100, **unique** |
| latitude | number | required, −90 … 90 |
| longitude | number | required, −180 … 180 |
| capacity | integer | required, 1–60 |
| availableBikes | integer | required, 0 … capacity |
| isActive | boolean | required (select Yes / No in the form) |
| createdAt, updatedAt | ISO datetime | generated |

## Pages
| Method | Path | Purpose | Success | Errors |
|---|---|---|---|---|
| GET | / | Home | 200 | — |
| GET | /about | Name, student ID, variant, domain | 200 | — |
| GET | /stations | List with search, filter, sort, pagination | 200 | 400 invalid query |
| GET | /stations/new | Empty form | 200 | — |
| POST | /stations | Create | 303 → /stations/:id?msg=created | 400 form shown again; 409 duplicate name |
| GET | /stations/:id | Details | 200 | 404 page |
| GET | /stations/:id/edit | Filled form | 200 | 404 |
| POST | /stations/:id/edit | Update | 303 → /stations/:id?msg=updated | 400, 404, 409 |
| POST | /stations/:id/delete | Delete (browser `confirm()`) | 303 → /stations?msg=deleted | 404 |
| GET | /calculator | A1 calculator form | 200 | — |
| POST | /calculator | Calculate | 200 | 400 |

List query: `?q=` case-insensitive search in the station name, `?isActive=true|false`,
`?sort=name|capacity|availableBikes|latitude|longitude`, `?order=asc|desc`, `?page=`, `?limit=` (1–50, default 5).
Any other value for isActive / sort / order / page / limit returns 400.

## JSON endpoints
| Method | Path | Success | Errors |
|---|---|---|---|
| GET | /api/stations | 200, JSON array (same q, isActive, sort, order) | 400 JSON |
| GET | /api/stations/:id | 200, JSON object | 404 `{ "error": "NotFound", "message": "…" }` |
| GET / POST | /api/calculate | 200, A1 calculator result | 400 JSON |

## Business rules (service layer)
1. **Unique name** — a station name must be unique (case-insensitive). Duplicate → **409 Conflict**, the message is shown on the form next to the name field.
2. **Relation between fields** — `availableBikes` must be in `0 … capacity`. If `availableBikes > capacity` → **400**, shown next to the "Available bikes" field. A small client script also limits the input, but the server rule is the real check.

## Middleware order (app.js)
parsers (`express.urlencoded`, `express.json`) and static → own logger → routes → not found → error handler.
The error handler has four parameters and is registered last, so it catches errors from everything above it.

## Security
All user data is printed with `<%= %>` (escaped). `<%- %>` is used only to include partials.
Test: a station named `<script>alert(1)</script>` is shown as plain text, no alert appears.

## Screenshots
| Screen | File |
|---|---|
| List with filters | ![list](docs/screenshots/list-filters.png) |
| Form with errors | ![form errors](docs/screenshots/form-errors.png) |
| Details | ![details](docs/screenshots/details.png) |
| 404 page | ![404](docs/screenshots/404.png) |
| `<script>` test | ![xss](docs/screenshots/script-test.png) |
