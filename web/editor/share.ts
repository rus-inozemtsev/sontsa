/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/FormData
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch#exceptions
 * @see https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static
 */
import { getHost, type SharedLink } from "@/editor/host";
import { getTranslator, type Text } from "@/editor/translator";

/** Path of the API method that stores pictures. */
const UPLOAD_PATH = "/api/files";

/** Path of the site page that shows a shared picture. */
const VIEW_PATH = "/view";

/** Time limit of an upload, in milliseconds. */
const UPLOAD_TIMEOUT = 60 * 1000;

/** Text of the error that is shown when the API cannot be reached. */
const OFFLINE_MESSAGE: Text =
  "The link needs an internet connection. Check the connection and try again. You can copy or save the picture without it.";

/** Texts of the errors by the status of the answer. */
const REJECTION_MESSAGES: Record<number, Text> = {
  401: "The server does not accept your sign-in. Sign in again and retry. You can copy or save the picture without a link.",
  429: "You have shared too many pictures today. Try again tomorrow. You can copy or save the picture without a link.",
  507: "The server has no space for new pictures. Try again later. You can copy or save the picture without a link.",
};

/** Sends a picture to the API, on behalf of the user if there is an access token. */
async function sendPicture(
  origin: string,
  picture: ArrayBuffer,
  token: string | null,
) {
  const body = new FormData();
  body.append("file", new Blob([picture], { type: "image/png" }), "sontsa.png");
  try {
    return await fetch(`${origin}${UPLOAD_PATH}`, {
      method: "POST",
      headers: token === null ? {} : { authorization: `Bearer ${token}` },
      body,
      signal: AbortSignal.timeout(UPLOAD_TIMEOUT),
    });
  } catch (error) {
    throw new Error(getTranslator().t(OFFLINE_MESSAGE), { cause: error });
  }
}

/**
 * Uploads a PNG picture.
 *
 * - sends the picture to the API
 * - if the API rejects the access token — sends the picture once more with a new one
 * - if there is no connection or the time limit is exceeded — throws an error that explains it
 * - if the API rejects the picture — throws an error
 * - returns the address of the page with the picture and the time when it stops working
 */
export async function uploadPicture(picture: ArrayBuffer): Promise<SharedLink> {
  const { apiOrigin, getAccessToken } = getHost();
  const origin = apiOrigin || window.location.origin;
  const token = await getAccessToken(false);
  let response = await sendPicture(origin, picture, token);
  if (response.status === 401 && token !== null) {
    response = await sendPicture(origin, picture, await getAccessToken(true));
  }
  if (!response.ok) {
    const { t } = getTranslator();
    throw new Error(
      t(
        REJECTION_MESSAGES[response.status] ??
          "The picture cannot be uploaded: {status}",
        { status: response.status },
      ),
    );
  }
  const { id, expiresAt }: { id: string; expiresAt: string | null } =
    await response.json();
  return { link: `${origin}${VIEW_PATH}/${id}`, expiresAt };
}
