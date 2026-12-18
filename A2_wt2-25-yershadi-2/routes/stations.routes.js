import { Router } from "express";
import * as controller from "../controllers/stations.controller.js";
import validate from "../middlewares/validate.js";
import loadItem from "../middlewares/load-item.js";
import formContext from "../middlewares/form-context.js";
import { stationSchema } from "../models/station.schema.js";

const router = Router();

router.get("/", controller.listPage);
router.get("/new", formContext("create"), controller.newPage); // must be BEFORE /:id
router.post("/", formContext("create"), validate(stationSchema), controller.create);

router.get("/:id", loadItem, controller.showPage);
router.get("/:id/edit", loadItem, formContext("edit"), controller.editPage);
router.post("/:id/edit", loadItem, formContext("edit"), validate(stationSchema), controller.update);
router.post("/:id/delete", loadItem, controller.remove);

export default router;
