/**
 * @see https://react.dev/reference/react/useEffect
 */
import { useEffect, useState } from "react";
import { Button } from "@/editor/components/ui/button";
import { getHost } from "@/editor/host";
import { type Text, useTranslator } from "@/editor/translator";

/** Retention periods of the pictures in days. No value keeps them without a time limit. */
const PERIODS: { days: number | null; label: Text }[] = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
  { days: null, label: "Forever" },
];

/**
 * Renders the setting of the time during which the pictures are kept.
 *
 * - loads the current period
 * - saves the chosen period and passes the action to the callback that shows its error
 */
export function RetentionField({
  onChange,
}: {
  onChange: (run: () => Promise<void>) => Promise<void>;
}) {
  const { t } = useTranslator();
  const [active, setActive] = useState<number | null>();

  useEffect(() => {
    getHost()
      .storage.getRetention()
      .then(setActive, (error) =>
        console.error("Failed to load the retention period:", error),
      );
  }, []);

  /** Saves the chosen period. */
  async function choose(days: number | null) {
    await getHost().storage.setRetention(days);
    setActive(days);
  }

  return (
    <section>
      <h3>{t("Keep pictures")}</h3>
      <div
        role="group"
        aria-label={t("Keep pictures")}
        className="flex flex-wrap gap-1"
      >
        {PERIODS.map(({ days, label }) => (
          <Button
            key={label}
            variant={days === active ? "selected" : "quiet"}
            aria-pressed={days === active}
            onClick={() => onChange(() => choose(days))}
          >
            {t(label)}
          </Button>
        ))}
      </div>
      <p className="text-muted">
        {t("Counted from the last change. Pinned pictures are always kept.")}
      </p>
    </section>
  );
}
