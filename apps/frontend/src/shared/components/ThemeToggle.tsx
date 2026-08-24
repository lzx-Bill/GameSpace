import React from "react";
import { motion } from "framer-motion";
import { useThemeStore } from "../stores/themeStore";
import { useTranslation } from "../i18n";

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = "" }) => {
  const { theme, toggleTheme } = useThemeStore();
  const { t } = useTranslation();

  const isDark = theme === "dark";

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      whileHover={{ scale: 1.05 }}
      onClick={toggleTheme}
      title={isDark ? t("common.themeLight") : t("common.themeDark")}
      className={`relative flex items-center justify-center p-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-amber-500 dark:text-amber-300 shadow-sm dark:shadow-inner transition-all duration-200 ${className}`}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <motion.div
        key={theme}
        initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="flex items-center justify-center text-base sm:text-lg leading-none"
      >
        {isDark ? "🌙" : "☀️"}
      </motion.div>
    </motion.button>
  );
};
