import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useTetrisGameStore, stopGameLoop, updateGameLoopSpeed } from "../stores";
import { TetrisCanvas } from "./TetrisCanvas";
import { GameStats } from "./GameStats";
import { GameControls } from "./GameControls";
import { GameSettings } from "./GameSettings";
import { GameOverModal } from "./GameOverModal";
import { Difficulty } from "../types";
import { useGameScoreSync } from "../../framework";
import { tetrisManifest } from "../manifest";

export const TetrisGame: React.FC = () => {
  const navigate = useNavigate();
  const {
    startGame,
    pauseGame,
    resumeGame,
    movePiece,
    rotatePiece,
    softDrop,
    hardDrop,
    holdPiece,
    resetGame,
    setDifficulty,
    gameOver,
    isPaused,
    isPlaying,
    dropSpeed,
    score,
    level,
    lines,
    totalPieces,
    maxCombo,
    tSpins
  } = useTetrisGameStore();

  const { syncScore, isSaving, lastSyncResult } = useGameScoreSync(tetrisManifest);
  const [startTime, setStartTime] = useState<number | null>(null);

  const [showSettings, setShowSettings] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);

  useEffect(() => {
    if (isPlaying && !isPaused && !gameOver) {
      updateGameLoopSpeed(dropSpeed);
    } else {
      stopGameLoop();
    }

    return () => {
      stopGameLoop();
    };
  }, [isPlaying, isPaused, gameOver, dropSpeed]);

  useEffect(() => {
    if (gameOver) {
      setShowGameOver(true);
      stopGameLoop();
      const duration = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
      syncScore({
        score,
        duration,
        extraData: { level, lines, totalPieces, maxCombo, tSpins }
      }).catch(console.error);
    }
  }, [gameOver]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isPlaying || gameOver) return;

      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          movePiece(-1);
          break;
        case "ArrowRight":
          e.preventDefault();
          movePiece(1);
          break;
        case "ArrowDown":
          e.preventDefault();
          softDrop();
          break;
        case "ArrowUp":
          e.preventDefault();
          rotatePiece();
          break;
        case " ":
          e.preventDefault();
          hardDrop();
          break;
        case "Shift":
          e.preventDefault();
          holdPiece();
          break;
        case "p":
        case "P":
          e.preventDefault();
          if (isPaused) {
            resumeGame();
          } else {
            pauseGame();
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, [isPlaying, gameOver, isPaused, movePiece, rotatePiece, softDrop, hardDrop, holdPiece, pauseGame, resumeGame]);

  const handleStartGame = () => {
    resetGame();
    startGame();
    setStartTime(Date.now());
    setShowGameOver(false);
  };

  const handleRestart = () => {
    handleStartGame();
  };

  const handleSettingsChange = (difficulty: Difficulty) => {
    setDifficulty(difficulty);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-start justify-center p-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl w-full"
      >
        <div className="flex justify-between items-center mb-6">
          <div className="text-left">
            <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-600 mb-1">
              🧱 俄罗斯方块
            </h1>
            <p className="text-gray-300 text-sm">TETRIS · 游客可直接畅玩</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/games")}
            className="px-6 py-2 bg-slate-700/50 hover:bg-slate-600/50 text-white rounded-lg border border-purple-500/30 backdrop-blur-sm transition-all"
          >
            返回
          </motion.button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <div className="flex justify-center mb-6">
              <TetrisCanvas boardWidth={10} boardHeight={20} />
            </div>

            <div className="flex justify-center gap-4">
              {!isPlaying ? (
                <button
                  onClick={handleStartGame}
                  className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold rounded-lg hover:from-cyan-600 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg"
                >
                  开始游戏
                </button>
              ) : (
                <>
                  <button
                    onClick={() => setShowSettings(true)}
                    className="px-6 py-3 bg-gray-700 text-white font-bold rounded-lg hover:bg-gray-600 transition-all"
                  >
                    设置
                  </button>
                  <button
                    onClick={handleRestart}
                    className="px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-all"
                  >
                    重新开始
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <GameStats />
            <GameControls />
          </div>
        </div>

        {isPaused && isPlaying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
          >
            <div className="text-center">
              <h2 className="text-4xl font-bold text-white mb-4">游戏暂停</h2>
              <p className="text-gray-300 mb-6">按 P 键继续游戏</p>
              <button
                onClick={resumeGame}
                className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold rounded-lg hover:from-cyan-600 hover:to-purple-700 transition-all"
              >
                继续游戏
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>

      <GameSettings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onSettingsChange={handleSettingsChange}
      />

      <GameOverModal
        isOpen={showGameOver}
        onClose={() => setShowGameOver(false)}
        onRestart={handleRestart}
        score={score}
        syncResult={lastSyncResult}
        isSavingScore={isSaving}
      />
    </div>
  );
};
