import { LocaleInfo, SupportedLocale, TranslationDictionary } from "../types";
import { zhCN } from "./zh-CN";
import { enUS } from "./en-US";

export const defaultLocale: SupportedLocale = "zh-CN";

export const supportedLocales: LocaleInfo[] = [
  {
    code: "zh-CN",
    label: "简体中文",
    shortLabel: "中",
    flag: "🇨🇳"
  },
  {
    code: "en-US",
    label: "English",
    shortLabel: "EN",
    flag: "🇺🇸"
  }
];

export const localeDictionaries: Record<SupportedLocale, TranslationDictionary> = {
  "zh-CN": zhCN,
  "en-US": enUS
};
