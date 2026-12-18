import { Router } from "express";
import * as controller from "../controllers/calculator.controller.js";

const router = Router();

router.get("/", controller.showPage);
router.post("/", controller.calculatePage);

export default router;
