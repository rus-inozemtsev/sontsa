/**
 * @see https://react.dev/reference/react-dom/components/img
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { useState } from "react";
import { User } from "lucide-react";
import { getInitials } from "@/editor/desktop/initials";

type AvatarProps = {
  name: string | null;
  /** Address of the picture of the user. */
  picture?: string;
};

/**
 * Renders a circle with the picture of the user.
 *
 * - no picture, or it does not load — shows the initials
 * - no user — shows an empty circle
 */
export function Avatar({ name, picture }: AvatarProps) {
  const [failedPicture, setFailedPicture] = useState<string>();
  if (name === null) {
    return (
      <span
        aria-hidden="true"
        className="ui-avatar border border-field bg-transparent text-muted"
      >
        <User className="size-4" />
      </span>
    );
  }
  if (picture && picture !== failedPicture) {
    return (
      <img
        src={picture}
        alt=""
        draggable={false}
        onError={() => setFailedPicture(picture)}
        className="ui-avatar object-cover"
      />
    );
  }
  return (
    <span aria-hidden="true" className="ui-avatar ui-avatar-own">
      {getInitials(name)}
    </span>
  );
}
