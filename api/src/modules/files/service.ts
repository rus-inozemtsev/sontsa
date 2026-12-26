/**
 * @see https://elysiajs.com/essential/best-practice.html
 * @see https://orm.drizzle.team/docs/insert
 * @see https://orm.drizzle.team/docs/select
 * @see https://orm.drizzle.team/docs/delete
 * @see https://bun.sh/docs/api/s3
 */
import { and, eq, gt, isNull, lte, or, sql } from "drizzle-orm";
import { db } from "../../db/client";
import { files } from "../../db/schema/files";
import { logError } from "../../log-error";
import { readPicture, storage } from "../../storage";

/** Number of days for which a file of a sender without an account is stored. */
const LIFETIME_DAYS = 90;

/** Largest total size of all files, in bytes. */
const MAX_TOTAL_SIZE = 5 * 1024 * 1024 * 1024;

/** Condition that selects the files whose lifetime is not over. */
const isActive = or(isNull(files.expiresAt), gt(files.expiresAt, sql`now()`));

export abstract class Files {
  /**
   * Saves a file.
   *
   * - adds a record to the database, with a time limit unless the file is permanent
   * - if the total size exceeds the limit — deletes the record and returns null
   * - writes the content to the storage, and deletes the record if it fails
   * - returns the file id and the time when the file is deleted
   */
  static async upload(file: File, isPermanent: boolean) {
    const id = crypto.randomUUID();
    const [record] = await db
      .insert(files)
      .values({
        id,
        type: file.type,
        size: file.size,
        expiresAt: isPermanent
          ? null
          : sql`now() + make_interval(days => ${LIFETIME_DAYS}::int)`,
      })
      .returning({ expiresAt: files.expiresAt });
    try {
      if (!(await Files.fits())) {
        await db.delete(files).where(eq(files.id, id));
        return null;
      }
      await storage.write(id, file, { type: file.type });
    } catch (error) {
      await db.delete(files).where(eq(files.id, id));
      throw error;
    }
    return { id, expiresAt: record?.expiresAt?.toISOString() ?? null };
  }

  /**
   * Finds a file by its id.
   *
   * - reads the record from the database
   * - if there is no record or its lifetime is over — returns null
   * - returns the record with the content stream
   */
  static async find(id: string) {
    const [file] = await db
      .select()
      .from(files)
      .where(and(eq(files.id, id), isActive));
    if (!file) {
      return null;
    }
    return { ...file, content: readPicture(id) };
  }

  /**
   * Deletes the files whose lifetime is over.
   *
   * - deletes the content from the storage
   * - deletes the record from the database
   * - logs an error and continues if a file cannot be deleted
   */
  static async deleteExpired() {
    const expired = await db
      .select({ id: files.id })
      .from(files)
      .where(lte(files.expiresAt, sql`now()`));
    for (const { id } of expired) {
      try {
        await storage.delete(id);
        await db.delete(files).where(eq(files.id, id));
      } catch (error) {
        logError("Failed to delete a file", error);
      }
    }
  }

  /**
   * Measures the files whose size is unknown.
   *
   * - finds the records without a size
   * - writes the size of the content to each of them, and logs an error if it fails
   * - logs the number of the found records
   */
  static async measure() {
    const unmeasured = await db
      .select({ id: files.id })
      .from(files)
      .where(eq(files.size, 0));
    for (const { id } of unmeasured) {
      try {
        const { size } = await storage.stat(id);
        await db.update(files).set({ size }).where(eq(files.id, id));
      } catch (error) {
        logError("Failed to measure a file", error);
      }
    }
    if (unmeasured.length > 0) {
      console.log(`Files without a size: ${unmeasured.length}`);
    }
  }

  /** Tells whether the total size of all files is within the limit. */
  private static async fits() {
    const [used] = await db
      .select({ size: sql<string>`coalesce(sum(${files.size}), 0)` })
      .from(files);
    return Number(used?.size) <= MAX_TOTAL_SIZE;
  }
}
