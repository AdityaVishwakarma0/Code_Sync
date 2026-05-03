import "dotenv/config";
import http from "node:http";
import app from "./app";
import { logger } from "./lib/logger";
import { connectDb } from "./lib/db";
import { seedAdmin } from "./lib/seedAdmin";
import { attachSocketIO } from "./socket";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const server = http.createServer(app);
attachSocketIO(server);

server.listen(port, async () => {
  logger.info({ port }, "Server listening");
  try {
    await connectDb();
    await seedAdmin();
  } catch (err) {
    logger.error({ err }, "Startup DB initialization failed (server still running)");
  }
});

server.on("error", (err) => {
  logger.error({ err }, "HTTP server error");
});
