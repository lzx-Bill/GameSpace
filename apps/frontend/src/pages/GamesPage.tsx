import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Layout } from "../shared/components/Layout";
import { games } from "../config/games";

export const GamesPage = () => {
  const navigate = useNavigate();

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
            🎮 游戏大厅
          </h1>
          <span className="rounded-full bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 px-4 py-2 text-sm font-medium text-cyan-300">
            {games.filter(g => g.isAvailable).length} 款游戏
          </span>
        </div>

        {/* 游戏网格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game, index) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8, scale: 1.02 }}
              onClick={() => game.isAvailable && navigate(game.path)}
              className={`
                relative rounded-2xl overflow-hidden
                border-2 transition-all duration-300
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
            </motion.div>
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
            <li>🏆 游戏记录会自动保存，可以查看历史成绩</li>
            <li>🚀 更多游戏正在开发中，敬请期待</li>
          </ul>
        </motion.div>
      </motion.div>
    </Layout>
  );
};
