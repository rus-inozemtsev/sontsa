/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/IDBObjectStore
 * @see https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist
 * @see https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static
 */
import { createId } from "@/editor/web/id";
import type { SavedShapes, Snapshot, SnapshotStorage } from "@/editor/host";
import { getExtension } from "@/editor/storedShapes";
import {
  getResult,
  type ImageRecord,
  type PictureRecord,
  runTransaction,
  type ThumbnailRecord,
} from "@/editor/web/database";
import { announceChange, watchChanges } from "@/editor/web/changes";
import { isExpired } from "@/editor/web/expiration";
import { getTranslator } from "@/editor/translator";

/** Key of the stored retention period. */
const RETENTION_KEY = "retention";

/** Stored value of a retention period without a time limit. */
const FOREVER = "forever";

/** Retention period that is used until the user chooses another one, in days. */
const DEFAULT_RETENTION = 30;

/** Addresses of the thumbnails by the ids of their pictures. */
const thumbnailUrls = new Map<string, { version: string; url: string }>();

/** Pictures that this tab has deleted and has not erased yet. */
const deletedIds = new Set<string>();

/** Reads the retention period in days. */
function readRetention() {
  const stored = localStorage.getItem(RETENTION_KEY);
  if (stored === FOREVER) {
    return null;
  }
  return Number(stored) || DEFAULT_RETENTION;
}

/** Releases the address of a thumbnail. */
function releaseThumbnail(id: string) {
  const known = thumbnailUrls.get(id);
  if (known) {
    URL.revokeObjectURL(known.url);
    thumbnailUrls.delete(id);
  }
}

/** Returns the address of a thumbnail and creates a new one if its content has changed. */
function getThumbnailUrl(thumbnail: ThumbnailRecord | undefined) {
  if (!thumbnail) {
    return null;
  }
  const { id, version, image } = thumbnail;
  const known = thumbnailUrls.get(id);
  if (known?.version === version) {
    return known.url;
  }
  releaseThumbnail(id);
  const url = URL.createObjectURL(image);
  thumbnailUrls.set(id, { version, url });
  return url;
}

/** Describes a picture for the list. */
function toSnapshot(
  { id, createdAt, link, linkExpiresAt, isPinned }: PictureRecord,
  thumbnail: ThumbnailRecord | undefined,
): Snapshot {
  return {
    id,
    createdAt: new Date(createdAt).toISOString(),
    link,
    linkExpiresAt: linkExpiresAt ?? null,
    isPinned,
    thumbnailUrl: getThumbnailUrl(thumbnail),
  };
}

/** Reads a picture and throws an error if there is none. */
async function readPicture(transaction: IDBTransaction, id: string) {
  const picture: PictureRecord | undefined = await getResult(
    transaction.objectStore("pictures").get(id),
  );
  if (!picture) {
    throw new Error(getTranslator().t("The picture does not exist any more"));
  }
  return picture;
}

/** Changes the fields of a picture, tells the other tabs about it and returns its description. */
async function changePicture(id: string, changes: Partial<PictureRecord>) {
  const snapshot = await runTransaction(
    ["pictures", "thumbnails"],
    "readwrite",
    async (transaction) => {
      const picture = {
        ...(await readPicture(transaction, id)),
        ...changes,
      };
      transaction.objectStore("pictures").put(picture);
      const thumbnail = await getResult<ThumbnailRecord | undefined>(
        transaction.objectStore("thumbnails").get(id),
      );
      return toSnapshot(picture, thumbnail);
    },
  );
  announceChange(id);
  return snapshot;
}

/**
 * Saves the shapes of a picture.
 *
 * - another tab has erased, deleted or changed the picture — returns null
 * - writes the shapes with a new revision
 * - tells the other tabs about it
 */
async function saveShapes(id: string, { shapes, revision }: SavedShapes) {
  const nextRevision = createId();
  const snapshot = await runTransaction(
    ["pictures", "thumbnails"],
    "readwrite",
    async (transaction) => {
      const pictures = transaction.objectStore("pictures");
      const picture: PictureRecord | undefined = await getResult(
        pictures.get(id),
      );
      if (
        !picture ||
        picture.deletedAt !== null ||
        (picture.revision ?? null) !== revision
      ) {
        return null;
      }
      const next = {
        ...picture,
        shapes,
        revision: nextRevision,
        changedAt: Date.now(),
      };
      pictures.put(next);
      const thumbnail = await getResult<ThumbnailRecord | undefined>(
        transaction.objectStore("thumbnails").get(id),
      );
      return toSnapshot(next, thumbnail);
    },
  );
  if (!snapshot) {
    return null;
  }
  announceChange(id);
  return { snapshot, revision: nextRevision };
}

/** Erases the pictures that match a condition together with their images. */
async function erase(isErased: (picture: PictureRecord) => boolean) {
  const erased = await runTransaction(
    ["pictures", "thumbnails", "images"],
    "readwrite",
    async (transaction) => {
      const pictures: PictureRecord[] = await getResult(
        transaction.objectStore("pictures").getAll(),
      );
      const ids = pictures.filter(isErased).map(({ id }) => id);
      for (const id of ids) {
        transaction.objectStore("pictures").delete(id);
        transaction.objectStore("thumbnails").delete(id);
        transaction
          .objectStore("images")
          .delete(IDBKeyRange.bound([id], [id, []]));
      }
      return ids;
    },
  );
  erased.forEach(releaseThumbnail);
  if (erased.length > 0) {
    announceChange(null);
  }
}

/** Keeps the pictures in the database of the browser. */
export const browserStorage: SnapshotStorage = {
  list: () =>
    runTransaction(
      ["pictures", "thumbnails"],
      "readonly",
      async (transaction) => {
        const [pictures, thumbnails] = await Promise.all([
          getResult<PictureRecord[]>(
            transaction.objectStore("pictures").getAll(),
          ),
          getResult<ThumbnailRecord[]>(
            transaction.objectStore("thumbnails").getAll(),
          ),
        ]);
        const byId = new Map(thumbnails.map((item) => [item.id, item]));
        const listed = pictures.filter(
          ({ deletedAt, shapes }) => deletedAt === null && shapes,
        );
        const listedIds = new Set(listed.map(({ id }) => id));
        for (const id of thumbnailUrls.keys()) {
          if (!listedIds.has(id)) {
            releaseThumbnail(id);
          }
        }
        return listed.map((picture) =>
          toSnapshot(picture, byId.get(picture.id)),
        );
      },
    ),
  async create() {
    const id = createId();
    const now = Date.now();
    const picture: PictureRecord = {
      id,
      createdAt: now,
      changedAt: now,
      deletedAt: null,
      link: null,
      isPinned: false,
      shapes: null,
    };
    await runTransaction(["pictures"], "readwrite", (transaction) =>
      getResult(transaction.objectStore("pictures").add(picture)),
    );
    navigator.storage
      ?.persist?.()
      .catch((error) =>
        console.error("Failed to request the permanent storage:", error),
      );
    return id;
  },
  readShapes: (id) =>
    runTransaction(["pictures"], "readonly", async (transaction) => {
      const { shapes, revision } = await readPicture(transaction, id);
      return { shapes: shapes ?? [], revision: revision ?? null };
    }),
  async readImage(id, name) {
    const record = await runTransaction(["images"], "readonly", (transaction) =>
      getResult<ImageRecord | undefined>(
        transaction.objectStore("images").get([id, name]),
      ),
    );
    if (!record) {
      throw new Error(
        getTranslator().t("The image of the picture is not found"),
      );
    }
    return record.image;
  },
  async saveImage(id, image) {
    const name = `${createId()}.${getExtension(image.type)}`;
    const record: ImageRecord = { id, name, image };
    return runTransaction(
      ["pictures", "images"],
      "readwrite",
      async (transaction) => {
        const owner = await getResult(
          transaction.objectStore("pictures").getKey(id),
        );
        if (owner === undefined) {
          return null;
        }
        await getResult(transaction.objectStore("images").add(record));
        return name;
      },
    );
  },
  saveShapes,
  async saveThumbnail(id, picture) {
    const snapshot = await runTransaction(
      ["pictures", "thumbnails"],
      "readwrite",
      async (transaction) => {
        const record: ThumbnailRecord = {
          id,
          version: createId(),
          image: new Blob([picture], { type: "image/png" }),
        };
        const owner: PictureRecord | undefined = await getResult(
          transaction.objectStore("pictures").get(id),
        );
        if (!owner || owner.deletedAt !== null) {
          return null;
        }
        transaction.objectStore("thumbnails").put(record);
        return toSnapshot(owner, record);
      },
    );
    if (snapshot) {
      announceChange(id);
    }
    return snapshot;
  },
  setLink: (id, { link, expiresAt }) =>
    changePicture(id, { link, linkExpiresAt: expiresAt }),
  setPinned: (id, isPinned) => changePicture(id, { isPinned }),
  async remove(id) {
    await changePicture(id, { deletedAt: Date.now() });
    deletedIds.add(id);
  },
  async restore(id) {
    const snapshot = await changePicture(id, { deletedAt: null });
    deletedIds.delete(id);
    return snapshot;
  },
  async purge() {
    await erase(
      ({ id, deletedAt }) => deletedAt !== null && deletedIds.has(id),
    );
    deletedIds.clear();
  },
  async clean(openId) {
    const context = { now: Date.now(), retention: readRetention(), openId };
    await erase((picture) => isExpired(picture, context));
  },
  getRetention: async () => readRetention(),
  async setRetention(days) {
    localStorage.setItem(RETENTION_KEY, days === null ? FOREVER : String(days));
  },
  watchChanges,
};
