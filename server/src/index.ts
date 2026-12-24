import "dotenv/config";
import { getJwtSecret } from "./Config/JwtConfig";
import app, { db, logger } from "./app";

const PORT = parseInt(process.env.PORT ?? "4000", 10);

async function start(): Promise<void> {
  getJwtSecret();
  await db.init();

  app.listen(PORT, () => {
    logger.info("Server", `Running at http://localhost:${PORT}/api/v1`);
  });
}

start().catch((err) => {
  logger.error("Server", "Fatal startup error", err);
  process.exit(1);
});
