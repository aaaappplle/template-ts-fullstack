import { createDb } from "@app/db";
import { buildApp } from "./app";
import { loadEnv } from "./env";

const env = loadEnv();
const { db, close } = createDb(env.DATABASE_URL);
const app = await buildApp({ db, logger: true });
app.addHook("onClose", close);

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    void app.close();
  });
}

await app.listen({ host: env.HOST, port: env.PORT });
