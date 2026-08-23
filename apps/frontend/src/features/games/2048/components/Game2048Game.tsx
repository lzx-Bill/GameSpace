import React, { useEffect, useRef } from "react";
import { GameContainer, useGameScoreSync } from "../../framework";
import { game2048Manifest } from "../manifest";
import { useGame2048Store, Direction } from "../stores/useGame2048Store";

// 2048 数字颜色与背景风格映射
const TILE_STYLES: Record<number, { bg: string; text: string; shadow: string }> = {
  0: { bg: "bg-slate-800/40", text: "text-transparent", shadow: "" },
  2: { bg: "bg-amber-100 text-slate-900 font-bold", text: "text-slate-900", shadow: "shadow-sm" },
  4: { bg: "bg-amber-200 text-slate-900 font-bold", text: "text-slate-900", shadow: "shadow-sm" },
  8: { bg: "bg-orange-400 text-white font-bold", text: "text-white", shadow: "shadow-md shadow-orange-500/30" },
  16: { bg: "bg-orange-500 text-white font-bold", text: "text-white", shadow: "shadow-md shadow-orange-600/40" },
  32: { bg: "bg-red-500 text-white font-bold", text: "text-white", shadow: "shadow-lg shadow-red-500/50" },
  64: { bg: "bg-red-600 text-white font-black", text: "text-white", shadow: "shadow-lg shadow-red-600/50" },
  128: { bg: "bg-yellow-400 text-slate-950 font-black", text: "text-slate-950", shadow: "shadow-xl shadow-yellow-400/50" },
  256: { bg: "bg-yellow-500 text-slate-950 font-black", text: "text-slate-950", shadow: "shadow-xl shadow-yellow-500/50" },
  512: { bg: "bg-emerald-400 text-slate-950 font-black", text: "text-slate-950", shadow: "shadow-xl shadow-emerald-400/50" },
  1024: { bg: "bg-cyan-400 text-slate-950 font-black", text: "text-slate-950", shadow: "shadow-xl shadow-cyan-400/60" },
  2048: { bg: "bg-gradient-to-br from-purple-500 to-pink-500 text-white font-black animate-pulse", text: "text-white", shadow: "shadow-2xl shadow-purple-500/80" }
};

export const Game2048Game: React.FC = () => {
  const {
    board,
    score,
    highScore,
    isGameOver,
    isWon,
    isPaused,
    moves,
    maxTile,
    startTime,
    startGame,
    move,
    togglePause,
    resetGame
  } = useGame2048Store();

  const { syncScore, isSaving, lastSyncResult } = useGameScoreSync(game2048Manifest);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!board.some((row) => row.some((cell) => cell > 0))) {
      startGame();
    }
  }, []);

  // 监听键盘按键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused) {
        if (e.key === "p" || e.key === "P") {
          togglePause();
        }
        return;
      }

      let dir: Direction | null = null;
      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          dir = "UP";
          break;
        case "ArrowDown":
        case "s":
        case "S":
          dir = "DOWN";
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          dir = "LEFT";
          break;
        case "ArrowRight":
        case "d":
        case "D":
          dir = "RIGHT";
          break;
        case "p":
        case "P":
          togglePause();
          break;
      }

      if (dir) {
        e.preventDefault();
        move(dir);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPaused, move, togglePause]);

  // 触控滑动支持
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) < 30 && Math.abs(dy) < 30) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      move(dx > 0 ? "RIGHT" : "LEFT");
    } else {
      move(dy > 0 ? "DOWN" : "UP");
    }
  };

  // 游戏结束时自动上报战绩
  useEffect(() => {
    if (isGameOver) {
      const duration = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
      syncScore({
        score,
        duration,
        extraData: { moves, maxTile, isWon }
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
          <span className="text-white/60">最大方块 / 步数:</span>
          <span className="font-bold text-amber-300">
            {maxTile} <span className="text-white/40 font-normal">({moves} 步)</span>
          </span>
        </div>
      }
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="flex flex-col items-center select-none"
      >
        {/* 4x4 棋盘主体 */}
        <div className="relative p-4 rounded-3xl bg-slate-900/90 border-2 border-amber-500/30 shadow-[0_0_50px_rgba(245,158,11,0.2)] backdrop-blur-xl">
          <div className="grid grid-cols-4 gap-3 w-[300px] h-[300px] sm:w-[360px] sm:h-[360px]">
            {board.map((row, rIdx) =>
              row.map((cell, cIdx) => {
                const style = TILE_STYLES[cell] || {
                  bg: "bg-purple-600 text-white font-black",
                  text: "text-white",
                  shadow: "shadow-2xl shadow-purple-600/80"
                };

                return (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    className={`rounded-2xl flex items-center justify-center transition-all duration-150 transform ${
                      cell > 0 ? "scale-100" : "scale-95"
                    } ${style.bg} ${style.shadow}`}
                  >
                    {cell > 0 && (
                      <span
                        className={`font-black ${
                          cell >= 1024
                            ? "text-xl sm:text-2xl"
                            : cell >= 128
                            ? "text-2xl sm:text-3xl"
                            : "text-3xl sm:text-4xl"
                        } tracking-tight`}
                      >
                        {cell}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 手机/触控端操作按钮组 */}
        <div className="mt-6 flex flex-col items-center gap-2 sm:hidden">
          <button
            onClick={() => move("UP")}
            className="w-16 h-12 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold flex items-center justify-center border border-white/10"
          >
            ▲
          </button>
          <div className="flex gap-4">
            <button
              onClick={() => move("LEFT")}
              className="w-16 h-12 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold flex items-center justify-center border border-white/10"
            >
              ◀
            </button>
            <button
              onClick={() => move("DOWN")}
              className="w-16 h-12 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold flex items-center justify-center border border-white/10"
            >
              ▼
            </button>
            <button
              onClick={() => move("RIGHT")}
              className="w-16 h-12 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold flex items-center justify-center border border-white/10"
            >
              ▶
            </button>
          </div>
        </div>
      </div>
    </GameContainer>
  );
};
