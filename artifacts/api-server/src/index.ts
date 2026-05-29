import app from "./app";
import { logger } from "./lib/logger";

// Default to 3000 so the server starts without config on any platform.
// Render/Railway/Vercel all inject PORT automatically; the fallback is for
// local/bare-node usage.
const port = Number(process.env.PORT ?? 3000);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${process.env.PORT}"`);
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
