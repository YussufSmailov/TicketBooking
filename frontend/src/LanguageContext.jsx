import { createContext, useContext, useState } from "react";
import { getLang, setLang } from "./i18n";

const LanguageContext = createContext({ lang: "en", changeLang: () => {} });

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(getLang());

  function changeLang(code) {
    setLang(code);
    setLangState(getLang());
  }

  return (
    <LanguageContext.Provider value={{ lang, changeLang }}>
      {children(lang)}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
