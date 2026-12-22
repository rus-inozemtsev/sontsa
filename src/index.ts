/**
 * @see https://elysiajs.com/quick-start.html
 * @see https://elysiajs.com/plugins/cors.html
 * @see https://elysiajs.com/plugins/openapi.html
 */
import { cors } from "@elysia/cors";
import { openapi } from "@elysia/openapi";
import { Elysia } from "elysia";

const app = new Elysia()
  .use(cors())
  .use(openapi())
  .get("/", () => "Hello Elysia")
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
