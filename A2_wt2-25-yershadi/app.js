import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import logger from "./middlewares/logger.js";
import notFound from "./middlewares/not-found.js";
import errorHandler from "./middlewares/error-handler.js";
import pagesRoutes from "./routes/pages.routes.js";
import stationsRoutes from "./routes/stations.routes.js";
import calculatorRoutes from "./routes/calculator.routes.js";
import apiRoutes from "./routes/api.routes.js";
import { STUDENT } from "./lib/student.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.locals.student = STUDENT;

// 1. parsers and static
app.use(express.urlencoded({ extended: false, limit: "10kb" }));
app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

// 2. logger
app.use(logger);

// 3. routes
app.use("/", pagesRoutes);
app.use("/stations", stationsRoutes);
app.use("/calculator", calculatorRoutes);
app.use("/api", apiRoutes);

// 4. not found
app.use(notFound);

// 5. error handler (always last)
app.use(errorHandler);

export default app;
