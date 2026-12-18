import { isApiRequest } from "../lib/http.js";

const NAMES = { 400: "BadRequest", 404: "NotFound", 409: "Conflict", 413: "PayloadTooLarge", 500: "InternalServerError" };

// Four parameters (err, req, res, next) - that is how Express recognizes an error handler.
export default function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600 ? err.status : 500;
  let message = err.message;
  let details = Array.isArray(err.details) ? err.details : [];

  if (status === 500) {
    console.error(err.stack); // log the stack, but never show it to the user
    message = "Internal Server Error";
    details = [];
  }

  if (isApiRequest(req)) {
    const body = { error: err.errorName ?? NAMES[status] ?? "Error", message };
    if (details.length) body.details = details;
    return res.status(status).json(body);
  }

  // A rejected form: show the same form again with messages and entered values.
  if (req.formContext && (status === 400 || status === 409)) {
    const errors = details.length ? details : [{ field: null, message }];
    return res.status(status).render(req.formContext.view, { values: req.body ?? {}, errors });
  }

  res.status(status).render("error", { title: `Error ${status}`, status, message });
}
