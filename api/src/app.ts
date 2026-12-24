/**
 * @see https://elysiajs.com/quick-start.html
 * @see https://elysiajs.com/plugins/cors.html
 * @see https://elysiajs.com/plugins/openapi.html
 */
import { cors } from "@elysia/cors";
import { openapi } from "@elysia/openapi";
import { Elysia } from "elysia";
import { files } from "./modules/files";

/** Application with all routes of the API. */
export const app = new Elysia({ prefix: "/api" })
  .use(cors())
  .use(openapi())
  .use(files);
