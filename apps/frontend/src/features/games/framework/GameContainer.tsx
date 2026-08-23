import React, { ReactNode, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { ParticleBackground } from "../../../shared/components/ParticleBackground";
import { GameManifest } from "./types";

export interface GameContainerProps {
  manifest: GameManifest;
  score: number;
  highScore?: number;
  isGameOver: boolean;
  isPaused: boolean;
  onPauseToggle: () => void;
  onRestart: () => void;
  statsElements?: ReactNode;
  children: ReactNode;
  syncResult?: { saved: boolean; isGuest: boolean; error?: string } | null;
  isSavingScore?: boolean;
}

export const GameContainer: React.FC<GameContainerProps> = ({
  manifest,
  score,
  highScore = 0,
  isGameOver,
  isPaused,
  onPauseToggle,
  onRestart,
  statsElements,
  children,
  syncResult,
  isSavingScore = false
}) => {
  const navigate = useNavigate();
  const [showControls, setShowControls] = useState(false);

  // 监听 ESC / P 键进行暂停切换
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isGameOver) return;
      if (e.key === "Escape" || e.key === "p" || e.key === "P") {
        // 如果焦点在 input 上则忽略
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
        e.preventDefault();
        onPauseToggle();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isGameOver, onPauseToggle]);

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-white relative overflow-hidden flex flex-col">
      <ParticleBackground />

      {/* 顶部导航 Header */}
      <header className="relative z-10 border-b border-white/10 bg-black/40 backdrop-blur px-6 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{manifest.icon}</div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                {manifest.name}
              </h1>
              <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                {manifest.category}
              </span>
            </div>
            <p className="text-xs text-white/50 hidden sm:block">{manifest.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowControls(!showControls)}
            className="px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-medium text-white/80 transition"
          >
            🕹️ 操作指南
          </button>
          <button
            onClick={onPauseToggle}
            disabled={isGameOver}
            className="px-3 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-xs font-medium text-cyan-300 transition"
          >
            {isPaused ? "▶️ 继续 (P)" : "⏸️ 暂停 (P)"}
          </button>
          <button
            onClick={() => navigate("/games")}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold border border-white/10 transition"
          >
            返回大厅
          </button>
        </div>
      </header>

      {/* 主游戏区域 */}
      <main className="relative z-10 flex-1 flex flex-col md:flex-row items-center justify-center p-4 gap-6 overflow-hidden">
        {/* 左侧/中间：游戏画布 */}
        <div className="flex flex-col items-center justify-center relative">
          {children}

          {/* 暂停遮罩 */}
          <AnimatePresence>
            {isPaused && !isGameOver && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/75 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center z-30 p-6"
              >
                <div className="text-4xl mb-3">⏸️</div>
                <h2 className="text-2xl font-black text-white mb-2">游戏已暂停</h2>
                <p className="text-sm text-white/60 mb-6">按 <kbd className="px-2 py-1 bg-white/10 rounded text-cyan-300">P</kbd> 或 <kbd className="px-2 py-1 bg-white/10 rounded text-cyan-300">ESC</kbd> 键继续</p>
                <button
                  onClick={onPauseToggle}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 font-bold text-slate-950 shadow-lg transition hover:scale-105"
                >
                  继续游戏
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 右侧：统计面板与控制说明 */}
        <div className="w-full md:w-64 flex flex-col gap-4">
          {/* 当前得分看板 */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur p-4 shadow-xl">
            <div className="text-xs font-bold uppercase tracking-wider text-cyan-400/80 mb-1">Current Score</div>
            <div className="text-3xl font-black text-white">{score.toLocaleString()}</div>
            {highScore > 0 && (
              <div className="mt-2 text-xs text-white/60 flex items-center justify-between border-t border-white/5 pt-2">
                <span>历史最高分:</span>
                <span className="font-bold text-yellow-400">{highScore.toLocaleString()}</span>
              </div>
            )}
          </div>

          {/* 游戏专属扩展统计 (如连击、等级、清除行数等) */}
          {statsElements && (
            <div className="rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur p-4 space-y-2">
              {statsElements}
            </div>
          )}

          {/* 快捷操作指南列表 */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur p-4">
            <div className="text-xs font-bold text-white/70 mb-3 flex items-center gap-1.5">
              <span>⌨️</span> 操作控制
            </div>
            <div className="space-y-2 text-xs">
              {manifest.controls.map((ctrl, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className="text-white/60">{ctrl.label}</span>
                  <kbd className="px-2 py-0.5 rounded bg-white/10 border border-white/10 text-cyan-300 font-mono">
                    {ctrl.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* 结算弹窗 (Game Over Modal) */}
      <AnimatePresence>
        {isGameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-md w-full rounded-3xl border-2 border-cyan-500/30 bg-slate-900 p-6 sm:p-8 shadow-[0_0_80px_rgba(0,255,255,0.2)] text-center relative overflow-hidden"
            >
              <div className="text-5xl mb-3">💥</div>
              <h2 className="text-3xl font-black text-white mb-1">游戏结束</h2>
              <p className="text-sm text-white/60 mb-6">{manifest.name} - 本局结算</p>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-5 mb-6">
                <div className="text-xs text-white/50 uppercase tracking-widest mb-1">最终得分</div>
                <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
                  {score.toLocaleString()}
                </div>
              </div>

              {/* 战绩同步状态展示 */}
              <div className="mb-6 text-xs">
                {isSavingScore && (
                  <div className="text-cyan-300 flex items-center justify-center gap-2">
                    <span className="animate-spin">⏳</span> 正在同步战绩到云端...
                  </div>
                )}
                {!isSavingScore && syncResult?.saved && (
                  <div className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 py-2 px-3 rounded-xl flex items-center justify-center gap-1.5">
                    <span>✓</span> 战绩已成功同步至个人云端档案！
                  </div>
                )}
                {!isSavingScore && syncResult?.isGuest && (
                  <div className="text-yellow-300 bg-yellow-500/10 border border-yellow-500/20 py-2 px-3 rounded-xl">
                    <span>💡 当前为游客试玩模式。</span>{" "}
                    <Link to="/login" className="underline font-semibold hover:text-white">
                      登录
                    </Link>{" "}
                    后可永久保存高分与战绩。
                  </div>
                )}
              </div>

              {/* 操作按钮组 */}
              <div className="flex gap-3">
                <button
                  onClick={onRestart}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 font-bold text-slate-950 shadow-lg transition hover:scale-105"
                >
                  再来一局
                </button>
                <button
                  onClick={() => navigate("/games")}
                  className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold transition"
                >
                  返回大厅
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
