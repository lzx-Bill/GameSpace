import React, { useEffect, useRef } from "react";
import { GameContainer, useGameScoreSync, VirtualDPad } from "../../framework";
import { game2048Manifest } from "../manifest";
import { useGame2048Store, Direction } from "../stores/useGame2048Store";

// 2048 数字颜色与背景风格映射
const TILE_STYLES: Record<number, { bg: string; text: string; shadow: string }> = {
  0: { bg: "bg-amber-200/40 dark:bg-slate-800/40 border border-amber-300/30 dark:border-white/5", text: "text-transparent", shadow: "" },
  2: { bg: "bg-[#eee4da] text-[#776e65] font-black", text: "text-[#776e65]", shadow: "shadow-sm" },
  4: { bg: "bg-[#ede0c8] text-[#776e65] font-black", text: "text-[#776e65]", shadow: "shadow-sm" },
  8: { bg: "bg-[#f2b179] text-white font-black", text: "text-white", shadow: "shadow-md shadow-orange-500/30" },
  16: { bg: "bg-[#f59563] text-white font-black", text: "text-white", shadow: "shadow-md shadow-orange-600/40" },
  32: { bg: "bg-[#f67c5f] text-white font-black", text: "text-white", shadow: "shadow-lg shadow-red-500/50" },
  64: { bg: "bg-[#f65e3b] text-white font-black", text: "text-white", shadow: "shadow-lg shadow-red-600/50" },
  128: { bg: "bg-[#edcf72] text-white font-black", text: "text-white", shadow: "shadow-xl shadow-yellow-500/50" },
  256: { bg: "bg-[#edcc61] text-white font-black", text: "text-white", shadow: "shadow-xl shadow-yellow-500/50" },
  512: { bg: "bg-[#edc850] text-white font-black", text: "text-white", shadow: "shadow-xl shadow-yellow-500/50" },
  1024: { bg: "bg-[#edc53f] text-white font-black", text: "text-white", shadow: "shadow-xl shadow-yellow-500/60" },
  2048: { bg: "bg-gradient-to-br from-amber-500 to-pink-500 text-white font-black animate-pulse", text: "text-white", shadow: "shadow-2xl shadow-yellow-500/80" }
};

const TILE_LADDER = [
  { val: 128, label: "进阶学者", color: "text-yellow-400" },
  { val: 512, label: "矩阵大师", color: "text-emerald-400" },
  { val: 1024, label: "宗师巅峰", color: "text-cyan-400" },
  { val: 2048, label: "传奇之冠", color: "text-purple-400" }
];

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
      leftElements={
        <>
          <div className="text-[11px] font-black uppercase tracking-wider text-amber-400 mb-2 flex items-center gap-1.5">
            <span>🔢</span> 方块进化天梯
          </div>
          <div className="space-y-1.5">
            {TILE_LADDER.map((item) => {
              const reached = maxTile >= item.val;
              return (
                <div
                  key={item.val}
                  className={`p-2.5 rounded-2xl border flex items-center justify-between transition ${
                    reached
                      ? "bg-amber-500/20 border-amber-500/40 shadow-sm"
                      : "bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 opacity-60"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-sm text-slate-900 dark:text-white px-2 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-white/10">
                      {item.val}
                    </span>
                    <span className={`text-xs font-bold ${item.color}`}>{item.label}</span>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-slate-700 dark:text-white">
                    {reached ? "✓ 已达成" : "待合成"}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-xs text-slate-700 dark:text-white/70 space-y-1.5 mt-3">
            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
              <span>🧠</span> 经典角落法则
            </div>
            <p className="text-[11px] text-slate-500 dark:text-white/50 leading-relaxed">
              尽量将最大的数字固定在一个角落，并沿一个主方向降序排列其他方块。
            </p>
          </div>
        </>
      }
      statsElements={
        <>
          <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100 dark:border-white/5">
            <span className="text-slate-600 dark:text-white/60">当前最大方块:</span>
            <span className="font-mono font-bold text-amber-600 dark:text-amber-300 text-base">{maxTile}</span>
          </div>
          <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100 dark:border-white/5">
            <span className="text-slate-600 dark:text-white/60">有效移动步数:</span>
            <span className="font-mono font-bold text-cyan-600 dark:text-cyan-300 text-sm">{moves} 步</span>
          </div>
          <div className="flex justify-between items-center text-xs py-1">
            <span className="text-slate-600 dark:text-white/60">目标状态:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {isWon ? "🎉 已合成 2048！" : "挑战 2048 冲刺中"}
            </span>
          </div>
        </>
      }
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="flex flex-col items-center select-none max-w-xl w-full"
      >
        {/* 4x4 棋盘主体 (大号多端全屏自适应) */}
        <div className="relative p-3 sm:p-5 rounded-3xl bg-amber-100/80 dark:bg-slate-900/90 border-2 border-amber-300/80 dark:border-amber-500/30 shadow-2xl dark:shadow-[0_0_80px_rgba(245,158,11,0.25)] backdrop-blur-xl w-[320px] sm:w-[400px] xl:w-[460px]">
          <div className="grid grid-cols-4 grid-rows-4 gap-2.5 sm:gap-3.5 w-full aspect-square">
            {board.map((row, rIdx) =>
              row.map((cell, cIdx) => {
                const style = TILE_STYLES[cell] || {
                  bg: "bg-amber-200/40 dark:bg-slate-800/60 border border-amber-300/30 dark:border-white/5",
                  text: "text-slate-900 dark:text-white",
                  shadow: ""
                };

                return (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    className={`w-full h-full aspect-square rounded-2xl flex items-center justify-center transition-all duration-150 transform ${
                      cell > 0 ? "scale-100" : "scale-95 bg-amber-200/40 dark:bg-slate-800/50 border border-amber-300/30 dark:border-white/5 shadow-inner"
                    } ${style.bg} ${style.shadow}`}
                  >
                    {cell > 0 && (
                      <span
                        className={`font-black ${
                          cell >= 1024
                            ? "text-xl sm:text-2xl xl:text-3xl"
                            : cell >= 128
                            ? "text-2xl sm:text-3xl xl:text-4xl"
                            : "text-3xl sm:text-4xl xl:text-5xl"
                        } tracking-tight font-mono`}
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

        {/* 手机/触控端虚拟方向键 */}
        <div className="mt-3 block sm:hidden">
          <VirtualDPad
            onUp={() => move("UP")}
            onDown={() => move("DOWN")}
            onLeft={() => move("LEFT")}
            onRight={() => move("RIGHT")}
          />
        </div>

        <p className="mt-4 text-xs text-slate-600 dark:text-white/60 hidden sm:block">
          💡 使用方向键或 <kbd className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-white/15 text-cyan-600 dark:text-cyan-300 font-mono font-bold">W / A / S / D</kbd> 滑动棋盘方块
        </p>
      </div>
    </GameContainer>
  );
};
