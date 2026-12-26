/**
 * @see https://bun.sh/docs/runtime/env
 */

/**
 * Reads a required environment variable.
 *
 * - looks up the variable by name
 * - throws an error if the variable is missing or empty
 * - returns the value
 */
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is not set`);
  }
  return value;
}

/**
 * Reads a required environment variable with a list of values.
 *
 * - splits the variable by commas and removes the spaces around the values
 * - throws an error if the list has no values
 * - returns the values
 */
function requiredList(name: string): string[] {
  const values = required(name)
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  if (values.length === 0) {
    throw new Error(`Environment variable ${name} has no values`);
  }
  return values;
}

/** Settings of the service. All of them come from the environment. */
export const env = {
  /** Connection string of the Postgres database. */
  databaseUrl: required("DATABASE_URL"),
  /** Address of the auth API. */
  authApiUrl: required("AUTH_API_URL"),
  /** Accepted issuers of the access tokens. */
  authIssuers: requiredList("AUTH_ISSUER"),
  /** Origin of the website. It is also the audience of the access tokens. */
  publicUrl: new URL(required("PUBLIC_URL")).origin,
  /** Object storage with the shared pictures. */
  s3: {
    /** Address of the storage. */
    endpoint: required("S3_ENDPOINT"),
    /** Name of the bucket. It is created on startup. */
    bucket: required("S3_BUCKET"),
    accessKeyId: required("S3_ACCESS_KEY_ID"),
    secretAccessKey: required("S3_SECRET_ACCESS_KEY"),
  },
  /** Port on which the service listens. */
  port: Number(process.env.PORT ?? 3000),
};
