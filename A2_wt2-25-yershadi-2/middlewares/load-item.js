import * as service from "../services/stations.service.js";

// Used on every /:id route instead of repeating the lookup.
// Not found -> the service throws NotFoundError -> Express 5 passes it to the error handler.
export default async function loadItem(req, res, next) {
  req.item = await service.getById(req.params.id);
  res.locals.item = req.item;
  next();
}
