/**
 * @see https://orm.drizzle.team/docs/migrations
 * @see https://elysiajs.com/patterns/deploy.html
 * @see https://bun.sh/docs/runtime/cron
 */
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { app } from "./app";
import { db } from "./db/client";
import { env } from "./env";
import { Files } from "./modules/files/service";
import { forgetSenders } from "./sender-limits";
import { createBucket } from "./storage";

/** Cron expression on which Bun.cron invokes the cleanup. */
const CLEANUP_SCHEDULE = "*/10 * * * *";

await migrate(db, { migrationsFolder: "drizzle" });

await createBucket();

Bun.cron(CLEANUP_SCHEDULE, async () => {
  forgetSenders();
  try {
    await Files.deleteExpired();
  } catch (error) {
    console.error(error);
  }
});

app.listen(env.port);

console.log(`Sontsa API is listening on port ${env.port}`);

await Files.measure().catch(console.error);
