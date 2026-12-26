/**
 * @see https://bun.sh/docs/test
 * @see https://bun.sh/docs/test/mocks#spies-with-spyon
 * @see https://elysiajs.com/patterns/unit-test.html
 * @see https://github.com/panva/jose/blob/main/docs/jwt/sign/classes/SignJWT.md
 */
import { afterAll, beforeAll, beforeEach, expect, spyOn, test } from "bun:test";
import { eq, sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { exportJWK, generateKeyPair, SignJWT } from "jose";

const ORIGIN = "https://sontsa.test";
const ISSUER = "https://account.test/api/auth";

/** Issuer of the tokens before the auth service moved to a new address. */
const PREVIOUS_ISSUER = "https://auth.test/api/auth";
const DAY = 24 * 60 * 60 * 1000;

/** Smallest valid PNG picture. */
const PICTURE = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

const { publicKey, privateKey } = await generateKeyPair("EdDSA");

/** Auth API that knows one session and one public key. */
const authServer = Bun.serve({
  port: 0,
  routes: {
    "/api/auth/jwks": async () =>
      Response.json({
        keys: [{ ...(await exportJWK(publicKey)), kid: "k", alg: "EdDSA" }],
      }),
    "/api/auth/get-session": (request) =>
      request.headers.get("cookie")?.includes("session_token=broken")
        ? new Response(null, { status: 500 })
        : Response.json(
            request.headers.get("cookie")?.includes("session_token=ann")
              ? { user: { id: "ann" } }
              : null,
          ),
  },
});

/** Content of the object storage by the path. */
const objects = new Map<string, ArrayBuffer>();

/** Id of a picture whose content the storage sends without an end. */
const ENDLESS_ID = "00000000-0000-4000-8000-000000000001";

/** Tells that the reading of the endless picture has stopped. */
const stopped = Promise.withResolvers<void>();

/** Object storage that keeps the content in memory. */
const storageServer = Bun.serve({
  port: 0,
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (request.method === "PUT") {
      objects.set(pathname, await request.arrayBuffer());
      return new Response(null, { headers: { etag: '"1"' } });
    }
    if (request.method === "DELETE") {
      objects.delete(pathname);
      return new Response(null, { status: 204 });
    }
    if (pathname.endsWith(ENDLESS_ID)) {
      return new Response(
        new ReadableStream({
          async pull(controller) {
            await Bun.sleep(5);
            controller.enqueue(new Uint8Array(PICTURE));
          },
          cancel: () => stopped.resolve(),
        }),
      );
    }
    const content = objects.get(pathname);
    return new Response(content ?? null, { status: content ? 200 : 404 });
  },
});

process.env.AUTH_API_URL = authServer.url.href;
process.env.AUTH_ISSUER = `${ISSUER}, ${PREVIOUS_ISSUER}`;
process.env.PUBLIC_URL = ORIGIN;
process.env.S3_ENDPOINT = storageServer.url.origin;
process.env.S3_BUCKET = "test";
process.env.S3_ACCESS_KEY_ID = "test";
process.env.S3_SECRET_ACCESS_KEY = "test";

const { app } = await import("../src/app");
const { db } = await import("../src/db/client");
const { files } = await import("../src/db/schema/files");
const { logError } = await import("../src/log-error");
const { Files } = await import("../src/modules/files/service");

/** Number of the last network from which a test sent a picture. */
let network = 0;

/** Uploads a picture. Every call has a new address unless the headers contain one. */
async function upload(headers: Record<string, string> = {}) {
  network += 1;
  const body = new FormData();
  body.append("file", new File([PICTURE], "a.png", { type: "image/png" }));
  const response = await app.handle(
    new Request(`${ORIGIN}/api/files`, {
      method: "POST",
      headers: { "cf-connecting-ip": `10.0.0.${network}`, ...headers },
      body,
    }),
  );
  return { status: response.status, body: await response.json() };
}

/** Requests a picture. */
function read(id: string, method = "GET") {
  return app.handle(new Request(`${ORIGIN}/api/files/${id}`, { method }));
}

/** Runs an action and returns the text that it writes to the error log. */
async function readLog(action: () => unknown): Promise<string> {
  const log = spyOn(console, "error").mockImplementation(() => {});
  try {
    await action();
    return log.mock.calls.flat().join("\n");
  } finally {
    log.mockRestore();
  }
}

/** Signs an access token. */
function signToken(audience = ORIGIN, expiresIn = "5m", issuer = ISSUER) {
  return new SignJWT({ azp: "sontsa-desktop" })
    .setProtectedHeader({ alg: "EdDSA", kid: "k", typ: "at+jwt" })
    .setSubject("ann")
    .setIssuer(issuer)
    .setAudience(audience)
    .setExpirationTime(expiresIn)
    .sign(privateKey);
}

beforeAll(() => migrate(db, { migrationsFolder: "drizzle" }));

beforeEach(async () => {
  await db.delete(files);
  objects.clear();
});

afterAll(async () => {
  await db.delete(files);
  await authServer.stop(true);
  await storageServer.stop(true);
});

test("a picture without an account has a time limit", async () => {
  const { status, body } = await upload();
  expect(status).toBe(200);
  const left = Date.parse(body.expiresAt) - Date.now();
  expect(Math.round(left / DAY)).toBe(90);
  const response = await read(body.id);
  expect(response.status).toBe(200);
  expect(Buffer.from(await response.arrayBuffer())).toEqual(PICTURE);
  const age = response.headers.get("cache-control")?.match(/max-age=(\d+)/);
  expect(Number(age?.[1])).toBeLessThanOrEqual(left / 1000 + 1);
});

test("a picture of a signed-in user has no time limit", async () => {
  const cookie = {
    cookie: "__Secure-better-auth.session_token=ann",
    origin: ORIGIN,
  };
  expect((await upload(cookie)).body.expiresAt).toBeNull();
  for (const issuer of [ISSUER, PREVIOUS_ISSUER]) {
    const token = await signToken(ORIGIN, "5m", issuer);
    const { body } = await upload({ authorization: `Bearer ${token}` });
    expect(body.expiresAt).toBeNull();
  }
});

test("a session is not accepted from another website or if it is invalid", async () => {
  const foreign = {
    cookie: "__Secure-better-auth.session_token=ann",
    origin: "https://evil.test",
  };
  expect((await upload(foreign)).body.expiresAt).not.toBeNull();
  expect(
    (await upload({ cookie: "__Secure-better-auth.session_token=ann" })).body
      .expiresAt,
  ).toBeString();
  const invalid = { cookie: "better-auth.session_token=bob", origin: ORIGIN };
  expect((await upload(invalid)).body.expiresAt).toBeString();
});

test("a failure of the auth service does not affect visitors without a session", async () => {
  const visitor = { cookie: "session_token=broken", origin: ORIGIN };
  expect((await upload(visitor)).body.expiresAt).toBeString();
  const cookie = "a=1; better-auth.session_token=broken";
  const user = await upload({ cookie, origin: ORIGIN }).catch(() => null);
  expect(user?.status).not.toBe(200);
  expect(objects.size).toBe(1);
});

test("an invalid access token is rejected", async () => {
  const tokens = [
    await signToken("https://vada.test"),
    await signToken(ORIGIN, "-5m"),
    await signToken(ORIGIN, "5m", "https://other.test/api/auth"),
    "text",
    "",
  ];
  for (const token of tokens) {
    const { status } = await upload({ authorization: `Bearer ${token}` });
    expect(status).toBe(401);
  }
  expect(objects.size).toBe(0);
});

test("the cleanup deletes only the pictures whose lifetime is over", async () => {
  const expired = (await upload()).body.id;
  const active = (await upload()).body.id;
  const permanent = crypto.randomUUID();
  await db.insert(files).values({ id: permanent, type: "image/png" });
  await db
    .update(files)
    .set({ expiresAt: sql`now() - interval '1 second'` })
    .where(eq(files.id, expired));
  expect((await read(expired)).status).toBe(404);
  await Files.deleteExpired();
  const left = await db.select({ id: files.id }).from(files);
  expect(left.map(({ id }) => id).sort()).toEqual([active, permanent].sort());
  expect([...objects.keys()]).toEqual([`/test/${active}`]);
});

test("one address has a limit on the number of pictures", async () => {
  const address = { "cf-connecting-ip": "2001:db8:1:2::1" };
  for (let count = 0; count < 200; count += 1) {
    expect((await upload(address)).status).toBe(200);
  }
  const neighbor = { "cf-connecting-ip": "2001:db8:1:2:3::4" };
  expect((await upload(neighbor)).status).toBe(429);
  expect((await upload()).status).toBe(200);
});

test("all pictures have a limit on the total size", async () => {
  const id = crypto.randomUUID();
  const size = 5 * 1024 ** 3;
  await db.insert(files).values({ id, type: "image/png", size });
  expect((await upload()).status).toBe(507);
  expect(objects.size).toBe(0);
  expect(await db.$count(files)).toBe(1);
});

test("the size of the old pictures is measured", async () => {
  const id = crypto.randomUUID();
  objects.set(`/test/${id}`, new Uint8Array(PICTURE).buffer);
  await db.insert(files).values([
    { id: crypto.randomUUID(), type: "image/png" },
    { id, type: "image/png" },
  ]);
  await Files.measure();
  const [file] = await db.select().from(files).where(eq(files.id, id));
  expect(file?.size).toBe(PICTURE.length);
  expect(file?.expiresAt).toBeNull();
});

test("only PNG pictures are accepted", async () => {
  const jpeg = Buffer.from("ffd8ffe000104a464946000101", "hex");
  const contents: [BlobPart, string][] = [
    [jpeg, "image/png"],
    [jpeg, "image/jpeg"],
    [PICTURE, "image/jpeg"],
    ["<svg xmlns='http://www.w3.org/2000/svg'/>", "image/png"],
    ["", "image/png"],
  ];
  for (const [content, type] of contents) {
    const body = new FormData();
    body.append("file", new File([content], "a.png", { type }));
    const request = new Request(`${ORIGIN}/api/files`, {
      method: "POST",
      body,
    });
    expect((await app.handle(request)).status).toBe(422);
  }
  expect(objects.size).toBe(0);
});

test("a HEAD request tells whether a picture exists", async () => {
  const { id } = (await upload()).body;
  const log = await readLog(async () => {
    const response = await read(id, "HEAD");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(await response.text()).toBe("");
    expect((await read(crypto.randomUUID(), "HEAD")).status).toBe(404);
    await Bun.sleep(20);
  });
  expect(log).toBe("");
});

test("a canceled download stops the reading of the picture", async () => {
  await db.insert(files).values({ id: ENDLESS_ID, type: "image/png" });
  const log = await readLog(async () => {
    await using server = Bun.serve({
      port: 0,
      fetch: (request) => app.handle(request),
    });
    const url = new URL(`/api/files/${ENDLESS_ID}`, server.url);
    const download = new AbortController();
    const response = await fetch(url, { signal: download.signal });
    await response.body?.getReader().read();
    download.abort();
    const isStopped = stopped.promise.then(() => true);
    expect(await Promise.race([isStopped, Bun.sleep(500)])).toBe(true);
  });
  expect(log).toBe("");
});

test("the log contains the errors without the ids of the pictures", async () => {
  const { id } = (await upload()).body;
  objects.clear();
  await db.update(files).set({ size: 0 });
  const measured = await readLog(() => Files.measure());
  expect(measured).toContain("Failed to measure a file: Error [S3Error]");
  expect(measured).not.toContain(id);
  const returned = await readLog(async () => {
    const reading = (await read(id)).arrayBuffer();
    expect(await reading.catch(() => null)).toBeNull();
  });
  expect(returned).toContain("Failed to read a picture: Error [S3Error]");
  expect(returned).not.toContain(id);
  await db.execute(
    sql.raw(`alter table files add constraint broken check (id <> '${id}')
      not valid`),
  );
  try {
    const failed = await readLog(async () => {
      await db
        .update(files)
        .set({ type: "image/webp" })
        .where(eq(files.id, id))
        .catch((reason) => logError("Failed", reason));
    });
    expect(failed).toContain("23514");
    expect(failed).not.toContain(id);
  } finally {
    await db.execute(sql`alter table files drop constraint broken`);
  }
});

test("only the failures of the service get into the log", async () => {
  const cookie = "better-auth.session_token=broken";
  const failed = await readLog(async () => {
    expect((await upload({ cookie, origin: ORIGIN })).status).toBe(500);
  });
  expect(failed).toContain("Auth API answered with status 500");
  const rejected = await readLog(async () => {
    expect((await read("text")).status).toBe(422);
    expect((await read(crypto.randomUUID())).status).toBe(404);
    expect((await read("a/b")).status).toBe(404);
    const request = new Request(`${ORIGIN}/api/files`, {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: "text",
    });
    expect((await app.handle(request)).status).toBe(415);
  });
  expect(rejected).toBe("");
});
