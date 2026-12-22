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
import { files } from "./modules/files";

await migrate(db, { migrationsFolder: "drizzle" });

const app = new Elysia()
  .use(cors())
  .use(openapi())
  .get("/", () => "Hello Elysia")
  .use(files)
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
