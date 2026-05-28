import { Router, type IRouter } from "express";
import { db, appsTable, categoriesTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import multer from "multer";
import path from "path";
import fs from "fs";
import { AdminLoginBody } from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

// Configure multer for icon uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowed = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

router.post("/admin/login", async (req, res): Promise<void> => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    res.status(500).json({ error: "Admin password not configured" });
    return;
  }

  const isValid = parsed.data.password === adminPassword ||
    await bcrypt.compare(parsed.data.password, adminPassword).catch(() => false);

  if (!isValid) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }

  (req.session as unknown as Record<string, unknown>).isAdmin = true;
  res.json({ authenticated: true });
});

router.post("/admin/logout", async (req, res): Promise<void> => {
  req.session.destroy(() => {});
  res.sendStatus(204);
});

router.get("/admin/me", async (req, res): Promise<void> => {
  const isAdmin = (req.session as unknown as Record<string, unknown>).isAdmin === true;
  if (!isAdmin) {
    res.status(401).json({ authenticated: false });
    return;
  }
  res.json({ authenticated: true });
});

router.get("/admin/stats", requireAdmin, async (req, res): Promise<void> => {
  const [appCount] = await db.select({ count: sql<number>`count(*)::int` }).from(appsTable);
  const [catCount] = await db.select({ count: sql<number>`count(*)::int` }).from(categoriesTable);
  const [clickSum] = await db.select({ total: sql<number>`coalesce(sum(click_count), 0)::int` }).from(appsTable);
  const [recentCount] = await db.select({ count: sql<number>`count(*)::int` }).from(appsTable)
    .where(sql`created_at >= now() - interval '7 days'`);

  res.json({
    totalApps: appCount?.count ?? 0,
    totalCategories: catCount?.count ?? 0,
    totalClicks: clickSum?.total ?? 0,
    recentAppsCount: recentCount?.count ?? 0,
  });
});

router.post("/admin/upload", requireAdmin, upload.single("file"), async (req, res): Promise<void> => {
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }

  const url = `/api/uploads/${req.file.filename}`;
  res.json({ url });
});

export default router;
