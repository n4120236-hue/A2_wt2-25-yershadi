import { Router } from "express";
import * as stations from "../controllers/stations.controller.js";
import * as calculator from "../controllers/calculator.controller.js";
import loadItem from "../middlewares/load-item.js";

const router = Router();

router.get("/stations", stations.listJson);
router.get("/stations/:id", loadItem, stations.showJson);
router.get("/calculate", calculator.calculateJson);
router.post("/calculate", calculator.calculateJson);

export default router;
