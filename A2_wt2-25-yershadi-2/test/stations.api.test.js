import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import request from "supertest";

process.env.NODE_ENV = "test";
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "a2-"));
process.env.DATA_FILE = path.join(tmpDir, "stations.json");
fs.copyFileSync(path.resolve("data", "stations.json"), process.env.DATA_FILE);

const { default: app } = await import("../app.js");

after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

const form = (over = {}) => ({
  name: "Supertest Station",
  latitude: "51.1",
  longitude: "71.4",
  capacity: "10",
  availableBikes: "3",
  isActive: "true",
  ...over,
});

test("GET /api/stations returns a JSON array with >= 8 records", async () => {
  const res = await request(app).get("/api/stations").expect(200);
  assert.ok(Array.isArray(res.body));
  assert.ok(res.body.length >= 8);
});

test("filter by status and search by q", async () => {
  const inactive = await request(app).get("/api/stations?isActive=false").expect(200);
  assert.ok(inactive.body.length >= 1 && inactive.body.every((s) => s.isActive === false));
  const active = await request(app).get("/api/stations?isActive=true").expect(200);
  assert.ok(active.body.every((s) => s.isActive === true));
  const found = await request(app).get("/api/stations?q=BAITEREK").expect(200);
  assert.equal(found.body.length, 1);
});

test("sort works and invalid sort / order / status return 400", async () => {
  const res = await request(app).get("/api/stations?sort=capacity&order=desc").expect(200);
  const caps = res.body.map((s) => s.capacity);
  assert.deepEqual(caps, [...caps].sort((a, b) => b - a));
  await request(app).get("/api/stations?sort=password").expect(400);
  await request(app).get("/api/stations?order=up").expect(400);
  await request(app).get("/api/stations?isActive=maybe").expect(400);
});

test("unknown id gives 404 JSON, unknown API path too", async () => {
  const res = await request(app).get("/api/stations/does-not-exist").expect(404);
  assert.equal(res.body.error, "NotFound");
  const res2 = await request(app).get("/api/nothing").expect(404);
  assert.equal(res2.body.error, "NotFound");
});

test("unknown page returns an HTML 404", async () => {
  const res = await request(app).get("/nope").expect(404);
  assert.match(res.headers["content-type"], /html/);
});

test("POST /stations with an invalid field re-renders the form with 400", async () => {
  const res = await request(app).post("/stations").type("form").send(form({ name: "x" })).expect(400);
  assert.match(res.text, /Name must be at least 2 characters/);
  assert.match(res.text, /value="10"/); // entered values are kept
});

test("create -> 303 redirect -> details page; business rules 400 / 409", async () => {
  const created = await request(app).post("/stations").type("form").send(form()).expect(303);
  assert.match(created.headers.location, /^\/stations\/[0-9a-f-]{36}\?msg=created$/);

  await request(app).get(created.headers.location).expect(200);

  const dup = await request(app).post("/stations").type("form").send(form({ name: "supertest station" })).expect(409);
  assert.match(dup.text, /already exists/);

  const tooMany = await request(app)
    .post("/stations")
    .type("form")
    .send(form({ name: "Another one", capacity: "5", availableBikes: "9" }))
    .expect(400);
  assert.match(tooMany.text, /cannot be greater than capacity/);
});

test("update and delete work", async () => {
  const list = await request(app).get("/api/stations?q=Supertest").expect(200);
  const id = list.body[0].id;

  await request(app).post(`/stations/${id}/edit`).type("form").send(form({ availableBikes: "5" })).expect(303);
  const after = await request(app).get(`/api/stations/${id}`).expect(200);
  assert.equal(after.body.availableBikes, 5);

  await request(app).post(`/stations/${id}/delete`).expect(303);
  await request(app).get(`/api/stations/${id}`).expect(404);
});

test("user input is escaped (XSS)", async () => {
  const payload = "<script>alert(1)</script>";
  const created = await request(app).post("/stations").type("form").send(form({ name: payload })).expect(303);
  const page = await request(app).get(created.headers.location).expect(200);
  assert.ok(!page.text.includes(payload));
  assert.ok(page.text.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
});

test("/api/calculate returns the A1 result and 400 on invalid input", async () => {
  const ok = await request(app).get("/api/calculate?minutes=50&distance=5&plan=subscription").expect(200);
  assert.equal(ok.body.selectedPlanFare, 75);
  await request(app).post("/api/calculate").send({ minutes: -1, distance: 1, plan: "x" }).expect(400);
});
