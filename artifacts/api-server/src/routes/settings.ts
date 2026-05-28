import { Router, type IRouter } from "express";
import fs from "fs";
import path from "path";
import { requireAdmin } from "../middlewares/auth";

const DATA_DIR = path.join(process.cwd(), "data");
const SETTINGS_PATH = path.join(DATA_DIR, "settings.json");

interface Settings {
  announcement: string | null;
}

function loadSettings(): Settings {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    return JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf-8"));
  } catch {
    return { announcement: null };
  }
}

function saveSettings(s: Settings): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(s, null, 2));
}

const router: IRouter = Router();

router.get("/settings", (_req, res): void => {
  res.json(loadSettings());
});

router.put("/settings", requireAdmin, (req, res): void => {
  const current = loadSettings();
  const { announcement } = req.body as { announcement?: string | null };
  const updated: Settings = {
    ...current,
    announcement: announcement === undefined ? current.announcement : (announcement || null),
  };
  saveSettings(updated);
  res.json(updated);
});

export default router;
