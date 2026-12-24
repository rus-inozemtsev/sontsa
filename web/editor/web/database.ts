/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB
 */
import type { StoredShape } from "@/editor/storedShapes";
import { getTranslator } from "@/editor/translator";

/** Name of the database. */
const DATABASE_NAME = "sontsa";

/** Version of the structure of the database. */
const DATABASE_VERSION = 1;

/** Saved picture. A picture without shapes has not been saved completely. The revision changes with each save of the shapes. Times are in milliseconds. */
export type PictureRecord = {
  id: string;
  createdAt: number;
  changedAt: number;
  deletedAt: number | null;
  link: string | null;
  linkExpiresAt?: string | null;
  isPinned: boolean;
  shapes: StoredShape[] | null;
  revision?: string | null;
};

/** Thumbnail of a picture. The version changes with its content. */
export type ThumbnailRecord = { id: string; version: string; image: Blob };

/** Source image of a picture. */
export type ImageRecord = { id: string; name: string; image: Blob };

/** Name of a store in the database. */
type StoreName = "pictures" | "thumbnails" | "images";

/** Open database. */
let database: Promise<IDBDatabase> | null = null;

/** Returns the result of a request to the database. */
export function getResult<Result>(request: IDBRequest<Result>) {
  return new Promise<Result>((resolve, reject) => {
    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error));
  });
}

/**
 * Opens the database.
 *
 * - creates the stores if there are none
 * - closes the database when another tab changes its structure
 */
async function openDatabase() {
  const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
  request.addEventListener("upgradeneeded", () => {
    request.result.createObjectStore("pictures", { keyPath: "id" });
    request.result.createObjectStore("thumbnails", { keyPath: "id" });
    request.result.createObjectStore("images", { keyPath: ["id", "name"] });
  });
  const opened = await getResult(request);
  const forget = () => {
    database = null;
  };
  opened.addEventListener("close", forget);
  opened.addEventListener("versionchange", () => {
    opened.close();
    forget();
  });
  return opened;
}

/**
 * Runs an operation in one transaction.
 *
 * - opens the database, and opens it again after a failure
 * - if the operation fails — cancels its changes
 * - waits until the changes are written
 */
export async function runTransaction<Result>(
  stores: StoreName[],
  mode: "readonly" | "readwrite",
  operation: (transaction: IDBTransaction) => Promise<Result>,
) {
  database ??= openDatabase().catch((error) => {
    database = null;
    throw error;
  });
  const transaction = (await database).transaction(stores, mode);
  const completion = new Promise<void>((resolve, reject) => {
    transaction.addEventListener("complete", () => resolve());
    transaction.addEventListener("abort", () =>
      reject(
        transaction.error ??
          new Error(getTranslator().t("The changes are cancelled")),
      ),
    );
  });
  completion.catch(() => {});
  let result: Result;
  try {
    result = await operation(transaction);
  } catch (error) {
    if (transaction.error === null) {
      try {
        transaction.abort();
      } catch {
        // The transaction has already ended.
      }
    }
    throw error;
  }
  await completion;
  return result;
}
