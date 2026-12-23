/**
 * @see https://bun.sh/docs/api/s3
 * @see https://github.com/mhart/aws4fetch#readme
 * @see https://docs.aws.amazon.com/AmazonS3/latest/API/API_CreateBucket.html
 */
import { AwsClient } from "aws4fetch";
import { S3Client } from "bun";
import { env } from "./env";

const { endpoint, bucket, accessKeyId, secretAccessKey } = env.s3;

/** Region that signs the requests. */
const REGION = "us-east-1";

/** S3 client that reads and writes the pictures. */
export const storage = new S3Client({ ...env.s3, region: REGION });

/**
 * Creates the bucket if it does not exist.
 *
 * - checks the bucket with a signed request
 * - creates the bucket if the storage does not find it
 * - throws an error if the storage gives an unexpected answer
 */
export async function createBucket(): Promise<void> {
  const client = new AwsClient({
    accessKeyId,
    secretAccessKey,
    service: "s3",
    region: REGION,
  });
  const url = new URL(`/${bucket}`, endpoint).href;
  let response = await client.fetch(url, { method: "HEAD" });
  if (response.status === 404) {
    response = await client.fetch(url, { method: "PUT" });
  }
  if (!response.ok) {
    throw new Error(`Storage answered with status ${response.status}`);
  }
}
