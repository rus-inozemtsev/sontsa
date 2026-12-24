/**
 * @see https://v2.tauri.app/develop/calling-rust/#accessing-raw-request
 * @see https://v2.tauri.app/reference/javascript/api/namespacecore/#convertfilesrc
 */
import { convertFileSrc, invoke } from "@tauri-apps/api/core";
import type { Snapshot, SnapshotStorage } from "@/editor/host";
import {
  getExtension,
  getMediaType,
  type StoredShape,
} from "@/editor/storedShapes";

/** Description of a saved picture from the native part of the app. The version of the thumbnail changes with its file. */
type NativeSnapshot = Omit<Snapshot, "thumbnailUrl"> & {
  thumbnail: { path: string; version: number } | null;
};

/** Replaces the path of the thumbnail with its address. */
function toSnapshot({ thumbnail, ...snapshot }: NativeSnapshot): Snapshot {
  return {
    ...snapshot,
    thumbnailUrl:
      thumbnail && `${convertFileSrc(thumbnail.path)}?${thumbnail.version}`,
  };
}

/** Calls a native command that returns the description of a picture. */
async function change(command: string, parameters: Record<string, unknown>) {
  return toSnapshot(await invoke<NativeSnapshot>(command, parameters));
}

/** Keeps the pictures in the folders of the app. */
export const fileStorage: SnapshotStorage = {
  async list() {
    return (await invoke<NativeSnapshot[]>("list_snapshots")).map(toSnapshot);
  },
  create: () => invoke<string>("create_snapshot"),
  async readShapes(id) {
    const shapes = await invoke<StoredShape[]>("read_snapshot", { id });
    return { shapes, revision: null };
  },
  async readImage(id, name) {
    const image = await invoke<ArrayBuffer>("read_snapshot_image", {
      id,
      name,
    });
    return new Blob([image], { type: getMediaType(name) });
  },
  async saveImage(id, image) {
    return invoke<string>("save_snapshot_image", await image.arrayBuffer(), {
      headers: {
        "snapshot-id": id,
        "image-extension": getExtension(image.type),
      },
    });
  },
  async saveShapes(id, { shapes }) {
    const snapshot = await change("save_snapshot", { id, shapes });
    return { snapshot, revision: null };
  },
  async saveThumbnail(id, picture) {
    return toSnapshot(
      await invoke<NativeSnapshot>("save_snapshot_thumbnail", picture, {
        headers: { "snapshot-id": id },
      }),
    );
  },
  setLink: (id, { link, expiresAt }) =>
    change("set_snapshot_link", { id, link, expiresAt }),
  setPinned: (id, isPinned) => change("set_snapshot_pinned", { id, isPinned }),
  remove: (id) => invoke("delete_snapshot", { id }),
  restore: (id) => change("restore_snapshot", { id }),
  purge: () => invoke("purge_snapshots"),
  clean: (openId) => invoke("clean_snapshots", { openId }),
  getRetention: () => invoke<number | null>("get_snapshot_retention"),
  setRetention: (days) => invoke("set_snapshot_retention", { days }),
  watchChanges: () => () => {},
};
