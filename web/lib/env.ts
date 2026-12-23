/**
 * @see https://nextjs.org/docs/app/guides/environment-variables
 */

/**
 * Builds the address of a Sontsa API endpoint.
 *
 * - reads the address of the API from the environment on every call
 * - throws an error if the variable is not set
 * - adds the path of the endpoint
 */
export function apiUrl(path: string): URL {
  const address = process.env.SONTSA_API_URL;
  if (!address) {
    throw new Error("Environment variable SONTSA_API_URL is not set");
  }
  return new URL(path, address);
}
