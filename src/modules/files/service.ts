/**
 * @see https://elysiajs.com/essential/best-practice.html
 * @see https://orm.drizzle.team/docs/insert
 * @see https://orm.drizzle.team/docs/select
 * @see https://bun.sh/docs/api/s3
 */
import { eq } from "drizzle-orm";
import { db } from "../../db/client";
import { files } from "../../db/schema/files";
import { storage } from "../../storage";

export abstract class Files {
  /**
   * Saves a file.
   *
   * - writes the content to the storage
   * - adds a record to the database
   * - returns the file id
   */
  static async upload(file: File) {
    const id = crypto.randomUUID();
    await storage.write(id, file, { type: file.type });
    await db.insert(files).values({ id, type: file.type });
    return id;
  }

  /**
   * Finds a file by its id.
   *
   * - reads the record from the database
   * - if there is no record — returns null
   * - returns the record with the content stream
   */
  static async find(id: string) {
    const [file] = await db.select().from(files).where(eq(files.id, id));
    if (!file) {
      return null;
    }
    return { ...file, content: storage.file(id).stream() };
  }
}
