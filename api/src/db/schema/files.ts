/**
 * @see https://orm.drizzle.team/docs/column-types/pg
 */
import {
  bigint,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/** Uploaded files. The id is also the key of the file in the storage. */
export const files = pgTable(
  "files",
  {
    id: uuid().primaryKey(),
    type: text().notNull(),
    /** Size of the content in bytes, or zero if it is not measured yet. */
    size: bigint({ mode: "number" }).notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    /** Time when the file is deleted, or null if it has no time limit. */
    expiresAt: timestamp("expires_at", { withTimezone: true }),
  },
  (table) => [index("files_expires_at_index").on(table.expiresAt)],
);
