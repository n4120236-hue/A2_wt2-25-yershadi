import test, { after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import request from "supertest";

process.env.NODE_ENV = "test";
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "a2p-"));
process.env.DATA_FILE = path.join(tmpDir, "stations.json");
fs.copyFileSync(path.resolve("data", "stations.json"), process.env.DATA_FILE);
const { default: app } = await import("../app.js");
after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

test("home, about, calculator and new-form pages return 200", async () => {
  for (const url of ["/", "/about", "/calculator", "/stations/new", "/stations"]) {
    await request(app).get(url).expect(200);
  }
});

test("list page keeps selected filter values and pagination keeps filters", async () => {
  const res = await request(app).get("/stations?q=a&isActive=true&sort=capacity&order=desc&limit=5").expect(200);
  assert.match(res.text, /value="a"/);
  assert.match(res.text, /<option value="true" selected>/);
  assert.match(res.text, /<option value="capacity" selected>/);
  assert.match(res.text, /<option value="desc" selected>/);
  assert.match(res.text, /href="\/stations\?q=a&amp;isActive=true&amp;sort=capacity&amp;order=desc&amp;limit=5&amp;page=2"/);
});

test("invalid sort / order on the list page returns 400 HTML", async () => {
  const res = await request(app).get("/stations?sort=latitude;drop").expect(400);
  assert.match(res.headers["content-type"], /html/);
  await request(app).get("/stations?order=sideways").expect(400);
});

test("footer contains the student name and an unknown station id is a 404 page", async () => {
  const home = await request(app).get("/").expect(200);
  assert.match(home.text, /Nurassyl Yershadi/);
  await request(app).get("/stations/00000000-0000-0000-0000-000000000000").expect(404);
  await request(app).get("/stations/00000000-0000-0000-0000-000000000000/edit").expect(404);
});

test("calculator page: valid -> 200 with result, invalid -> 400", async () => {
  const ok = await request(app).post("/calculator").type("form").send({ minutes: "50", distance: "5", plan: "subscription" }).expect(200);
  assert.match(ok.text, /600 g/);
  await request(app).post("/calculator").type("form").send({ minutes: "0", distance: "5", plan: "x" }).expect(400);
});

test("malformed JSON body gives a 400 JSON error, not a crash", async () => {
  const res = await request(app).post("/api/calculate").set("Content-Type", "application/json").send("{bad").expect(400);
  assert.equal(res.body.error, "BadRequest");
});
