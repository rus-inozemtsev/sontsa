type ComingSoonProps = { label: string; className: string };

/** Renders the name of a version of the app that is not released yet. */
export function ComingSoon({ label, className }: ComingSoonProps) {
  return (
    <p
      className={`items-baseline gap-2 rounded-lg border border-foreground/25 px-4 py-2 font-semibold ${className}`}
    >
      {label}
      <span className="text-sm font-normal text-muted">coming soon</span>
    </p>
  );
}
