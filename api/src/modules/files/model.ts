/**
 * @see https://elysiajs.com/essential/best-practice.html
 * @see https://elysiajs.com/essential/validation.html
 */
import { t } from "elysia";

export const FilesModel = {
  uploadBody: t.Object({
    file: t.File({ type: "image/png", maxSize: "50m" }),
  }),
  uploadResponse: t.Object({ id: t.String({ format: "uuid" }) }),
  readParams: t.Object({ id: t.String({ format: "uuid" }) }),
  readQuery: t.Object({
    download: t.Optional(t.Boolean()),
    timeZone: t.Optional(t.String()),
  }),
};
