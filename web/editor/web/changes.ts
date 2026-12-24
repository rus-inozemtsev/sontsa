/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event
 */
import type { ChangeListener } from "@/editor/host";

/** Name of the channel between the tabs. */
const CHANNEL_NAME = "sontsa-pictures";

/** Channel between the tabs. It is opened at the first use. */
let channel: BroadcastChannel | null = null;

/** Returns the open channel. */
function getChannel() {
  channel ??= new BroadcastChannel(CHANNEL_NAME);
  return channel;
}

/** Tells the other tabs that a picture has changed, or that any picture could change if there is no id. */
export function announceChange(id: string | null) {
  getChannel().postMessage(id);
}

/**
 * Reports the changes of the other tabs.
 *
 * - another tab announces a change — passes its id
 * - the page is shown again — reports that any picture could change
 * - returns the function that stops it
 */
export function watchChanges(listener: ChangeListener) {
  const current = getChannel();
  const onMessage = ({ data }: MessageEvent<string | null>) => listener(data);
  const onVisibilityChange = () => {
    if (document.visibilityState === "visible") {
      listener(null);
    }
  };
  current.addEventListener("message", onMessage);
  document.addEventListener("visibilitychange", onVisibilityChange);
  return () => {
    current.removeEventListener("message", onMessage);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}
