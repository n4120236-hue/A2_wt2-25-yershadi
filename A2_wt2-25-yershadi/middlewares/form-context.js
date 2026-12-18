import { stationSchema, STATUSES } from "../models/station.schema.js";

// Tells the view and the central error handler which form is being used,
// so a 400 / 409 can re-render the same form with messages and entered values.
export default function formContext(mode) {
  return (req, res, next) => {
    req.formContext = { view: "stations/form" };
    Object.assign(res.locals, {
      mode,
      title: mode === "create" ? "New station" : "Edit station",
      formAction: mode === "create" ? "/stations" : `/stations/${req.item.id}/edit`,
      schema: stationSchema,
      statuses: STATUSES,
      errors: [],
    });
    next();
  };
}
