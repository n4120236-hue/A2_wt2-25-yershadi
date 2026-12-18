import test from "node:test";
import assert from "node:assert/strict";
import { validateData } from "../middlewares/validate.js";
import { stationSchema } from "../models/station.schema.js";

const good = {
  name: "Test station",
  latitude: "51.1283",
  longitude: "71.4305",
  capacity: "10",
  availableBikes: "4",
  isActive: "true",
};

test("valid data passes and values are converted", () => {
  const { value, errors } = validateData(good, stationSchema);
  assert.equal(errors.length, 0);
  assert.equal(value.capacity, 10);
  assert.equal(value.latitude, 51.1283);
  assert.equal(value.isActive, true);
  assert.equal(validateData({ ...good, isActive: "false" }, stationSchema).value.isActive, false);
});

test("collects ALL errors at once", () => {
  const { errors } = validateData({ name: "a", latitude: "91", longitude: "abc", capacity: "61" }, stationSchema);
  const fields = errors.map((e) => e.field);
  for (const f of ["name", "latitude", "longitude", "capacity", "availableBikes", "isActive"]) {
    assert.ok(fields.includes(f), `expected an error for ${f}`);
  }
});

test("min, max and integer rules", () => {
  assert.equal(validateData({ ...good, capacity: "2.5" }, stationSchema).errors.length, 1);
  assert.equal(validateData({ ...good, capacity: "0" }, stationSchema).errors.length, 1);
  assert.equal(validateData({ ...good, capacity: "61" }, stationSchema).errors.length, 1);
  assert.equal(validateData({ ...good, latitude: "-90.5" }, stationSchema).errors.length, 1);
  assert.equal(validateData({ ...good, longitude: "180.1" }, stationSchema).errors.length, 1);
  assert.equal(validateData({ ...good, longitude: "-180", latitude: "90" }, stationSchema).errors.length, 0);
});

test("required, enum, date and boolean types", () => {
  assert.equal(validateData({ ...good, name: "   " }, stationSchema).errors.length, 1);
  assert.equal(validateData({ ...good, isActive: "maybe" }, stationSchema).errors.length, 1);
  const schema = {
    kind: { type: "enum", values: ["a", "b"], required: true },
    day: { type: "date", required: true },
  };
  assert.equal(validateData({ kind: "a", day: "2024-02-29" }, schema).errors.length, 0);
  assert.equal(validateData({ kind: "c", day: "2023-02-29" }, schema).errors.length, 2);
});
