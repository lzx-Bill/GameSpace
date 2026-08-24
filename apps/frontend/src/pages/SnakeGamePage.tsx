import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ParticleBackground } from "../shared/components/ParticleBackground";
import { ThemeToggle } from "../shared/components/ThemeToggle";
import { LanguageSwitcher } from "../shared/components/LanguageSwitcher";
import { useTranslation } from "../shared/i18n";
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
  const { t } = useTranslation();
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
    const { gridSize, difficulty } = store;
    store.initGame(gridSize, difficulty);
    setShowGameOverToast(false);
  };

  const handleExit = () => {
    navigate("/games");
  };

  return (
    <div className="h-screen bg-slate-50 dark:bg-[#0b0f1a] text-slate-900 dark:text-white relative overflow-hidden flex flex-col transition-colors duration-300">
      <ParticleBackground />

      <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center px-4 sm:px-8 pt-4 sm:pt-6 pb-4 border-b border-slate-200 dark:border-white/10 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl transition-colors"
        >
          <h1 className="text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 dark:from-cyan-400 dark:via-blue-400 dark:to-purple-400">
            🐍 {t("games.snake.name")}
          </h1>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
            <button
              onClick={handleExit}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700/50 dark:hover:bg-slate-600/50 text-slate-900 dark:text-white rounded-xl border border-slate-300 dark:border-cyan-500/30 text-xs sm:text-sm font-bold transition"
            >
              {t("common.back")}
            </button>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {!gameStarted ? (
            <motion.div
              key="settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex items-center justify-center px-4 sm:px-8 pb-6"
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
                {/* 控制说明 */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white/90 dark:bg-slate-800/70 backdrop-blur-sm rounded-2xl p-4 border border-slate-200 dark:border-cyan-500/30 shadow-md dark:shadow-none transition-colors"
                >
                  <h3 className="text-cyan-600 dark:text-cyan-400 font-bold mb-3 text-center text-sm">{t("gameContainer.keyGuide")}</h3>
                  <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">⬆️</span>
                        <div>
                          <div className="font-bold">W / ↑</div>
                          <div className="text-slate-500 dark:text-slate-400">{t("games.snake.controls.up")}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">⬇️</span>
                        <div>
                          <div className="font-bold">S / ↓</div>
                          <div className="text-slate-500 dark:text-slate-400">{t("games.snake.controls.down")}</div>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">⬅️</span>
                        <div>
                          <div className="font-bold">A / ←</div>
                          <div className="text-slate-500 dark:text-slate-400">{t("games.snake.controls.left")}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">➡️</span>
                        <div>
                          <div className="font-bold">D / →</div>
                          <div className="text-slate-500 dark:text-slate-400">{t("games.snake.controls.right")}</div>
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-slate-200 dark:border-slate-700 pt-2 text-center font-bold">
                      ⏸️ {t("games.snake.controls.pause")}
                    </div>
                  </div>
                </motion.div>

                {/* 难度选择 */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 }}
                  className="bg-white/90 dark:bg-slate-800/70 backdrop-blur-sm rounded-2xl p-4 border border-slate-200 dark:border-purple-500/30 shadow-md dark:shadow-none transition-colors"
                >
                  <h3 className="text-purple-600 dark:text-purple-400 font-bold mb-2 text-center text-sm">难度选择</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: Difficulty.EASY, label: t("difficulty.EASY"), color: "green" },
                      { value: Difficulty.MEDIUM, label: t("difficulty.MEDIUM"), color: "yellow" },
                      { value: Difficulty.HARD, label: t("difficulty.HARD"), color: "orange" },
                      { value: Difficulty.EXPERT, label: "专家", color: "red" }
                    ].map(({ value, label, color }) => (
                      <button
                        key={value}
                        onClick={() => {
                          const { gridSize } = store;
                          store.initGame(gridSize, value);
                          setShowGameOverToast(false);
                        }}
                        className={`
                          px-2 py-1.5 rounded-xl font-bold transition-all text-xs
                          ${store.difficulty === value
                            ? color === "green" ? "bg-green-500/20 border-2 border-green-500 text-green-700 dark:text-green-300"
                            : color === "yellow" ? "bg-amber-500/20 border-2 border-amber-500 text-amber-700 dark:text-yellow-300"
                            : color === "orange" ? "bg-orange-500/20 border-2 border-orange-500 text-orange-700 dark:text-orange-300"
                            : "bg-red-500/20 border-2 border-red-500 text-red-700 dark:text-red-300"
                            : "bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-slate-400"
                          }
                        `}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </motion.div>

                {/* 地图尺寸选择 */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white/90 dark:bg-slate-800/70 backdrop-blur-sm rounded-2xl p-4 border border-slate-200 dark:border-emerald-500/30 shadow-md dark:shadow-none transition-colors"
                >
                  <h3 className="text-emerald-600 dark:text-emerald-400 font-bold mb-2 text-center text-sm">地图尺寸</h3>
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
                      className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                      <span>15×15</span>
                      <span>20×20</span>
                      <span>25×25</span>
                      <span>30×30</span>
                    </div>
                    <div className="text-center">
                      <span className="text-emerald-600 dark:text-emerald-300 font-bold text-base">{store.gridSize}×{store.gridSize}</span>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* 中间：游戏画布 */}
              <div className="flex-1 flex items-center justify-center min-w-0 min-h-0">
                <div className="relative" style={{ maxWidth: "100%", maxHeight: "100%" }}>
                  <SnakeCanvas gridSize={store.gridSize} />

                  {/* 游戏结束提示 */}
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

                {/* 控制按钮 */}
                {!store.gameOver && (
                  <div className="space-y-3">
                    <button
                      onClick={store.togglePause}
                      disabled={store.gameOver}
                      className="w-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500 text-amber-700 dark:text-yellow-300 font-bold py-3 px-6 rounded-xl transition"
                    >
                      {store.isPaused ? `▶️ ${t("gameContainer.resume")}` : `⏸️ ${t("gameContainer.pause")}`}
                    </button>
                    <button
                      onClick={handleRestart}
                      className="w-full bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500 text-blue-700 dark:text-blue-300 font-bold py-3 px-6 rounded-xl transition"
                    >
                      🔄 {t("gameContainer.playAgain")}
                    </button>
                    <button
                      onClick={handleExit}
                      className="w-full bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-white font-bold py-3 px-6 rounded-xl transition"
                    >
                      🚪 {t("gameContainer.backToHall")}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
