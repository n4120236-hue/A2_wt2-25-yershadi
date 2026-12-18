import { calculateBikeRide } from "../lib/calculator.js";
import { ValidationError } from "../lib/errors.js";

export function showPage(req, res) {
  res.render("calculator", { title: "Calculator", values: {}, result: null, errors: [] });
}

export function calculatePage(req, res) {
  const values = req.body ?? {};
  let result = null;
  let errors = [];
  try {
    result = calculateBikeRide(values);
  } catch (err) {
    if (err.code !== "VALIDATION_ERROR") throw err;
    errors = err.details;
    res.status(400);
  }
  res.render("calculator", { title: "Calculator", values, result, errors });
}

// GET /api/calculate?minutes=..&distance=..&plan=..  or  POST with JSON / form body
export function calculateJson(req, res) {
  const input = req.method === "GET" ? req.query : req.body ?? {};
  try {
    res.json(calculateBikeRide(input));
  } catch (err) {
    if (err.code !== "VALIDATION_ERROR") throw err;
    throw new ValidationError(err.details.map((message) => ({ message })));
  }
}
