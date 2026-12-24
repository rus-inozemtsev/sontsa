import { setTheme, useTheme } from "@/editor/appearance";
import { Button } from "@/editor/components/ui/button";
import { THEMES } from "@/editor/theme";
import { useTranslator } from "@/editor/translator";

/** Renders the setting of the color theme. */
export function ThemeField() {
  const { t } = useTranslator();
  const activeTheme = useTheme();
  return (
    <section>
      <h3>{t("Theme")}</h3>
      <div
        role="group"
        aria-label={t("Theme")}
        className="flex flex-wrap gap-1"
      >
        {THEMES.map(({ theme, label }) => (
          <Button
            key={theme}
            variant={theme === activeTheme ? "selected" : "quiet"}
            aria-pressed={theme === activeTheme}
            onClick={() => setTheme(theme)}
          >
            {t(label)}
          </Button>
        ))}
      </div>
    </section>
  );
}
