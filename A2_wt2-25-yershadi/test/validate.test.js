import test from "node:test";
import assert from "node:assert/strict";
import { validateData } from "../middlewares/validate.js";
import { stationSchema } from "../models/station.schema.js";

const good = {
  name: "Test station",
  district: "Esil",
  address: "Some street 1",
  capacity: "10",
  availableBikes: "4",
  status: "active",
  openedAt: "2024-01-31",
  notes: "",
};

test("valid data passes and numbers are converted", () => {
  const { value, errors } = validateData(good, stationSchema);
  assert.equal(errors.length, 0);
  assert.equal(value.capacity, 10);
  assert.equal(value.availableBikes, 4);
});

test("collects ALL errors at once", () => {
  const { errors } = validateData({ name: "a", capacity: "-1", status: "broken", openedAt: "2024-02-31" }, stationSchema);
  const fields = errors.map((e) => e.field);
  for (const f of ["name", "district", "address", "capacity", "availableBikes", "status", "openedAt"]) {
    assert.ok(fields.includes(f), `expected an error for ${f}`);
  }
});

test("integer, min and max rules", () => {
  assert.equal(validateData({ ...good, capacity: "2.5" }, stationSchema).errors.length, 1);
  assert.equal(validateData({ ...good, capacity: "0" }, stationSchema).errors.length, 1);
  assert.equal(validateData({ ...good, capacity: "101" }, stationSchema).errors.length, 1);
});

test("optional empty field is allowed, required empty field is not", () => {
  assert.equal(validateData({ ...good, notes: undefined }, stationSchema).errors.length, 0);
  assert.equal(validateData({ ...good, name: "   " }, stationSchema).errors.length, 1);
});
