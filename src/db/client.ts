/**
 * @see https://orm.drizzle.team/docs/connect-bun-sql
 */
import { drizzle } from "drizzle-orm/bun-sql";

/** Database client. The address is read from the environment. */
export const db = drizzle(process.env.DATABASE_URL!);
