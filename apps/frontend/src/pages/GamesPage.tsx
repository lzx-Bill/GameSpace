import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Layout } from "../shared/components/Layout";
import { getAllGames, getGamePath } from "../features/games/registry";
import { useTranslation } from "../shared/i18n";

export const GamesPage = () => {
  const navigate = useNavigate();
  const { t, getLocalizedManifest } = useTranslation();
  const rawGames = getAllGames();
  const games = rawGames.map((game) => getLocalizedManifest(game));

  const availableCount = games.filter((g) => g.isAvailable).length;

  const getDifficultyLabel = (diff: string) => {
    switch (diff) {
      case "EASY":
        return t("difficulty.EASY");
      case "MEDIUM":
        return t("difficulty.MEDIUM");
      case "HARD":
        return t("difficulty.HARD");
      default:
        return diff;
    }
  };

  return (
    <Layout>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        {/* Hero Banner */}
        <section className="relative mb-10 overflow-hidden rounded-3xl border border-cyan-500/20 bg-white/80 dark:bg-slate-950/70 px-6 py-10 sm:py-12 shadow-lg dark:shadow-[0_0_80px_rgba(34,211,238,0.12)] sm:px-10 transition-colors">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-purple-500/10 dark:bg-purple-500/20 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
          
          <div className="absolute right-10 top-1/2 hidden -translate-y-1/2 rotate-3 grid-cols-3 gap-3 lg:grid" aria-hidden="true">
            <div className="grid h-20 w-20 place-items-center rounded-3xl border border-cyan-300/30 bg-cyan-500/10 text-4xl shadow-md">🐍</div>
            <div className="mt-4 grid h-20 w-20 place-items-center rounded-3xl border border-purple-300/30 bg-purple-500/10 text-4xl shadow-md">🧱</div>
            <div className="mt-8 grid h-20 w-20 place-items-center rounded-3xl border border-amber-300/30 bg-amber-500/10 text-4xl shadow-md">🔢</div>
            <div className="grid h-20 w-20 place-items-center rounded-3xl border border-emerald-300/30 bg-emerald-500/10 text-4xl shadow-md">🐦</div>
            <div className="mt-4 grid h-20 w-20 place-items-center rounded-3xl border border-pink-300/30 bg-pink-500/10 text-4xl shadow-md">🎹</div>
            <div className="mt-8 grid h-20 w-20 place-items-center rounded-3xl border border-yellow-300/30 bg-yellow-500/10 text-4xl shadow-md">🟡</div>
          </div>

          <div className="relative max-w-3xl">
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.25em] text-cyan-600 dark:text-cyan-300">
              {t("gamesPage.heroBadge")}
            </span>
            <h1 className="mt-5 text-4xl font-black leading-tight text-slate-900 dark:text-white sm:text-6xl">
              {t("gamesPage.heroTitlePrefix")}
              <span className="bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 dark:from-cyan-300 dark:to-purple-400 bg-clip-text text-transparent">
                {t("gamesPage.heroTitleHighlight")}
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg">
              {t("gamesPage.heroDesc")}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={() => navigate("/games/snake")}
                className="rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3.5 font-black text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:scale-105 active:scale-95"
              >
                {t("gamesPage.playNow")}
              </button>
              <a
                href="https://github.com/lzx-Bill/GameSpace"
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 px-6 py-3.5 font-bold text-slate-800 dark:text-white transition hover:bg-slate-100 dark:hover:bg-white/10"
              >
                {t("gamesPage.viewSource")}
              </a>
            </div>
          </div>
        </section>

        {/* Section Header */}
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-purple-600 dark:text-purple-300">
              {t("gamesPage.sectionCategory")}
            </p>
            <h2 className="mt-1 text-3xl font-black text-slate-900 dark:text-white">
              {t("gamesPage.sectionTitle")}
            </h2>
          </div>
          <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs sm:text-sm font-bold text-cyan-700 dark:text-cyan-300">
            {t("gamesPage.availableCount", { count: availableCount })}
          </span>
        </div>

        {/* 游戏网格 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {games.map((game, index) => (
            <motion.button
              type="button"
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -6, scale: 1.02 }}
              onClick={() => navigate(getGamePath(game.id))}
              disabled={!game.isAvailable}
              className={`
                relative rounded-3xl overflow-hidden
                border-2 text-left transition-all duration-300
                ${
                  game.isAvailable
                    ? "border-slate-200 dark:border-cyan-500/30 bg-white/90 dark:bg-gradient-to-br dark:from-slate-800/80 dark:to-slate-900/80 hover:border-cyan-500 hover:shadow-xl dark:hover:shadow-[0_0_40px_rgba(0,255,255,0.3)] cursor-pointer"
                    : "border-slate-200 dark:border-slate-700/30 bg-slate-100 dark:bg-slate-800/30 cursor-not-allowed opacity-60"
                }
              `}
            >
              {/* 游戏图标背景 */}
              <div className="absolute top-0 right-0 text-9xl opacity-5 select-none pointer-events-none">
                {game.icon}
              </div>

              <div className="relative p-6">
                {/* 游戏头部 */}
                <div className="flex items-start justify-between mb-4">
                  <div className="text-5xl">{game.icon}</div>
                  <div className="flex flex-col gap-2 items-end">
                    {/* 难度标签 */}
                    <span
                      className={`
                      px-3 py-0.5 rounded-full text-[11px] font-bold uppercase
                      ${game.difficulty === "EASY" ? "bg-green-500/15 text-green-700 dark:text-green-300 border border-green-500/30" : ""}
                      ${game.difficulty === "MEDIUM" ? "bg-amber-500/15 text-amber-700 dark:text-yellow-300 border border-amber-500/30" : ""}
                      ${game.difficulty === "HARD" ? "bg-red-500/15 text-red-700 dark:text-red-300 border border-red-500/30" : ""}
                    `}
                    >
                      {getDifficultyLabel(game.difficulty)}
                    </span>
                    {/* 分类标签 */}
                    <span className="px-3 py-0.5 rounded-full text-[11px] font-bold bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                      {game.category}
                    </span>
                  </div>
                </div>

                {/* 游戏信息 */}
                <h3 className="text-2xl font-black text-slate-900 dark:text-cyan-400 mb-2">
                  {game.name}
                </h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-5 min-h-[40px] line-clamp-2">
                  {game.description}
                </p>

                {/* 底部按钮 */}
                {game.isAvailable ? (
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-sm rounded-xl shadow-md transition-all"
                  >
                    <span>{t("gamesPage.playButton")}</span>
                    <span>→</span>
                  </motion.div>
                ) : (
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-200 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400 text-sm font-semibold rounded-xl">
                    <span>{t("gamesPage.comingSoon")}</span>
                  </div>
                )}
              </div>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </Layout>
  );
};
