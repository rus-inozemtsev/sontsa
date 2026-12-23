/**
 * @see https://bun.sh/docs/api/s3
 */
import { S3Client } from "bun";

/** S3 client. The address, the bucket and the keys are read from the environment. */
export const storage = new S3Client();
