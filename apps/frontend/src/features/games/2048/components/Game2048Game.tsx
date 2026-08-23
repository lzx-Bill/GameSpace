import React, { useEffect } from "react";
import { GameContainer, useGameScoreSync } from "../../framework";
import { game2048Manifest } from "../manifest";
import { useGame2048Store } from "../stores/useGame2048Store";

export const Game2048Game: React.FC = () => {
  const {
    score,
    highScore,
    isGameOver,
    isPaused,
    moves,
    startTime,
    startGame,
    togglePause,
    resetGame,
    addScore,
    setGameOver
  } = useGame2048Store();

  const { syncScore, isSaving, lastSyncResult } = useGameScoreSync(game2048Manifest);

  useEffect(() => {
    startGame();
  }, []);

  // 监听游戏结束并自动同步成绩
  useEffect(() => {
    if (isGameOver) {
      const duration = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
      syncScore({
        score,
        duration,
        extraData: { moves }
      }).catch(console.error);
    }
  }, [isGameOver]);

  return (
    <GameContainer
      manifest={game2048Manifest}
      score={score}
      highScore={highScore}
      isGameOver={isGameOver}
      isPaused={isPaused}
      onPauseToggle={togglePause}
      onRestart={resetGame}
      syncResult={lastSyncResult}
      isSavingScore={isSaving}
      statsElements={
        <div className="flex justify-between items-center text-xs">
          <span className="text-white/60">有效操作步数:</span>
          <span className="font-bold text-cyan-300">{moves}</span>
        </div>
      }
    >
      {/* 游戏核心画布或棋盘视图 */}
      <div className="w-[340px] h-[340px] sm:w-[400px] sm:h-[400px] rounded-2xl border-2 border-cyan-500/30 bg-slate-900/90 shadow-[0_0_40px_rgba(0,255,255,0.15)] flex flex-col items-center justify-center p-6 text-center">
        <div className="text-6xl mb-4 animate-bounce">🔢</div>
        <h3 className="text-xl font-bold text-white mb-2">2048 核心画板</h3>
        <p className="text-xs text-white/50 mb-6 max-w-xs">
          游戏框架已自动就绪（包含统一Header、暂停遮罩、云端成绩自动同步）。在当前组件实现你的核心渲染与物理更新循环即可！
        </p>

        <div className="flex gap-3">
          <button
            onClick={() => addScore(100)}
            disabled={isGameOver || isPaused}
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-sm transition"
          >
            +100 分 (模拟得分)
          </button>
          <button
            onClick={setGameOver}
            disabled={isGameOver}
            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 font-bold rounded-xl text-sm transition"
          >
            模拟结算
          </button>
        </div>
      </div>
    </GameContainer>
  );
};
