import { create } from "zustand";
import { SupportedLocale, TranslationKey } from "./types";
import { defaultLocale, localeDictionaries } from "./locales";

interface I18nState {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  t: (key: TranslationKey | string, params?: Record<string, string | number>, defaultValue?: string) => string;
}

const STORAGE_KEY = "gamespace_locale";

// 获取初始语言设置（从 localStorage 读取，默认为 zh-CN）
const getInitialLocale = (): SupportedLocale => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "zh-CN" || saved === "en-US") {
      return saved;
    }
  } catch {}
  return defaultLocale;
};

// 递归查找嵌套键值
const getNestedValue = (obj: any, path: string): string | undefined => {
  if (!obj || typeof obj !== "object") return undefined;
  const keys = path.split(".");
  let current = obj;
  for (const k of keys) {
    if (current && typeof current === "object" && k in current) {
      current = current[k];
    } else {
      return undefined;
    }
  }
  return typeof current === "string" ? current : undefined;
};

// 格式化文本插值
const interpolate = (template: string, params?: Record<string, string | number>): string => {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    return key in params ? String(params[key]) : match;
  });
};

export const useI18nStore = create<I18nState>((set, get) => ({
  locale: getInitialLocale(),

  setLocale: (locale: SupportedLocale) => {
    try {
      localStorage.setItem(STORAGE_KEY, locale);
      document.documentElement.setAttribute("lang", locale);
    } catch {}
    set({ locale });
  },

  t: (key: TranslationKey | string, params?: Record<string, string | number>, defaultValue?: string) => {
    const currentLocale = get().locale;
    const currentDict = localeDictionaries[currentLocale] || localeDictionaries[defaultLocale];
    
    // 1. 尝试从当前语言字典获取
    let text = getNestedValue(currentDict, key);

    // 2. 若未命中且不是默认语言，回退至默认中文语言字典
    if (text === undefined && currentLocale !== defaultLocale) {
      text = getNestedValue(localeDictionaries[defaultLocale], key);
    }

    // 3. 若仍未命中，使用 defaultValue 或 key 兜底
    if (text === undefined) {
      text = defaultValue !== undefined ? defaultValue : key;
    }

    // 4. 执行动态参数插值
    return interpolate(text, params);
  }
}));
