/**
 * @see https://orm.drizzle.team/docs/column-types/pg
 */
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

/** Uploaded files. The id is also the key of the file in the storage. */
export const files = pgTable("files", {
  id: uuid().primaryKey(),
  type: text().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
