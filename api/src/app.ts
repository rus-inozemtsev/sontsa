/**
 * @see https://elysiajs.com/quick-start.html
 * @see https://elysiajs.com/plugins/cors.html
 * @see https://elysiajs.com/plugins/openapi.html
 * @see https://elysiajs.com/blog/elysia-20#error-handling
 * @see https://elysiajs.com/blog/elysia-20#remove-file-type
 * @see https://github.com/sindresorhus/file-type#filetypefromblobblob
 */
import { cors } from "@elysia/cors";
import { openapi } from "@elysia/openapi";
import { Elysia, ElysiaError, ElysiaStatus, setFileTypeDetector } from "elysia";
import { autoHead } from "elysia/auto-head";
import { fileTypeFromBlob } from "file-type";
import { logError } from "./log-error";
import { files } from "./modules/files";

setFileTypeDetector(fileTypeFromBlob);

/** Tells whether an error means that the request is wrong, not that the service has failed. */
function isRequestError(error: unknown): boolean {
  return (
    (error instanceof ElysiaError || error instanceof ElysiaStatus) &&
    Number(error.status) < 500
  );
}

/** Application with all routes of the API. */
export const app = new Elysia({ prefix: "/api" })
  .use(autoHead())
  .onError(({ error }) => {
    if (!isRequestError(error)) {
      logError("Failed to answer a request", error);
    }
  })
  .use(cors())
  .use(openapi())
  .use(files);
