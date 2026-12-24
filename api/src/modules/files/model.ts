/**
 * @see https://elysiajs.com/essential/best-practice.html
 * @see https://elysiajs.com/essential/validation.html
 */
import { t } from "elysia";

export const FilesModel = {
  uploadBody: t.Object({
    file: t.File({ type: "image/png", maxSize: "50m" }),
  }),
  uploadResponse: {
    200: t.Object({
      id: t.String({ format: "uuid" }),
      expiresAt: t.Nullable(t.String({ format: "date-time" })),
    }),
    401: t.Object({ error: t.Literal("unauthorized") }),
    429: t.Object({ error: t.Literal("too_many_files") }),
    507: t.Object({ error: t.Literal("no_space") }),
  },
  readParams: t.Object({ id: t.String({ format: "uuid" }) }),
  readQuery: t.Object({
    download: t.Optional(t.Boolean()),
    timeZone: t.Optional(t.String()),
  }),
};
