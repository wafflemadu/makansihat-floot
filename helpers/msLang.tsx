// Bahasa Melayu / English. BM is the default; every screen re-renders when it changes.
import { useEffect, useState } from "react";
import { readLocal, writeLocal, LANG_KEY } from "./msLocal";

export type Lang = "ms" | "en";
const EVENT = "makansihat-lang";

export function getLang(): Lang {
  return readLocal<Lang>(LANG_KEY, "ms");
}

export function setLang(l: Lang) {
  writeLocal(LANG_KEY, l);
  try {
    window.dispatchEvent(new CustomEvent(EVENT));
  } catch {
    // no window events: the next page load picks it up
  }
}

export function useLang(): Lang {
  const [lang, set] = useState<Lang>(getLang());
  useEffect(() => {
    const on = () => set(getLang());
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return lang;
}
export const msLang = { getLang, setLang };
