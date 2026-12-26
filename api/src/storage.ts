/**
 * @see https://bun.sh/docs/api/s3
 * @see https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream/ReadableStream
 * @see https://github.com/mhart/aws4fetch#readme
 * @see https://docs.aws.amazon.com/AmazonS3/latest/API/API_CreateBucket.html
 */
import { AwsClient } from "aws4fetch";
import { S3Client } from "bun";
import { env } from "./env";
import { logError } from "./log-error";

const { endpoint, bucket, accessKeyId, secretAccessKey } = env.s3;

/** Region that signs the requests. */
const REGION = "us-east-1";

/** S3 client that reads and writes the pictures. */
export const storage = new S3Client({ ...env.s3, region: REGION });

/**
 * Opens the content of a picture.
 *
 * - passes the parts of the content on as they arrive
 * - if the reading fails — logs the error and breaks the stream without a reason
 * - stops the reading when the stream is canceled
 */
export function readPicture(id: string): ReadableStream<Uint8Array> {
  const reader = storage.file(id).stream().getReader();
  return new ReadableStream({
    async pull(controller) {
      const part = await reader.read().catch((error) => {
        logError("Failed to read a picture", error);
        controller.error();
      });
      if (!part) {
        return;
      }
      if (part.done) {
        controller.close();
      } else {
        controller.enqueue(part.value);
      }
    },
    cancel: (reason) => reader.cancel(reason),
  });
}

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
