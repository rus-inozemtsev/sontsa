"use client";

/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/resolvedOptions
 */
import { useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/ButtonLink";

/** Subscribes to nothing: the time zone is read once. */
const subscribe = () => () => {};

/** Returns the time zone of the visitor. */
const getTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Returns the time zone for the server render. */
const getServerTimeZone = () => "UTC";

type DownloadPictureLinkProps = { url: string; label: string };

/**
 * Renders a link that downloads a shared picture.
 *
 * - gets the time zone of the visitor
 * - passes it to the API, which adds the local upload time to the file name
 */
export function DownloadPictureLink({ url, label }: DownloadPictureLinkProps) {
  const timeZone = useSyncExternalStore(
    subscribe,
    getTimeZone,
    getServerTimeZone,
  );
  const query = new URLSearchParams({ download: "true", timeZone });
  return <ButtonLink href={`${url}?${query}`}>{label}</ButtonLink>;
}
