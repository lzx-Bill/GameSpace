import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Layout } from "../shared/components/Layout";
import { getAllGames, getGamePath } from "../features/games/registry";

export const GamesPage = () => {
  const navigate = useNavigate();
  const games = getAllGames();

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <section className="relative mb-10 overflow-hidden rounded-3xl border border-cyan-400/20 bg-slate-950/70 px-6 py-12 shadow-[0_0_80px_rgba(34,211,238,0.12)] sm:px-10">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-purple-500/20 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="absolute right-10 top-1/2 hidden -translate-y-1/2 rotate-3 grid-cols-3 gap-3 lg:grid" aria-hidden="true">
            <div className="grid h-20 w-20 place-items-center rounded-3xl border border-cyan-300/20 bg-cyan-300/10 text-4xl shadow-[0_0_40px_rgba(34,211,238,0.12)]">🐍</div>
            <div className="mt-4 grid h-20 w-20 place-items-center rounded-3xl border border-purple-300/20 bg-purple-300/10 text-4xl shadow-[0_0_40px_rgba(168,85,247,0.12)]">🧱</div>
            <div className="mt-8 grid h-20 w-20 place-items-center rounded-3xl border border-amber-300/20 bg-amber-300/10 text-4xl shadow-[0_0_40px_rgba(245,158,11,0.12)]">🔢</div>
            <div className="grid h-20 w-20 place-items-center rounded-3xl border border-emerald-300/20 bg-emerald-300/10 text-4xl shadow-[0_0_40px_rgba(16,185,129,0.12)]">🐦</div>
            <div className="mt-4 grid h-20 w-20 place-items-center rounded-3xl border border-pink-300/20 bg-pink-300/10 text-4xl shadow-[0_0_40px_rgba(236,72,153,0.12)]">🎹</div>
            <div className="mt-8 grid h-20 w-20 place-items-center rounded-3xl border border-yellow-300/20 bg-yellow-300/10 text-4xl shadow-[0_0_40px_rgba(234,179,8,0.12)]">🟡</div>
          </div>
          <div className="relative max-w-3xl">
            <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">Open-source web arcade</span>
            <h1 className="mt-5 text-4xl font-black leading-tight text-white sm:text-6xl">
              打开浏览器，<span className="bg-gradient-to-r from-cyan-300 to-purple-400 bg-clip-text text-transparent">马上开玩。</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">GameSpace 是一个可扩展的开源网页游戏大厅。游客直接试玩，登录后同步成绩。</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => navigate("/games/snake")} className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-3 font-bold text-slate-950 shadow-[0_0_30px_rgba(34,211,238,0.25)] transition hover:scale-105">立即试玩</button>
              <a href="https://github.com/lzx-Bill/GameSpace" target="_blank" rel="noreferrer" className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 font-bold text-white transition hover:bg-white/10">查看源码 ↗</a>
            </div>
          </div>
        </section>

        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-purple-300">Choose your game</p>
            <h2 className="mt-2 text-3xl font-black text-white">游戏大厅</h2>
          </div>
          <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-300">{games.filter(g => g.isAvailable).length} 款可玩</span>
        </div>

        {/* 游戏网格 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {games.map((game, index) => (
            <motion.button
              type="button"
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8, scale: 1.02 }}
              onClick={() => navigate(getGamePath(game.id))}
              disabled={!game.isAvailable}
              className={`
                relative rounded-2xl overflow-hidden
                border-2 text-left transition-all duration-300
                ${game.isAvailable 
                  ? "border-cyan-500/30 bg-gradient-to-br from-slate-800/70 to-slate-900/70 hover:border-cyan-500 hover:shadow-[0_0_40px_rgba(0,255,255,0.3)] cursor-pointer"
                  : "border-slate-700/30 bg-slate-800/30 cursor-not-allowed opacity-60"
                }
              `}
            >
              {/* 游戏图标背景 */}
              <div className="absolute top-0 right-0 text-9xl opacity-5">
                {game.icon}
              </div>

              <div className="relative p-6">
                {/* 游戏头部 */}
                <div className="flex items-start justify-between mb-4">
                  <div className="text-5xl">{game.icon}</div>
                  <div className="flex flex-col gap-2">
                    {/* 难度标签 */}
                    <span className={`
                      px-3 py-1 rounded-full text-xs font-medium
                      ${game.difficulty === "EASY" ? "bg-green-500/20 text-green-300 border border-green-500/30" : ""}
                      ${game.difficulty === "MEDIUM" ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30" : ""}
                      ${game.difficulty === "HARD" ? "bg-red-500/20 text-red-300 border border-red-500/30" : ""}
                    `}>
                      {game.difficulty === "EASY" && "简单"}
                      {game.difficulty === "MEDIUM" && "中等"}
                      {game.difficulty === "HARD" && "困难"}
                    </span>
                    {/* 分类标签 */}
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      {game.category}
                    </span>
                  </div>
                </div>

                {/* 游戏信息 */}
                <h3 className="text-2xl font-bold text-cyan-400 mb-2">
                  {game.name}
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed mb-4">
                  {game.description}
                </p>

                {/* 底部按钮 */}
                {game.isAvailable ? (
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold rounded-lg shadow-[0_0_20px_rgba(0,255,255,0.3)] hover:shadow-[0_0_30px_rgba(0,255,255,0.5)] transition-all"
                  >
                    <span>开始游戏</span>
                    <span>→</span>
                  </motion.div>
                ) : (
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-700/50 text-slate-400 font-medium rounded-lg">
                    <span>🔒 即将开放</span>
                  </div>
                )}
              </div>
            </motion.button>
          ))}
        </div>

        {/* 提示信息 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 rounded-xl border border-cyan-500/30 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10 p-6"
        >
          <h3 className="text-cyan-400 font-bold text-lg mb-3">💡 游戏说明</h3>
          <ul className="space-y-2 text-slate-300 text-sm">
            <li>✅ 点击游戏卡片即可进入游戏</li>
            <li>🎯 每款游戏都有独特的玩法和挑战</li>
            <li>👤 游客直接试玩，登录后自动保存游戏成绩</li>
            <li>🚀 更多游戏正在开发中，敬请期待</li>
          </ul>
        </motion.div>
      </motion.div>
    </Layout>
  );
};
