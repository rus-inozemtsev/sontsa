import type { ComponentType } from "react";
import type { CanvasActions } from "@/editor/canvasTools";
import type { CanvasUpdate } from "@/editor/chat";
import type { Shape } from "@/editor/shapes";
import type { StoredShape } from "@/editor/storedShapes";
import type { Text, Translator } from "@/editor/translator";

/** Description of a saved picture. The address of the thumbnail changes with its content. */
export type Snapshot = {
  id: string;
  createdAt: string;
  link: string | null;
  /** Time when the link stops working, or null if it has no time limit. */
  linkExpiresAt: string | null;
  isPinned: boolean;
  thumbnailUrl: string | null;
};

/** Address of the page with a shared picture and the time when it stops working, or null if it has no time limit. */
export type SharedLink = { link: string; expiresAt: string | null };

/** Shapes of a saved picture and the mark of their version, which changes with each save, or null if only one window saves the pictures. */
export type SavedShapes = { shapes: StoredShape[]; revision: string | null };

/** Receives the id of a picture that another window has changed, or null if any picture could change. */
export type ChangeListener = (id: string | null) => void;

/** Place where the pictures are kept. */
export type SnapshotStorage = {
  list: () => Promise<Snapshot[]>;
  /** Creates an empty picture and returns its id. */
  create: () => Promise<string>;
  readShapes: (id: string) => Promise<SavedShapes>;
  readImage: (id: string, name: string) => Promise<Blob>;
  /** Saves a source image and returns its name, or null if another window has erased the picture. */
  saveImage: (id: string, image: Blob) => Promise<string | null>;
  /** Saves the shapes over the version with the given mark and returns the new mark, or null if another window has changed or deleted the picture. */
  saveShapes: (
    id: string,
    saved: SavedShapes,
  ) => Promise<{ snapshot: Snapshot; revision: string | null } | null>;
  /** Saves the thumbnail, or returns null if another window has erased or deleted the picture. */
  saveThumbnail: (id: string, picture: ArrayBuffer) => Promise<Snapshot | null>;
  setLink: (id: string, shared: SharedLink) => Promise<Snapshot>;
  setPinned: (id: string, isPinned: boolean) => Promise<Snapshot>;
  /** Deletes a picture so that it can be restored. */
  remove: (id: string) => Promise<void>;
  restore: (id: string) => Promise<Snapshot>;
  /** Erases the deleted pictures. */
  purge: () => Promise<void>;
  /** Erases the pictures whose retention period has expired, except for the open one. */
  clean: (openId: string | null) => Promise<void>;
  /** Returns the retention period in days, or null if there is no time limit. */
  getRetention: () => Promise<number | null>;
  setRetention: (days: number | null) => Promise<void>;
  /** Reports the changes of the other windows and returns the function that stops it. */
  watchChanges: (listener: ChangeListener) => () => void;
};

/** App that receives a picture: its name and the action that passes the picture to it and returns the link if there is one. */
export type ShareApp = {
  name: string;
  doneCaption: Text;
  share: (picture: Promise<ArrayBuffer>) => Promise<SharedLink | null>;
};

/** Properties of the button that shows and hides the chat. */
export type ChatToggleProps = { isOpen: boolean; onToggle: () => void };

/** Properties of the chat next to the canvas. */
export type ChatPanelProps = {
  isOpen: boolean;
  /** Receives whether there is a chat that can be shown. */
  onAvailabilityChange: (isAvailable: boolean) => void;
  onOpen: () => void;
  shapes: Shape[];
  getCanvas: () => Promise<CanvasUpdate>;
  actions: CanvasActions;
};

/** Parts of the interface that depend on the environment. */
type HostComponents = {
  /** Buttons above the list that add new pictures. */
  PictureActions: ComponentType<{ isWide: boolean }> | null;
  /** Link in the header next to the actions. */
  HeaderLink: ComponentType | null;
  /** Menu below the list of the pictures. */
  Menu: ComponentType<{ isWide: boolean }>;
  /** Content of the empty canvas. */
  EmptyCanvas: ComponentType;
  Chat: ComponentType<ChatPanelProps> | null;
  /** Last button of the toolbar. */
  ChatToggle: ComponentType<ChatToggleProps> | null;
};

/** Receives the address of a new picture and its number of pixels per screen point if it is known. */
export type PictureListener = (url: string, scale?: number) => Promise<void>;

/** Environment of the editor: the desktop app or the browser. */
export type Host = {
  components: HostComponents;
  /** Tells whether the header of the window lies above the editor. */
  hasWindowHeader: boolean;
  /** Tells whether the captions of the toolbar are translated and can stand next to a link. */
  hasLongToolbar: boolean;
  storage: SnapshotStorage;
  /** Address of the site with the API, empty if the editor is on the same site. */
  apiOrigin: string;
  /** Returns the access token for the API, a new one on request, or null if the user is not signed in or the browser sends a cookie. */
  getAccessToken: (isRenewed: boolean) => Promise<string | null>;
  /** Text that explains how to share a link without a time limit, or null if there is no sign-in. */
  permanentLinkHint: string | null;
  /** Returns the text that tells where the pictures are kept. */
  getStorageHint: (translator: Translator) => string;
  /** Label of the shortcut that starts an empty canvas. */
  newKeys: string;
  isNewShortcut: (event: KeyboardEvent) => boolean;
  /** Passes the pictures that appear outside the canvas to the listener and returns the function that stops it. */
  watchPictures: (listener: PictureListener) => () => void;
  showError: (error: unknown, title?: string) => Promise<void>;
  openUrl: (url: string) => Promise<void>;
  copyText: (text: Promise<string>) => Promise<void>;
  copyPicture: (picture: Promise<ArrayBuffer>) => Promise<void>;
  savePicture: (picture: ArrayBuffer) => Promise<void>;
  /** Passes the picture under the pressed pointer to a drag of the system and returns whether the drag has begun, or null if other apps cannot receive a dragged picture. */
  dragPicture: ((picture: ArrayBuffer) => Promise<boolean>) | null;
  getShareApps: () => Promise<ShareApp[]>;
};

/** Environment that was set at the start. */
let current: Host | null = null;

/** Sets the environment. Runs before the first render of the editor. */
export function setHost(host: Host) {
  current = host;
}

/** Returns the environment. */
export function getHost() {
  if (!current) {
    throw new Error("The environment of the editor is not set");
  }
  return current;
}
