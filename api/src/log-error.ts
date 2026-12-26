/**
 * @see https://nodejs.org/api/util.html#utilinspectobject-options
 */
import { inspect } from "node:util";

/** Id of a picture. */
const PICTURE_ID = /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi;

/**
 * Writes an error to the log without the ids of pictures.
 *
 * - turns the error with its causes and properties into a text
 * - replaces every id in the text
 * - writes the text after the description of the failed action
 */
export function logError(action: string, error: unknown): void {
  console.error(`${action}: ${inspect(error)}`.replace(PICTURE_ID, "[id]"));
}
