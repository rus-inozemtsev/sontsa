/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { User } from "lucide-react";
import { getInitials } from "@/editor/desktop/initials";

/** Renders a circle with the initials of the user, or an empty one if there is no user. */
export function Avatar({ name }: { name: string | null }) {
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
  return (
    <span aria-hidden="true" className="ui-avatar ui-avatar-own">
      {getInitials(name)}
    </span>
  );
}
