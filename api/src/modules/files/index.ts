/**
 * @see https://elysiajs.com/essential/best-practice.html
 * @see https://elysiajs.com/essential/handler.html
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Disposition
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleString
 */
import { Elysia, status } from "elysia";
import { takeUpload } from "../../sender-limits";
import { identifySender } from "../../user";
import { FilesModel } from "./model";
import { Files } from "./service";

/** Longest time for which a browser keeps a picture, in seconds. */
const MAX_CACHE_AGE = 365 * 24 * 60 * 60;

/** Returns the time for which a browser keeps a picture, in seconds. It ends together with the lifetime of the picture. */
function getCacheAge(expiresAt: Date | null) {
  if (!expiresAt) {
    return MAX_CACHE_AGE;
  }
  const left = Math.floor((expiresAt.getTime() - Date.now()) / 1000);
  return Math.min(Math.max(left, 0), MAX_CACHE_AGE);
}

/** Tells whether the runtime supports a time zone. */
function isTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return true;
  } catch {
    return false;
  }
}

/**
 * Builds the name of the downloaded file.
 *
 * - if the time zone is missing or not supported — uses UTC
 * - formats the upload date and time in the time zone
 * - replaces the characters that are not allowed in file names
 */
function getFileName(uploadedAt: Date, timeZone?: string) {
  const time = uploadedAt.toLocaleString("sv-SE", {
    timeZone: timeZone && isTimeZone(timeZone) ? timeZone : "UTC",
  });
  return `sontsa-screenshot-${time.replace(/[ :]/g, "-")}.png`;
}

export const files = new Elysia({ prefix: "/files" })
  .post(
    "/",
    async ({ request, body: { file } }) => {
      const sender = await identifySender(request);
      if (sender === "rejected") {
        return status(401, { error: "unauthorized" });
      }
      if (!takeUpload(request, file.size)) {
        return status(429, { error: "too_many_files" });
      }
      const saved = await Files.upload(file, sender === "user");
      return saved ?? status(507, { error: "no_space" });
    },
    { body: FilesModel.uploadBody, response: FilesModel.uploadResponse },
  )
  .get(
    "/:id",
    async ({ params, query }) => {
      const file = await Files.find(params.id);
      if (!file) {
        return status(404, "File not found");
      }
      return new Response(file.content, {
        headers: {
          "content-type": file.type,
          "content-disposition": query.download
            ? `attachment; filename="${getFileName(file.createdAt, query.timeZone)}"`
            : "inline",
          "cache-control": `public, max-age=${getCacheAge(file.expiresAt)}, immutable`,
          "x-content-type-options": "nosniff",
        },
      });
    },
    { params: FilesModel.readParams, query: FilesModel.readQuery },
  );
