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
  leftElements?: ReactNode;
  statsElements?: ReactNode;
  miniHudElements?: ReactNode;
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
  leftElements,
  statsElements,
  miniHudElements,
  children,
  syncResult,
  isSavingScore = false
}) => {
  const navigate = useNavigate();
  const [showControlsModal, setShowControlsModal] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sessionStartTime] = useState<number>(Date.now());
  const [sessionElapsed, setSessionElapsed] = useState<number>(0);

  // 会话时长统计
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionElapsed(Math.floor((Date.now() - sessionStartTime) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionStartTime]);

  // 监听 P 键进行暂停切换
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isGameOver) return;
      if (e.key === "p" || e.key === "P") {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
        e.preventDefault();
        onPauseToggle();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isGameOver, onPauseToggle]);

  // 监听全屏状态变化
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  const formatSessionTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white relative overflow-x-hidden flex flex-col select-none touch-manipulation">
      <ParticleBackground />

      {/* 顶部专业街机控制导航栏 (Top Command Bar) */}
      <header className="relative z-20 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl px-3 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between flex-shrink-0 shadow-lg shadow-black/40">
        {/* 左侧：游戏图标、标题、分类 */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="text-2xl sm:text-4xl p-1 sm:p-1.5 rounded-2xl bg-white/5 border border-white/10 shadow-inner flex items-center justify-center flex-shrink-0">
            {manifest.icon}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h1 className="text-base sm:text-xl font-black bg-gradient-to-r from-cyan-400 via-teal-300 to-purple-400 bg-clip-text text-transparent tracking-wide truncate">
                {manifest.name}
              </h1>
              <span className="text-[10px] sm:text-[11px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-bold uppercase tracking-wider hidden xs:inline-block flex-shrink-0">
                {manifest.category}
              </span>
            </div>
            <p className="text-xs text-white/50 hidden md:block max-w-xs truncate">
              {manifest.description}
            </p>
          </div>
        </div>

        {/* 右侧：全局快捷工具操作组 */}
        <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
          {/* 会话计时器 (中大屏显示) */}
          <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-cyan-300">
            <span className="text-white/40">时长:</span>
            <span className="font-bold">{formatSessionTime(sessionElapsed)}</span>
          </div>

          {/* 操作指南弹窗按钮 */}
          <button
            type="button"
            onClick={() => setShowControlsModal(true)}
            className="p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white/90 transition flex items-center gap-1 active:scale-95 shadow-sm"
          >
            <span>🕹️</span>
            <span className="hidden sm:inline">指南</span>
          </button>

          {/* 全屏模式切换按钮 */}
          <button
            type="button"
            onClick={toggleFullscreen}
            title="切换全屏模式"
            className="p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white/90 transition flex items-center gap-1 active:scale-95"
          >
            <span>{isFullscreen ? "🗗" : "⛶"}</span>
            <span className="hidden md:inline">{isFullscreen ? "窗口" : "全屏"}</span>
          </button>

          {/* 暂停 / 继续按钮 */}
          <button
            type="button"
            onClick={onPauseToggle}
            disabled={isGameOver}
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-xl border text-xs font-black transition flex items-center gap-1 shadow-md active:scale-95 ${
              isPaused
                ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                : "border-cyan-500/40 bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25"
            }`}
          >
            <span>{isPaused ? "▶" : "⏸"}</span>
            <span className="hidden sm:inline">{isPaused ? "继续 (P)" : "暂停 (P)"}</span>
          </button>

          {/* 返回大厅 */}
          <button
            type="button"
            onClick={() => navigate("/games")}
            className="px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white border border-white/15 transition active:scale-95"
          >
            大厅
          </button>
        </div>
      </header>

      {/* 主游戏区域 (PC端 3 栏协调居中，移动端/平板端自适应流式排版) */}
      <main className="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-6 gap-6 xl:gap-10 w-full max-w-7xl mx-auto overflow-x-hidden">
        {/* 左侧栏：战略看板 (PC端展示) */}
        <aside className="hidden lg:flex w-72 xl:w-80 flex-col gap-4 flex-shrink-0 self-center">
          {/* 游戏名片 */}
          <div className="rounded-3xl border border-white/10 bg-slate-900/80 backdrop-blur-xl p-4 shadow-xl flex flex-col gap-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <span>🎮</span> 游戏档案
            </div>
            <p className="text-xs text-white/70 leading-relaxed">
              {manifest.description}
            </p>
            <div className="flex flex-wrap gap-2 pt-1 border-t border-white/5">
              <span className="text-[11px] px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-white/60">
                模式: 标准单人
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-white/60">
                云端同步: 自动
              </span>
            </div>
          </div>

          {/* 游戏自定义左侧插槽 */}
          {leftElements && (
            <div className="rounded-3xl border border-white/10 bg-slate-900/80 backdrop-blur-xl p-4 shadow-xl space-y-3">
              {leftElements}
            </div>
          )}

          {/* 键盘提示小卡片 */}
          <div className="rounded-3xl border border-white/10 bg-slate-900/80 backdrop-blur-xl p-4 shadow-xl">
            <div className="text-xs font-bold text-white/80 mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span>💡</span> 快捷贴士
              </span>
              <span className="text-[10px] text-cyan-400 font-mono">PRO TIP</span>
            </div>
            <p className="text-xs text-white/60 leading-relaxed">
              随时按 <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 font-mono">P</kbd> 键暂停；方向键与 <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 font-mono">WSAD</kbd> 均可操作。
            </p>
          </div>
        </aside>

        {/* 中央主舞台对战区 (Center Dynamic Scaled Stage) */}
        <section className="flex-1 flex flex-col items-center justify-center relative min-w-0 w-full max-w-full">
          {/* 移动端/平板端专属置顶状态浮条 (Mobile Floating HUD) */}
          <div className="flex lg:hidden items-center justify-between w-full max-w-md px-4 py-2 mb-2 rounded-2xl bg-slate-900/90 border border-cyan-500/30 backdrop-blur-xl shadow-lg">
            <div className="flex items-center gap-2">
              <span className="text-xs text-cyan-400 font-bold uppercase">得分:</span>
              <span className="text-xl font-black text-white font-mono">{score.toLocaleString()}</span>
            </div>
            {highScore > 0 && (
              <div className="flex items-center gap-1 text-xs text-yellow-300 font-bold font-mono">
                <span>🏆</span>
                <span>{highScore.toLocaleString()}</span>
              </div>
            )}
          </div>

          {/* 舞台顶置微型 HUD (Mini HUD) */}
          {miniHudElements && (
            <div className="mb-2.5 flex items-center gap-4 px-4 py-1.5 rounded-2xl bg-slate-900/90 border border-cyan-500/30 backdrop-blur-xl shadow-lg z-10">
              {miniHudElements}
            </div>
          )}

          {/* 核心游戏舞台外框与霓虹发光机身 */}
          <div className="relative w-full flex flex-col items-center justify-center max-w-full">
            <div className="relative flex flex-col items-center justify-center max-w-full">
              {children}

              {/* 游戏暂停全屏磨砂遮罩 */}
              <AnimatePresence>
                {isPaused && !isGameOver && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute inset-0 bg-slate-950/85 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center z-30 p-6 border-2 border-cyan-500/40 shadow-[0_0_60px_rgba(6,182,212,0.3)]"
                  >
                    <div className="text-5xl mb-3 animate-pulse">⏸️</div>
                    <h2 className="text-2xl sm:text-3xl font-black text-white mb-2">游戏已暂停</h2>
                    <p className="text-xs sm:text-sm text-white/60 mb-6 text-center max-w-xs">
                      按 <kbd className="px-2 py-1 bg-white/10 rounded text-cyan-300 font-mono">P</kbd> 键或点击下方按钮继续
                    </p>
                    <button
                      type="button"
                      onClick={onPauseToggle}
                      className="px-8 py-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-500 font-black text-slate-950 shadow-xl shadow-cyan-500/30 transition hover:scale-105 active:scale-95 text-sm"
                    >
                      继续游戏 (Resume)
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* 右侧栏：实时遥测与数据指标面板 (PC端在右侧，移动端/平板端自适应居底) */}
        <aside className="w-full lg:w-72 xl:w-80 flex flex-col gap-4 flex-shrink-0 self-center max-w-md lg:max-w-none">
          {/* PC端核心分值记分牌 */}
          <div className="hidden lg:block rounded-3xl border border-cyan-500/30 bg-gradient-to-b from-slate-900/90 via-slate-900/80 to-slate-950/90 backdrop-blur-xl p-5 shadow-2xl shadow-cyan-500/10">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-black uppercase tracking-widest text-cyan-400">
                Current Score
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </div>
            <div className="text-4xl xl:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-purple-300 tracking-tight">
              {score.toLocaleString()}
            </div>

            {highScore > 0 && (
              <div className="mt-3 text-xs text-white/60 flex items-center justify-between border-t border-white/10 pt-3">
                <span className="flex items-center gap-1">
                  <span>🏆</span> 个人最高分:
                </span>
                <span className="font-bold text-yellow-400 font-mono text-sm">
                  {highScore.toLocaleString()}
                </span>
              </div>
            )}
          </div>

          {/* 游戏专属遥测扩展指标 */}
          {statsElements && (
            <div className="rounded-3xl border border-white/10 bg-slate-900/80 backdrop-blur-xl p-4 shadow-xl space-y-2.5">
              <div className="text-[11px] font-black uppercase tracking-wider text-purple-400 mb-2 flex items-center gap-1.5">
                <span>📊</span> 实时遥测指标
              </div>
              {statsElements}
            </div>
          )}

          {/* 移动端/平板端折叠式左侧扩展内容 (如关卡、曲目等) */}
          {leftElements && (
            <div className="block lg:hidden rounded-3xl border border-white/10 bg-slate-900/80 backdrop-blur-xl p-4 shadow-xl space-y-3">
              {leftElements}
            </div>
          )}

          {/* 可视化按键操作指南卡片 */}
          <div className="rounded-3xl border border-white/10 bg-slate-900/80 backdrop-blur-xl p-4 shadow-xl">
            <div className="text-xs font-bold text-white/80 mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span>⌨️</span> 操作按键指南
              </span>
              <button
                type="button"
                onClick={() => setShowControlsModal(true)}
                className="text-[11px] text-cyan-400 hover:underline"
              >
                详解
              </button>
            </div>
            <div className="space-y-2 text-xs">
              {manifest.controls.slice(0, 4).map((ctrl, idx) => (
                <div key={idx} className="flex items-center justify-between py-1 border-b border-white/5 last:border-0">
                  <span className="text-white/60 truncate mr-2">{ctrl.label}</span>
                  <kbd className="px-2 py-0.5 rounded-lg bg-white/10 border border-white/15 text-cyan-300 font-mono font-bold text-[11px] flex-shrink-0">
                    {ctrl.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </main>

      {/* 操作指南详细模态弹窗 */}
      <AnimatePresence>
        {showControlsModal && (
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
              className="max-w-md w-full rounded-3xl border-2 border-cyan-500/40 bg-slate-900 p-6 sm:p-8 shadow-2xl text-left relative overflow-hidden"
            >
              <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{manifest.icon}</span>
                  <div>
                    <h3 className="text-xl font-bold text-white">{manifest.name}</h3>
                    <p className="text-xs text-cyan-300 font-medium">{manifest.category} · 完整操作指南</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowControlsModal(false)}
                  className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-2.5 mb-6 max-h-[50vh] overflow-y-auto pr-1 custom-scrollbar">
                {manifest.controls.map((ctrl, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold text-white">{ctrl.label}</div>
                      {ctrl.description && (
                        <div className="text-xs text-white/50 mt-0.5">{ctrl.description}</div>
                      )}
                    </div>
                    <kbd className="px-3 py-1 rounded-xl bg-slate-800 border border-cyan-500/40 text-cyan-300 font-mono font-bold text-xs shadow-inner">
                      {ctrl.key}
                    </kbd>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowControlsModal(false)}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 font-black text-slate-950 shadow-lg hover:scale-[1.02] transition active:scale-95"
              >
                我知道了，开始游戏
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
              className="max-w-md w-full rounded-3xl border-2 border-cyan-500/40 bg-slate-900 p-6 sm:p-8 shadow-[0_0_80px_rgba(6,182,212,0.25)] text-center relative overflow-hidden"
            >
              <div className="text-5xl mb-3 animate-bounce">💥</div>
              <h2 className="text-2xl sm:text-3xl font-black text-white mb-1">游戏结束</h2>
              <p className="text-sm text-white/60 mb-6">{manifest.name} - 本局结算</p>

              <div className="rounded-2xl bg-gradient-to-b from-white/10 to-white/5 border border-white/10 p-5 mb-6 shadow-inner">
                <div className="text-xs text-white/50 uppercase tracking-widest mb-1 font-bold">最终得分</div>
                <div className="text-4xl xl:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-purple-300 font-mono">
                  {score.toLocaleString()}
                </div>
              </div>

              {/* 战绩同步状态展示 */}
              <div className="mb-6 text-xs">
                {isSavingScore && (
                  <div className="text-cyan-300 flex items-center justify-center gap-2">
                    <span className="animate-spin">⏳</span> 正在同步战绩到云端档案...
                  </div>
                )}
                {!isSavingScore && syncResult?.saved && (
                  <div className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 font-bold">
                    <span>✓</span> 战绩已成功持久化至个人云端档案！
                  </div>
                )}
                {!isSavingScore && syncResult?.isGuest && (
                  <div className="text-yellow-300 bg-yellow-500/10 border border-yellow-500/20 py-2.5 px-3 rounded-xl">
                    <span>💡 当前为游客试玩模式。</span>{" "}
                    <Link to="/login" className="underline font-bold hover:text-white">
                      登录
                    </Link>{" "}
                    后可永久保存高分与个人战绩。
                  </div>
                )}
              </div>

              {/* 操作按钮组 */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onRestart}
                  className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-500 font-black text-slate-950 shadow-lg shadow-cyan-500/30 transition hover:scale-105 active:scale-95"
                >
                  再来一局
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/games")}
                  className="px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold transition active:scale-95"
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
