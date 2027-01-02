/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/LanguagePreferenceSync.tsx
 * Change it there, then sync it to every site.
 */
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

/**
 * Applies the visitor's saved language after the page has hydrated.
 *
 * Pages are prerendered in English, so i18next must start in English: reading the saved language
 * during start-up makes React's first render disagree with the HTML (errors #418, #423 and #425).
 * An effect runs after that first render, so switching here is safe. It also keeps
 * `<html lang>` in step with the language shown.
 */
const LanguagePreferenceSync = () => {
  const { i18n } = useTranslation();

  useEffect(() => {
    const setHtmlLang = (language: string) => {
      document.documentElement.lang = language;
    };
    i18n.on("languageChanged", setHtmlLang);
    try {
      const saved = localStorage.getItem("language");
      if (saved && saved !== i18n.language) void i18n.changeLanguage(saved);
    } catch {
      // localStorage can throw in private mode or with cookies blocked.
    }
    return () => i18n.off("languageChanged", setHtmlLang);
  }, [i18n]);

  return null;
};

export default LanguagePreferenceSync;
