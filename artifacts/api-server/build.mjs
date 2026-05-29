import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build as esbuild } from "esbuild";
import esbuildPluginPino from "esbuild-plugin-pino";
import { rm } from "node:fs/promises";

// Plugins (e.g. 'esbuild-plugin-pino') may use `require` to resolve dependencies
globalThis.require = createRequire(import.meta.url);

const artifactDir = path.dirname(fileURLToPath(import.meta.url));

// Packages that cannot be bundled (native modules, dynamic path traversal, etc.)
const externalPackages = [
  "*.node",
  "sharp",
  "better-sqlite3",
  "sqlite3",
  "canvas",
  "bcrypt",
  "argon2",
  "fsevents",
  "re2",
  "farmhash",
  "xxhash-addon",
  "bufferutil",
  "utf-8-validate",
  "ssh2",
  "cpu-features",
  "dtrace-provider",
  "isolated-vm",
  "lightningcss",
  "pg-native",
  "oracledb",
  "mongodb-client-encryption",
  "nodemailer",
  "handlebars",
  "knex",
  "typeorm",
  "protobufjs",
  "onnxruntime-node",
  "@tensorflow/*",
  "@prisma/client",
  "@mikro-orm/*",
  "@grpc/*",
  "@swc/*",
  "@aws-sdk/*",
  "@azure/*",
  "@opentelemetry/*",
  "@google-cloud/*",
  "@google/*",
  "googleapis",
  "firebase-admin",
  "@parcel/watcher",
  "@sentry/profiling-node",
  "@tree-sitter/*",
  "aws-sdk",
  "classic-level",
  "dd-trace",
  "ffi-napi",
  "grpc",
  "hiredis",
  "kerberos",
  "leveldown",
  "miniflare",
  "mysql2",
  "newrelic",
  "odbc",
  "piscina",
  "realm",
  "ref-napi",
  "rocksdb",
  "sass-embedded",
  "sequelize",
  "serialport",
  "snappy",
  "tinypool",
  "usb",
  "workerd",
  "wrangler",
  "zeromq",
  "zeromq-prebuilt",
  "playwright",
  "puppeteer",
  "puppeteer-core",
  "electron",
];

// CJS-compatibility banner: lets CJS-only packages (e.g. express) work inside
// our ESM bundle output.
const cjsBanner = {
  js: `import { createRequire as __bannerCrReq } from 'node:module';
import __bannerPath from 'node:path';
import __bannerUrl from 'node:url';

globalThis.require = __bannerCrReq(import.meta.url);
globalThis.__filename = __bannerUrl.fileURLToPath(import.meta.url);
globalThis.__dirname = __bannerPath.dirname(globalThis.__filename);
`,
};

const sharedBuildOptions = {
  platform: "node",
  bundle: true,
  format: "esm",
  logLevel: "info",
  external: externalPackages,
  sourcemap: "linked",
  plugins: [
    // pino relies on workers to handle logging — use the plugin instead of externalizing
    esbuildPluginPino({ transports: ["pino-pretty"] }),
  ],
  banner: cjsBanner,
};

async function buildAll() {
  const distDir = path.resolve(artifactDir, "dist");
  await rm(distDir, { recursive: true, force: true });

  // ── 1. Main server entry (app + listen) ──────────────────────────────────
  // Used by Render, Railway, Procfile, and `pnpm start` from the repo root.
  await esbuild({
    ...sharedBuildOptions,
    entryPoints: [path.resolve(artifactDir, "src/index.ts")],
    outdir: distDir,
    outExtension: { ".js": ".mjs" },
  });

  // ── 2. Vercel serverless handler (app only, no listen) ───────────────────
  // Re-exports the Express app without calling app.listen() so Vercel's
  // Node.js runtime can wrap it as a serverless function.
  // Referenced by api/index.js at the repo root.
  //
  // Built into dist/vercel/ (separate subdirectory) so the pino plugin's
  // worker files (pino-worker.mjs etc.) don't conflict with those from
  // the main server build in dist/.
  await esbuild({
    ...sharedBuildOptions,
    entryPoints: [path.resolve(artifactDir, "src/vercel-handler.ts")],
    outdir: path.resolve(distDir, "vercel"),
    outExtension: { ".js": ".mjs" },
  });
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
