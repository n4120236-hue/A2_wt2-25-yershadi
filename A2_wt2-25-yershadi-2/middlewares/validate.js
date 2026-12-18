import { ValidationError } from "../lib/errors.js";

const isEmpty = (v) => v === undefined || v === null || (typeof v === "string" && v.trim() === "");
// Supported schema types: string, number, integer, boolean, date, enum  (+ required, min, max)
const isIsoDate = (s) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

// Pure function: returns { value, errors } and never throws (easy to unit-test).
export function validateData(data, schema) {
  const errors = [];
  const value = {};

  for (const [field, rule] of Object.entries(schema)) {
    const label = rule.label ?? field;
    const raw = data[field];

    if (isEmpty(raw)) {
      if (rule.required) errors.push({ field, message: `${label} is required` });
      else if (rule.type === "string") value[field] = "";
      continue;
    }

    switch (rule.type) {
      case "string": {
        if (typeof raw !== "string") {
          errors.push({ field, message: `${label} must be text` });
          break;
        }
        const text = raw.trim();
        if (rule.min !== undefined && text.length < rule.min) {
          errors.push({ field, message: `${label} must be at least ${rule.min} characters` });
        } else if (rule.max !== undefined && text.length > rule.max) {
          errors.push({ field, message: `${label} must be at most ${rule.max} characters` });
        } else value[field] = text;
        break;
      }
      case "number":
      case "integer": {
        const num = typeof raw === "number" ? raw : Number(String(raw).trim());
        if (!Number.isFinite(num)) {
          errors.push({ field, message: `${label} must be a number` });
        } else if (rule.type === "integer" && !Number.isInteger(num)) {
          errors.push({ field, message: `${label} must be an integer` });
        } else if (rule.min !== undefined && num < rule.min) {
          errors.push({ field, message: `${label} must be at least ${rule.min}` });
        } else if (rule.max !== undefined && num > rule.max) {
          errors.push({ field, message: `${label} must be at most ${rule.max}` });
        } else value[field] = num;
        break;
      }
      case "date": {
        const s = typeof raw === "string" ? raw.trim() : "";
        if (!isIsoDate(s)) {
          errors.push({ field, message: `${label} must be a valid date (YYYY-MM-DD)` });
        } else if (rule.min !== undefined && s < rule.min) {
          errors.push({ field, message: `${label} must not be earlier than ${rule.min}` });
        } else if (rule.max !== undefined && s > rule.max) {
          errors.push({ field, message: `${label} must not be later than ${rule.max}` });
        } else value[field] = s;
        break;
      }
      case "boolean": {
        if (raw === true || raw === "true") value[field] = true;
        else if (raw === false || raw === "false") value[field] = false;
        else errors.push({ field, message: `${label} must be true or false` });
        break;
      }
      case "enum": {
        if (!rule.values.includes(raw)) {
          errors.push({ field, message: `${label} must be one of: ${rule.values.join(", ")}` });
        } else value[field] = raw;
        break;
      }
      default:
        throw new Error(`Unknown schema type: ${rule.type}`);
    }
  }

  return { value, errors };
}

// Middleware factory. Collects ALL errors, then next(err) with a 400.
// Clean values go to req.valid; req.body stays raw so the form can be shown again.
export default function validate(schema) {
  return (req, res, next) => {
    const { value, errors } = validateData(req.body ?? {}, schema);
    if (errors.length > 0) return next(new ValidationError(errors));
    req.valid = value;
    next();
  };
}
