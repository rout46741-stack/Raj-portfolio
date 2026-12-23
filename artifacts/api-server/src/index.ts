import express, { type Express } from "express";
import pinoHttp from "pino-http";
import profilePhotoRouter from "./routes/profile-photo";
import portfolioDataRouter from "./routes/portfolio-data";
import { logger } from "./lib/logger";
import { seedLegacyPortfolioStorage } from "./lib/portfolio-storage";

await seedLegacyPortfolioStorage();

let app: Express;

if (process.env.DATABASE_URL) {
  app = (await import("./app")).default;
} else {
  app = express();
  app.use(pinoHttp({ logger }));
  app.use(express.json({ limit: "5mb" }));
  app.use("/api", profilePhotoRouter);
  app.use("/api", portfolioDataRouter);
  logger.warn("DATABASE_URL is not set; starting portfolio content and profile-photo APIs only");
}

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

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
