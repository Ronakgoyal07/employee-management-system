import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { buildApp } from "./app.js";

config({ path: fileURLToPath(new URL("../../../.env", import.meta.url)) });

const start = async () => {
  const app = await buildApp();
  const port = Number(process.env.PORT ?? 4000);
  const host = process.env.HOST ?? "0.0.0.0";

  try {
    await app.listen({ port, host });
    app.log.info(`API server listening at http://localhost:${port}`);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

void start();
