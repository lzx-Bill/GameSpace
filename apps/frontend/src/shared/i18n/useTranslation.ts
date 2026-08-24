import { useCallback } from "react";
import { useI18nStore } from "./i18nStore";
import { supportedLocales } from "./locales";
import { SupportedLocale, TranslationKey } from "./types";
import { GameManifest } from "../../features/games/framework/types";

const CATEGORY_MAP: Record<string, string> = {
  "街机": "arcade",
  "益智": "puzzle",
  "动作": "action",
  "音乐": "music",
  "arcade": "arcade",
  "puzzle": "puzzle",
  "action": "action",
  "music": "music"
};

export const useTranslation = () => {
  const locale = useI18nStore((state) => state.locale);
  const setLocale = useI18nStore((state) => state.setLocale);
  const t = useI18nStore((state) => state.t);

  /**
   * 针对 GameManifest 动态获取多语言游戏信息与操作指南
   */
  const getLocalizedManifest = useCallback(
    (manifest: GameManifest): GameManifest => {
      const gameKey = `games.${manifest.id}` as const;
      
      const localizedName = t(`${gameKey}.name`, undefined, manifest.name);
      const localizedDesc = t(`${gameKey}.description`, undefined, manifest.description);
      
      const catKey = CATEGORY_MAP[manifest.category] || manifest.category.toLowerCase();
      const localizedCat = t(`categories.${catKey}`, undefined, manifest.category);

      const localizedControls = manifest.controls.map((ctrl) => ({
        ...ctrl,
        label: t(`controlsGuide.${ctrl.label}`, undefined, ctrl.label),
        description: ctrl.description
          ? t(`controlsGuide.${ctrl.description}`, undefined, ctrl.description)
          : undefined
      }));

      return {
        ...manifest,
        name: localizedName,
        description: localizedDesc,
        category: localizedCat,
        controls: localizedControls
      };
    },
    [t]
  );

  return {
    t,
    locale,
    setLocale,
    locales: supportedLocales,
    getLocalizedManifest
  };
};
