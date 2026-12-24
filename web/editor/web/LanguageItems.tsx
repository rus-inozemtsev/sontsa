/**
 * @see https://base-ui.com/react/components/menu#radio-items
 */
import { Menu } from "@base-ui/react/menu";
import { useTranslator } from "@/editor/translator";
import { chooseLanguage, LANGUAGES } from "@/editor/web/language";

/** Renders the row of the menu that changes the language. */
export function LanguageItems() {
  const { t, locale } = useTranslator();
  return (
    <Menu.RadioGroup
      aria-label={t("Language")}
      value={locale}
      onValueChange={chooseLanguage}
      className="flex gap-1"
    >
      {LANGUAGES.map((language) => (
        <Menu.RadioItem
          key={language}
          value={language}
          lang={language}
          className="ui-menu-item w-auto justify-center text-muted outline-none pointer-coarse:min-w-touch data-highlighted:ring-3 data-highlighted:ring-foreground/30 select-none data-checked:text-foreground data-checked:underline data-checked:underline-offset-4 data-highlighted:bg-hover"
        >
          {language}
        </Menu.RadioItem>
      ))}
    </Menu.RadioGroup>
  );
}
