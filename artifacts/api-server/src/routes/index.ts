import { Router, type IRouter } from "express";
import express from "express";
import path from "path";
import fs from "fs";
import healthRouter from "./health";
import categoriesRouter from "./categories";
import appsRouter from "./apps";
import adminRouter from "./admin";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(categoriesRouter);
router.use(appsRouter);
router.use(adminRouter);
router.use(settingsRouter);

// Serve uploaded files
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
router.use("/uploads", express.static(uploadDir));

export default router;
