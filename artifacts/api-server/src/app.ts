import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import session from "express-session";
import path from "path";
import fs from "fs";
import router from "./routes";
import { logger } from "./lib/logger";

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET environment variable is required");
}

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// In production the frontend is served from the same origin, so CORS is only
// relevant for cross-origin API calls (e.g. a separate Vercel frontend hitting
// a Render backend).  CORS_ORIGIN can be set to a specific domain in that case.
const corsOrigin = process.env.CORS_ORIGIN;
app.use(cors({
  origin: corsOrigin ?? true,
  credentials: true,
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    },
  }),
);

// API routes
app.use("/api", router);

// ── Production: serve the built React frontend ────────────────────────────────
// When NODE_ENV=production, Express serves the Vite-built static files and
// falls back to index.html for any path that isn't a real file (SPA routing).
//
// The built frontend lives at  <repo-root>/artifacts/hub/dist/public
// `process.cwd()` is the repo root when the server is started with
//   node --enable-source-maps artifacts/api-server/dist/index.mjs
// which is what render.yaml / railway.toml / Procfile all use.
if (process.env.NODE_ENV === "production") {
  const frontendDist = path.resolve(process.cwd(), "artifacts/hub/dist/public");

  if (fs.existsSync(frontendDist)) {
    // Serve hashed JS/CSS/image assets (long cache)
    app.use(
      express.static(frontendDist, {
        maxAge: "1y",
        immutable: true,
      }),
    );

    // SPA catch-all: serve index.html for every unmatched route so the React
    // router can handle it client-side.
    app.use((_req, res) => {
      res.sendFile(path.join(frontendDist, "index.html"));
    });
  } else {
    logger.warn(
      { frontendDist },
      "Frontend dist directory not found — run `pnpm run build` first",
    );
  }
}

export default app;
