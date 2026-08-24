import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ParticleBackground } from "./ParticleBackground";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useTranslation } from "../i18n";

export const Layout = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const { t } = useTranslation();

  const navItems = [
    { path: "/", label: t("nav.arcade"), icon: "🎮" },
    { path: "/projects", label: t("nav.projects"), icon: "📁" },
    { path: "/profile", label: t("nav.profile"), icon: "👤" }
  ];

  return (
    <div className="min-h-screen text-slate-900 dark:text-white relative overflow-x-hidden flex flex-col transition-colors duration-300">
      <ParticleBackground />
      <header className="sticky top-0 z-20 border-b border-slate-200 dark:border-white/10 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl shadow-sm dark:shadow-lg transition-colors duration-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-6 py-2.5 sm:py-3.5">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-base sm:text-xl font-black tracking-wide flex-shrink-0">
            <span className="grid h-7 w-7 sm:h-8 sm:w-8 place-items-center rounded-xl bg-gradient-to-br from-cyan-400 to-purple-500 text-slate-950 font-black shadow-md text-xs sm:text-sm">
              G
            </span>
            <span className="bg-gradient-to-r from-slate-900 via-indigo-900 to-cyan-600 dark:from-white dark:via-slate-200 dark:to-cyan-300 bg-clip-text text-transparent">
              GameSpace
            </span>
          </Link>

          {/* Navigation Pill */}
          <nav className="flex items-center gap-1 rounded-full border border-slate-200 dark:border-white/10 bg-slate-100/90 dark:bg-white/5 p-1 text-xs sm:text-sm shadow-inner transition-colors duration-300">
            {navItems.map((item) => {
              const isActive =
                item.path === "/"
                  ? location.pathname === "/" || location.pathname.startsWith("/games")
                  : location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-1 rounded-full px-2.5 sm:px-4 py-1 sm:py-1.5 transition font-semibold text-xs sm:text-sm ${
                    isActive
                      ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md font-bold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white"
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action Tools: Language Switcher & Theme Toggle */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-3 sm:px-6 py-4 sm:py-8 flex-1">{children}</main>
    </div>
  );
};
