/**
 * @see https://github.com/panva/jose/blob/main/docs/jwks/remote/functions/createRemoteJWKSet.md
 * @see https://better-auth.com/docs/plugins/oauth-provider/resource-server
 * @see https://better-auth.com/docs/concepts/cookies
 */
import { createRemoteJWKSet, errors, jwtVerify } from "jose";
import { env } from "./env";

/** Sender of a request: a signed-in user, a visitor without an account or a sender of an invalid access token. */
export type Sender = "user" | "anonymous" | "rejected";

/** Session cookie of the auth service. The prefix is present on HTTPS. */
const SESSION_COOKIE = /(?:^|;\s*)(?:__Secure-)?better-auth\.session_token=/;

/** Public keys of the auth service. */
const keys = createRemoteJWKSet(new URL("/api/auth/jwks", env.authApiUrl));

/**
 * Tells whether an access token is valid.
 *
 * - verifies the signature, the issuer, the audience and the type of the token
 * - throws an error if the keys of the auth service are not available
 */
async function verifyToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer: env.authIssuers,
      audience: env.publicUrl,
      typ: "at+jwt",
      requiredClaims: ["sub", "exp", "azp"],
    });
    return Boolean(payload.sub);
  } catch (error) {
    const isRejected =
      error instanceof errors.JWTClaimValidationFailed ||
      error instanceof errors.JWTExpired ||
      error instanceof errors.JWTInvalid ||
      error instanceof errors.JWSInvalid ||
      error instanceof errors.JWSSignatureVerificationFailed ||
      error instanceof errors.JOSEAlgNotAllowed ||
      error instanceof errors.JOSENotSupported ||
      error instanceof errors.JWKSNoMatchingKey;
    if (isRejected) {
      return false;
    }
    throw error;
  }
}

/**
 * Tells whether cookies contain a valid session.
 *
 * - sends the cookies to the auth API
 * - throws an error if the API answers with an error
 */
async function verifyCookie(cookie: string): Promise<boolean> {
  const response = await fetch(
    new URL("/api/auth/get-session?disableRefresh=true", env.authApiUrl),
    { headers: { cookie } },
  );
  if (!response.ok) {
    throw new Error(`Auth API answered with status ${response.status}`);
  }
  const session = (await response.json()) as { user?: { id?: string } } | null;
  return Boolean(session?.user?.id);
}

/**
 * Finds out who sent a request.
 *
 * - verifies the authorization header if the request has one
 * - otherwise verifies the session cookie of a request from the website
 */
export async function identifySender({ headers }: Request): Promise<Sender> {
  const authorization = headers.get("authorization");
  if (authorization !== null) {
    const [scheme, token] = authorization.split(" ");
    const isValid =
      scheme?.toLowerCase() === "bearer" &&
      token !== undefined &&
      (await verifyToken(token));
    return isValid ? "user" : "rejected";
  }
  const cookie = headers.get("cookie") ?? "";
  const isSignedIn =
    SESSION_COOKIE.test(cookie) &&
    headers.get("origin") === env.publicUrl &&
    (await verifyCookie(cookie));
  return isSignedIn ? "user" : "anonymous";
}
