/**
 * @see https://elysiajs.com/quick-start.html
 * @see https://elysiajs.com/plugins/cors.html
 * @see https://elysiajs.com/plugins/openapi.html
 * @see https://orm.drizzle.team/docs/migrations
 */
import { cors } from "@elysia/cors";
import { openapi } from "@elysia/openapi";
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { Elysia } from "elysia";
import { db } from "./db/client";
import { env } from "./env";
import { files } from "./modules/files";
import { createBucket } from "./storage";

await migrate(db, { migrationsFolder: "drizzle" });

await createBucket();

new Elysia({ prefix: "/api" })
  .use(cors())
  .use(openapi())
  .use(files)
  .listen(env.port);

console.log(`Sontsa API is listening on port ${env.port}`);
