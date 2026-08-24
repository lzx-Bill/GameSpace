import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ParticleBackground } from "../shared/components/ParticleBackground";
import {
  SnakeCanvas,
  GameSettings,
  GameStats,
  GameOverModal,
  useSnakeGame,
  Difficulty,
  useKeyboardControls,
} from "../features/games/snake";

export const SnakeGamePage = () => {
  const navigate = useNavigate();
  const [gameStarted, setGameStarted] = useState(false);
  const [showGameOverToast, setShowGameOverToast] = useState(false);
  const store = useSnakeGame();
  
  useKeyboardControls();
  
  // 监听游戏结束状态
  useEffect(() => {
    if (gameStarted && store.gameOver && !showGameOverToast) {
      setShowGameOverToast(true);
    }
  }, [gameStarted, store.gameOver, showGameOverToast]);

  const handleStartGame = (gridSize: number, difficulty: Difficulty) => {
    store.initGame(gridSize, difficulty);
    setGameStarted(true);
    setShowGameOverToast(false);
  };

  const handleRestart = () => {
    // 清除上一把的数据，重新初始化游戏
    const { gridSize, difficulty } = store;
    store.initGame(gridSize, difficulty);
    setShowGameOverToast(false);
  };

  const handleExit = () => {
    navigate("/games");
  };

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden flex flex-col">
      <ParticleBackground />
      
      <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center px-8 pt-6 pb-4"
        >
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400">
            🐍 贪吃蛇
          </h1>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleExit}
            className="px-6 py-2 bg-slate-700/50 hover:bg-slate-600/50 text-white rounded-lg border border-cyan-500/30 backdrop-blur-sm transition-all"
          >
            返回
          </motion.button>
        </motion.div>

        <AnimatePresence mode="wait">
          {!gameStarted ? (
            <motion.div
              key="settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex items-center justify-center px-8 pb-6"
            >
              <div className="max-w-md w-full">
                <GameSettings onStart={handleStartGame} />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="game"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 xl:gap-10 px-3 sm:px-8 pb-6 max-w-7xl mx-auto w-full overflow-y-auto lg:overflow-hidden"
            >
              {/* 左侧：控制区域 */}
              <div className="space-y-3 w-full max-w-sm lg:max-w-none lg:w-[280px] flex-shrink-0">
                {/* 控制说明 - 横向布局 */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-3 border border-cyan-500/30"
                >
                  <h3 className="text-cyan-400 font-bold mb-3 text-center text-sm">控制说明</h3>
                  <div className="space-y-2 text-xs text-slate-300">
                    {/* 第一行：向上、向下 */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">⬆️</span>
                        <div>
                          <div>W / ↑</div>
                          <div className="text-slate-400">向上</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">⬇️</span>
                        <div>
                          <div>S / ↓</div>
                          <div className="text-slate-400">向下</div>
                        </div>
                      </div>
                    </div>
                    {/* 第二行：向左、向右 */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">⬅️</span>
                        <div>
                          <div>A / ←</div>
                          <div className="text-slate-400">向左</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">➡️</span>
                        <div>
                          <div>D / →</div>
                          <div className="text-slate-400">向右</div>
                        </div>
                      </div>
                    </div>
                    {/* 第三行：暂停 */}
                    <div className="border-t border-slate-700 pt-2">
                      <div className="flex items-center justify-center gap-1.5">
                        <span className="text-base">⏸️</span>
                        <div>
                          <div>空格 - 暂停/继续</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* 难度选择 */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 }}
                  className="bg-gradient-to-br from-slate-800/70 to-slate-900/70 backdrop-blur-sm rounded-lg p-3 border border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.15)]"
                >
                  <h3 className="text-purple-400 font-bold mb-2 text-center text-sm">难度选择</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: Difficulty.EASY, label: "简单", color: "green" },
                      { value: Difficulty.MEDIUM, label: "中等", color: "yellow" },
                      { value: Difficulty.HARD, label: "困难", color: "orange" },
                      { value: Difficulty.EXPERT, label: "专家", color: "red" }
                    ].map(({ value, label, color }) => (
                      <motion.button
                        key={value}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          const { gridSize } = store;
                          store.initGame(gridSize, value);
                          setShowGameOverToast(false);
                        }}
                        className={`
                          px-2 py-1.5 rounded-lg font-medium transition-all text-xs
                          ${store.difficulty === value
                            ? color === "green" ? "bg-green-500/30 border-2 border-green-500 text-green-300"
                            : color === "yellow" ? "bg-yellow-500/30 border-2 border-yellow-500 text-yellow-300"
                            : color === "orange" ? "bg-orange-500/30 border-2 border-orange-500 text-orange-300"
                            : "bg-red-500/30 border-2 border-red-500 text-red-300"
                            : "bg-slate-700/50 border border-slate-600 text-slate-400 hover:border-slate-500"
                          }
                        `}
                      >
                        {label}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>

                {/* 地图尺寸选择 */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-gradient-to-br from-slate-800/70 to-slate-900/70 backdrop-blur-sm rounded-lg p-3 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                >
                  <h3 className="text-emerald-400 font-bold mb-2 text-center text-sm">地图尺寸</h3>
                  <div className="space-y-2">
                    <input
                      type="range"
                      min="15"
                      max="30"
                      step="5"
                      value={store.gridSize}
                      onChange={(e) => {
                        const newSize = parseInt(e.target.value);
                        const { difficulty } = store;
                        store.initGame(newSize, difficulty);
                        setShowGameOverToast(false);
                      }}
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer
                        [&::-webkit-slider-thumb]:appearance-none
                        [&::-webkit-slider-thumb]:w-4
                        [&::-webkit-slider-thumb]:h-4
                        [&::-webkit-slider-thumb]:rounded-full
                        [&::-webkit-slider-thumb]:bg-emerald-500
                        [&::-webkit-slider-thumb]:cursor-pointer
                        [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(16,185,129,0.6)]
                        [&::-webkit-slider-thumb]:hover:shadow-[0_0_15px_rgba(16,185,129,0.8)]
                        [&::-moz-range-thumb]:w-4
                        [&::-moz-range-thumb]:h-4
                        [&::-moz-range-thumb]:rounded-full
                        [&::-moz-range-thumb]:bg-emerald-500
                        [&::-moz-range-thumb]:border-0
                        [&::-moz-range-thumb]:cursor-pointer
                        [&::-moz-range-thumb]:shadow-[0_0_10px_rgba(16,185,129,0.6)]"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span className={store.gridSize === 15 ? "text-emerald-400 font-bold" : ""}>15×15</span>
                      <span className={store.gridSize === 20 ? "text-emerald-400 font-bold" : ""}>20×20</span>
                      <span className={store.gridSize === 25 ? "text-emerald-400 font-bold" : ""}>25×25</span>
                      <span className={store.gridSize === 30 ? "text-emerald-400 font-bold" : ""}>30×30</span>
                    </div>
                    <div className="text-center">
                      <span className="text-emerald-300 font-bold text-base">{store.gridSize}×{store.gridSize}</span>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* 中间：游戏画布 - 尽可能占满剩余空间 */}
              <div className="flex-1 flex items-center justify-center min-w-0 min-h-0">
                <div className="relative" style={{ maxWidth: '100%', maxHeight: '100%' }}>
                  <SnakeCanvas gridSize={store.gridSize} />
                  
                  {/* 游戏结束提示 - 地图正中央 */}
                  <AnimatePresence>
                    {showGameOverToast && (
                      <GameOverModal
                        endReason={store.endReason}
                        onClose={() => setShowGameOverToast(false)}
                      />
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* 右侧：游戏统计和控制 */}
              <div className="w-full max-w-sm lg:max-w-none lg:w-[320px] flex-shrink-0 space-y-3">
                {/* 游戏统计 */}
                <GameStats
                  score={store.score}
                  foodEaten={store.foodEaten}
                  maxCombo={store.maxCombo}
                  currentCombo={store.currentCombo}
                  length={store.snake.length}
                  moves={store.totalMoves}
                  startTime={store.startTime}
                  gameOver={store.gameOver}
                />

                {/* 控制按钮 - 游戏进行中 */}
                {!store.gameOver && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="space-y-3"
                  >
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={store.togglePause}
                      disabled={store.gameOver}
                      className="w-full bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500 text-yellow-300 font-bold py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {store.isPaused ? "▶️ 继续" : "⏸️ 暂停"}
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleRestart}
                      className="w-full bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500 text-blue-300 font-bold py-3 px-6 rounded-lg transition-all"
                    >
                      🔄 重新开始
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleExit}
                      className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-6 rounded-lg transition-all"
                    >
                      🚪 退出游戏
                    </motion.button>
                  </motion.div>
                )}

                {/* 游戏结束后的控制按钮 */}
                {store.gameOver && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    {/* 游戏结束标识 */}
                    <motion.div
                      initial={{ scale: 0.9 }}
                      animate={{ scale: 1 }}
                      className="bg-gradient-to-r from-red-500/20 to-pink-500/20 border-2 border-red-500 rounded-lg p-4 text-center"
                    >
                      <div className="text-red-400 font-bold text-2xl mb-2">
                        🎮 游戏结束
                      </div>
                      <div className="text-slate-300 text-sm mb-3">
                        {store.endReason === "WALL_COLLISION" && "撞到墙壁"}
                        {store.endReason === "SELF_COLLISION" && "撞到自己"}
                        {store.endReason === "MANUAL_QUIT" && "手动退出"}
                      </div>
                      <div className="text-cyan-400 text-4xl font-bold">
                        {store.score} 分
                      </div>
                    </motion.div>

                    {/* 操作按钮 */}
                    <div className="space-y-3">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleRestart}
                        className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold py-4 px-6 rounded-lg shadow-[0_0_20px_rgba(0,255,255,0.4)] hover:shadow-[0_0_30px_rgba(0,255,255,0.6)] transition-all"
                      >
                        🔄 重新开始
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleExit}
                        className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-4 px-6 rounded-lg transition-all"
                      >
                        🚪 退出游戏
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* 暂停提示 */}
                <AnimatePresence>
                  {store.isPaused && !store.gameOver && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="bg-yellow-500/20 border-2 border-yellow-500 rounded-lg p-4 text-center"
                    >
                      <div className="text-yellow-400 font-bold text-xl">
                        ⏸️ 游戏已暂停
                      </div>
                      <div className="text-yellow-300 text-sm mt-2">
                        按空格键继续
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
