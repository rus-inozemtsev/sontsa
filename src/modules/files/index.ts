/**
 * @see https://elysiajs.com/essential/best-practice.html
 * @see https://elysiajs.com/essential/handler.html
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Disposition
 */
import { Elysia, status } from "elysia";
import { FilesModel } from "./model";
import { Files } from "./service";

/** Name of the downloaded file. */
const FILE_NAME = "sontsa-plotno-by.png";

export const files = new Elysia({ prefix: "/files" })
  .post("/", async ({ body }) => ({ id: await Files.upload(body.file) }), {
    body: FilesModel.uploadBody,
    response: FilesModel.uploadResponse,
  })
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
            ? `attachment; filename="${FILE_NAME}"`
            : "inline",
          "cache-control": "public, max-age=31536000, immutable",
          "x-content-type-options": "nosniff",
        },
      });
    },
    { params: FilesModel.readParams, query: FilesModel.readQuery },
  );
