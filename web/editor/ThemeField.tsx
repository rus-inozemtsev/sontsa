import { setTheme, useTheme } from "@/editor/appearance";
import { Button } from "@/editor/components/ui/button";
import { THEMES } from "@/editor/theme";

/** Renders the setting of the color theme. */
export function ThemeField() {
  const activeTheme = useTheme();
  return (
    <section>
      <h3>Theme</h3>
      <div role="group" aria-label="Theme" className="flex flex-wrap gap-1">
        {THEMES.map(({ theme, label }) => (
          <Button
            key={theme}
            variant={theme === activeTheme ? "selected" : "quiet"}
            aria-pressed={theme === activeTheme}
            onClick={() => setTheme(theme)}
          >
            {label}
          </Button>
        ))}
      </div>
    </section>
  );
}
