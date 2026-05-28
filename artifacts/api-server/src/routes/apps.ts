import { Router, type IRouter } from "express";
import { eq, desc, asc, ilike, and, sql } from "drizzle-orm";
import { db, appsTable, categoriesTable } from "@workspace/db";
import {
  CreateAppBody,
  UpdateAppBody,
  GetAppParams,
  UpdateAppParams,
  DeleteAppParams,
  TrackAppClickParams,
  ListAppsQueryParams,
  ListRecentAppsQueryParams,
  ListPopularAppsQueryParams,
} from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

function formatApp(app: typeof appsTable.$inferSelect, categoryName?: string | null) {
  return {
    ...app,
    categoryName: categoryName ?? null,
    createdAt: app.createdAt.toISOString(),
  };
}

async function getAppsWithCategory(where?: Parameters<typeof db.select>[0]) {
  const rows = await db
    .select({
      app: appsTable,
      categoryName: categoriesTable.name,
    })
    .from(appsTable)
    .leftJoin(categoriesTable, eq(appsTable.categoryId, categoriesTable.id));
  return rows.map(r => formatApp(r.app, r.categoryName));
}

router.get("/apps", async (req, res): Promise<void> => {
  const params = ListAppsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { categoryId, search, featured, limit } = params.data;

  const conditions = [];
  if (categoryId != null) conditions.push(eq(appsTable.categoryId, categoryId));
  if (featured != null) conditions.push(eq(appsTable.featured, featured));
  if (search) conditions.push(ilike(appsTable.title, `%${search}%`));

  const query = db
    .select({
      app: appsTable,
      categoryName: categoriesTable.name,
    })
    .from(appsTable)
    .leftJoin(categoriesTable, eq(appsTable.categoryId, categoriesTable.id))
    .orderBy(desc(appsTable.createdAt));

  const rows = conditions.length > 0
    ? await query.where(and(...conditions)).limit(limit ?? 100)
    : await query.limit(limit ?? 100);

  res.json(rows.map(r => formatApp(r.app, r.categoryName)));
});

router.post("/apps", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateAppBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [app] = await db.insert(appsTable).values(parsed.data).returning();
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, app.categoryId));
  res.status(201).json(formatApp(app, cat?.name));
});

router.get("/apps/featured", async (req, res): Promise<void> => {
  const rows = await db
    .select({ app: appsTable, categoryName: categoriesTable.name })
    .from(appsTable)
    .leftJoin(categoriesTable, eq(appsTable.categoryId, categoriesTable.id))
    .where(eq(appsTable.featured, true))
    .orderBy(desc(appsTable.createdAt))
    .limit(10);

  res.json(rows.map(r => formatApp(r.app, r.categoryName)));
});

router.get("/apps/recent", async (req, res): Promise<void> => {
  const params = ListRecentAppsQueryParams.safeParse(req.query);
  const limit = params.success ? (params.data.limit ?? 10) : 10;

  const rows = await db
    .select({ app: appsTable, categoryName: categoriesTable.name })
    .from(appsTable)
    .leftJoin(categoriesTable, eq(appsTable.categoryId, categoriesTable.id))
    .orderBy(desc(appsTable.createdAt))
    .limit(limit);

  res.json(rows.map(r => formatApp(r.app, r.categoryName)));
});

router.get("/apps/popular", async (req, res): Promise<void> => {
  const params = ListPopularAppsQueryParams.safeParse(req.query);
  const limit = params.success ? (params.data.limit ?? 10) : 10;

  const rows = await db
    .select({ app: appsTable, categoryName: categoriesTable.name })
    .from(appsTable)
    .leftJoin(categoriesTable, eq(appsTable.categoryId, categoriesTable.id))
    .orderBy(desc(appsTable.clickCount))
    .limit(limit);

  res.json(rows.map(r => formatApp(r.app, r.categoryName)));
});

router.get("/apps/:id", async (req, res): Promise<void> => {
  const params = GetAppParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select({ app: appsTable, categoryName: categoriesTable.name })
    .from(appsTable)
    .leftJoin(categoriesTable, eq(appsTable.categoryId, categoriesTable.id))
    .where(eq(appsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "App not found" });
    return;
  }

  res.json(formatApp(row.app, row.categoryName));
});

router.patch("/apps/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateAppParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateAppBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [app] = await db
    .update(appsTable)
    .set(parsed.data)
    .where(eq(appsTable.id, params.data.id))
    .returning();

  if (!app) {
    res.status(404).json({ error: "App not found" });
    return;
  }

  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, app.categoryId));
  res.json(formatApp(app, cat?.name));
});

router.delete("/apps", requireAdmin, async (req, res): Promise<void> => {
  await db.delete(appsTable);
  res.sendStatus(204);
});

router.delete("/apps/:id", requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteAppParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [app] = await db
    .delete(appsTable)
    .where(eq(appsTable.id, params.data.id))
    .returning();

  if (!app) {
    res.status(404).json({ error: "App not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/apps/:id/click", async (req, res): Promise<void> => {
  const params = TrackAppClickParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [app] = await db
    .update(appsTable)
    .set({ clickCount: sql`${appsTable.clickCount} + 1` })
    .where(eq(appsTable.id, params.data.id))
    .returning();

  if (!app) {
    res.status(404).json({ error: "App not found" });
    return;
  }

  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, app.categoryId));
  res.json(formatApp(app, cat?.name));
});

export default router;
