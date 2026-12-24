/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/kbd
 */

type KeyProps = { isHint?: boolean; children: string };

/** Renders the name of a key or of a keyboard shortcut. A hint is hidden on a touch screen. */
export function Key({ isHint = false, children }: KeyProps) {
  return (
    <kbd className={`ui-key ${isHint ? "pointer-coarse:hidden" : ""}`}>
      {children}
    </kbd>
  );
}
