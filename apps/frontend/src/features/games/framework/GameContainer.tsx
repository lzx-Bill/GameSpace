import React, { ReactNode, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { ParticleBackground } from "../../../shared/components/ParticleBackground";
import { ThemeToggle } from "../../../shared/components/ThemeToggle";
import { LanguageSwitcher } from "../../../shared/components/LanguageSwitcher";
import { useTranslation } from "../../../shared/i18n";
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
  const { t, getLocalizedManifest } = useTranslation();
  const localizedManifest = getLocalizedManifest(manifest);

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
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f1a] text-slate-900 dark:text-white relative overflow-x-hidden flex flex-col select-none touch-manipulation transition-colors duration-300">
      <ParticleBackground />

      {/* 顶部专业街机控制导航栏 (Top Command Bar) */}
      <header className="relative z-20 border-b border-slate-200 dark:border-white/10 bg-white/85 dark:bg-slate-950/85 backdrop-blur-xl px-3 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between flex-shrink-0 shadow-sm dark:shadow-lg dark:shadow-black/40 transition-colors duration-300">
        {/* 左侧：游戏图标、标题、分类 */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="text-2xl sm:text-4xl p-1 sm:p-1.5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 shadow-inner flex items-center justify-center flex-shrink-0">
            {localizedManifest.icon}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h1 className="text-base sm:text-xl font-black bg-gradient-to-r from-slate-900 via-indigo-800 to-cyan-600 dark:from-cyan-400 dark:via-teal-300 dark:to-purple-400 bg-clip-text text-transparent tracking-wide truncate">
                {localizedManifest.name}
              </h1>
              <span className="text-[10px] sm:text-[11px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 font-bold uppercase tracking-wider hidden xs:inline-block flex-shrink-0">
                {localizedManifest.category}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-white/50 hidden md:block max-w-xs truncate">
              {localizedManifest.description}
            </p>
          </div>
        </div>

        {/* 右侧：全局快捷工具操作组 */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
          {/* 会话计时器 (中大屏显示) */}
          <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono text-cyan-600 dark:text-cyan-300">
            <span className="text-slate-400 dark:text-white/40">{t("gameContainer.duration")}</span>
            <span className="font-bold">{formatSessionTime(sessionElapsed)}</span>
          </div>

          {/* 操作指南弹窗按钮 */}
          <button
            type="button"
            onClick={() => setShowControlsModal(true)}
            className="p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-xs font-semibold text-slate-800 dark:text-white/90 transition flex items-center gap-1 active:scale-95 shadow-sm"
          >
            <span>🕹️</span>
            <span className="hidden sm:inline">{t("gameContainer.guide")}</span>
          </button>

          {/* 全屏模式切换按钮 */}
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? t("gameContainer.windowed") : t("gameContainer.fullscreen")}
            className="p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-xs font-semibold text-slate-800 dark:text-white/90 transition flex items-center gap-1 active:scale-95 shadow-sm"
          >
            <span>{isFullscreen ? "🗗" : "⛶"}</span>
            <span className="hidden md:inline">{isFullscreen ? t("gameContainer.windowed") : t("gameContainer.fullscreen")}</span>
          </button>

          {/* 暂停 / 继续按钮 */}
          <button
            type="button"
            onClick={onPauseToggle}
            disabled={isGameOver}
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-xl border text-xs font-black transition flex items-center gap-1 shadow-sm active:scale-95 ${
              isPaused
                ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/30"
                : "border-cyan-500/40 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/25"
            }`}
          >
            <span>{isPaused ? "▶" : "⏸"}</span>
            <span className="hidden sm:inline">{isPaused ? t("gameContainer.resume") : t("gameContainer.pause")}</span>
          </button>

          {/* 返回大厅 */}
          <button
            type="button"
            onClick={() => navigate("/games")}
            className="px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-white border border-slate-300 dark:border-white/15 transition active:scale-95"
          >
            {t("gameContainer.arcade")}
          </button>

          {/* 国际化语言与主题切换器 */}
          <div className="flex items-center gap-1.5 border-l border-slate-200 dark:border-white/10 pl-1.5 sm:pl-2.5">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* 主游戏区域 (PC端 3 栏协调居中，移动端/平板端自适应流式排版) */}
      <main className="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center p-3 sm:p-6 gap-6 xl:gap-10 w-full max-w-7xl mx-auto overflow-x-hidden">
        {/* 左侧栏：战略看板 (PC端展示) */}
        <aside className="hidden lg:flex w-72 xl:w-80 flex-col gap-4 flex-shrink-0 self-center">
          {/* 游戏名片 */}
          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl p-4 shadow-md dark:shadow-xl flex flex-col gap-3 transition-colors">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              <span>🎮</span> {t("gameContainer.dossier")}
            </div>
            <p className="text-xs text-slate-600 dark:text-white/70 leading-relaxed">
              {localizedManifest.description}
            </p>
            <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-100 dark:border-white/5">
              <span className="text-[11px] px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-white/60">
                {t("gameContainer.singlePlayerMode")}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-white/60">
                {t("gameContainer.cloudSyncAuto")}
              </span>
            </div>
          </div>

          {/* 游戏自定义左侧插槽 */}
          {leftElements && (
            <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl p-4 shadow-md dark:shadow-xl space-y-3 transition-colors">
              {leftElements}
            </div>
          )}

          {/* 键盘提示小卡片 */}
          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl p-4 shadow-md dark:shadow-xl transition-colors">
            <div className="text-xs font-bold text-slate-700 dark:text-white/80 mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span>💡</span> {t("gameContainer.tipsTitle")}
              </span>
              <span className="text-[10px] text-cyan-600 dark:text-cyan-400 font-mono font-bold">PRO TIP</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-white/60 leading-relaxed">
              {t("gameContainer.tipsDesc")}
            </p>
          </div>
        </aside>

        {/* 中央主舞台对战区 (Center Dynamic Scaled Stage) */}
        <section className="flex-1 flex flex-col items-center justify-center relative min-w-0 w-full max-w-full">
          {/* 移动端/平板端专属置顶状态浮条 (Mobile Floating HUD) */}
          <div className="flex lg:hidden items-center justify-between w-full max-w-md px-4 py-2 mb-2 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-cyan-500/30 backdrop-blur-xl shadow-lg transition-colors">
            <div className="flex items-center gap-2">
              <span className="text-xs text-cyan-600 dark:text-cyan-400 font-bold uppercase">{t("gameContainer.score")}</span>
              <span className="text-xl font-black text-slate-900 dark:text-white font-mono">{score.toLocaleString()}</span>
            </div>
            {highScore > 0 && (
              <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-yellow-300 font-bold font-mono">
                <span>🏆</span>
                <span>{highScore.toLocaleString()}</span>
              </div>
            )}
          </div>

          {/* 舞台顶置微型 HUD (Mini HUD) */}
          {miniHudElements && (
            <div className="mb-2.5 flex items-center gap-4 px-4 py-1.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-cyan-500/30 backdrop-blur-xl shadow-lg z-10 transition-colors">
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
                    className="absolute inset-0 bg-slate-950/85 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center z-30 p-6 border-2 border-cyan-500/40 shadow-[0_0_60px_rgba(6,182,212,0.3)] text-white"
                  >
                    <div className="text-5xl mb-3 animate-pulse">⏸️</div>
                    <h2 className="text-2xl sm:text-3xl font-black text-white mb-2">{t("gameContainer.pausedTitle")}</h2>
                    <p className="text-xs sm:text-sm text-white/60 mb-6 text-center max-w-xs">
                      {t("gameContainer.pausedDesc")}
                    </p>
                    <button
                      type="button"
                      onClick={onPauseToggle}
                      className="px-8 py-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-500 font-black text-slate-950 shadow-xl shadow-cyan-500/30 transition hover:scale-105 active:scale-95 text-sm"
                    >
                      {t("gameContainer.resumeGameButton")}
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
          <div className="hidden lg:block rounded-3xl border border-cyan-500/30 bg-white/90 dark:bg-gradient-to-b dark:from-slate-900/90 dark:via-slate-900/80 dark:to-slate-950/90 backdrop-blur-xl p-5 shadow-lg dark:shadow-2xl dark:shadow-cyan-500/10 transition-colors">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-black uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                {t("gameContainer.currentScore")}
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            </div>
            <div className="text-4xl xl:text-5xl font-black text-slate-900 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-cyan-300 dark:via-white dark:to-purple-300 tracking-tight font-mono">
              {score.toLocaleString()}
            </div>

            {highScore > 0 && (
              <div className="mt-3 text-xs text-slate-600 dark:text-white/60 flex items-center justify-between border-t border-slate-200 dark:border-white/10 pt-3">
                <span className="flex items-center gap-1 font-medium">
                  <span>🏆</span> {t("gameContainer.highScore")}
                </span>
                <span className="font-bold text-amber-600 dark:text-yellow-400 font-mono text-sm">
                  {highScore.toLocaleString()}
                </span>
              </div>
            )}
          </div>

          {/* 游戏专属遥测扩展指标 */}
          {statsElements && (
            <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl p-4 shadow-md dark:shadow-xl space-y-2.5 transition-colors">
              <div className="text-[11px] font-black uppercase tracking-wider text-purple-600 dark:text-purple-400 mb-2 flex items-center gap-1.5">
                <span>📊</span> {t("gameContainer.telemetry")}
              </div>
              {statsElements}
            </div>
          )}

          {/* 移动端/平板端折叠式左侧扩展内容 (如关卡、曲目等) */}
          {leftElements && (
            <div className="block lg:hidden rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl p-4 shadow-md dark:shadow-xl space-y-3 transition-colors">
              {leftElements}
            </div>
          )}

          {/* 可视化按键操作指南卡片 */}
          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl p-4 shadow-md dark:shadow-xl transition-colors">
            <div className="text-xs font-bold text-slate-700 dark:text-white/80 mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span>⌨️</span> {t("gameContainer.keyGuide")}
              </span>
              <button
                type="button"
                onClick={() => setShowControlsModal(true)}
                className="text-[11px] text-cyan-600 dark:text-cyan-400 hover:underline font-bold"
              >
                {t("gameContainer.keyDetail")}
              </button>
            </div>
            <div className="space-y-2 text-xs">
              {localizedManifest.controls.slice(0, 4).map((ctrl, idx) => (
                <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-white/5 last:border-0">
                  <span className="text-slate-600 dark:text-white/60 truncate mr-2">{ctrl.label}</span>
                  <kbd className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/15 text-cyan-700 dark:text-cyan-300 font-mono font-bold text-[11px] flex-shrink-0">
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
            className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-md w-full rounded-3xl border-2 border-cyan-500/40 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-2xl text-left relative overflow-hidden transition-colors"
            >
              <div className="flex items-center justify-between mb-4 border-b border-slate-200 dark:border-white/10 pb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{localizedManifest.icon}</span>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">{localizedManifest.name}</h3>
                    <p className="text-xs text-cyan-600 dark:text-cyan-300 font-medium">{localizedManifest.category} · {t("gameContainer.fullControlsGuide")}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowControlsModal(false)}
                  className="p-1.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-white/70 hover:text-slate-900 dark:hover:text-white transition"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-2.5 mb-6 max-h-[50vh] overflow-y-auto pr-1 custom-scrollbar">
                {localizedManifest.controls.map((ctrl, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">{ctrl.label}</div>
                      {ctrl.description && (
                        <div className="text-xs text-slate-500 dark:text-white/50 mt-0.5">{ctrl.description}</div>
                      )}
                    </div>
                    <kbd className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-cyan-500/40 text-cyan-700 dark:text-cyan-300 font-mono font-bold text-xs shadow-inner">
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
                {t("gameContainer.gotItStart")}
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
              className="max-w-md w-full rounded-3xl border-2 border-cyan-500/40 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-[0_0_80px_rgba(6,182,212,0.25)] text-center relative overflow-hidden transition-colors"
            >
              <div className="text-5xl mb-3 animate-bounce">💥</div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-1">{t("gameContainer.gameOverTitle")}</h2>
              <p className="text-sm text-slate-600 dark:text-white/60 mb-6">{localizedManifest.name} - {t("gameContainer.matchSummary")}</p>

              <div className="rounded-2xl bg-slate-50 dark:bg-gradient-to-b dark:from-white/10 dark:to-white/5 border border-slate-200 dark:border-white/10 p-5 mb-6 shadow-inner">
                <div className="text-xs text-slate-500 dark:text-white/50 uppercase tracking-widest mb-1 font-bold">{t("gameContainer.finalScore")}</div>
                <div className="text-4xl xl:text-5xl font-black text-slate-900 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-cyan-300 dark:via-white dark:to-purple-300 font-mono">
                  {score.toLocaleString()}
                </div>
              </div>

              {/* 战绩同步状态展示 */}
              <div className="mb-6 text-xs">
                {isSavingScore && (
                  <div className="text-cyan-600 dark:text-cyan-300 flex items-center justify-center gap-2 font-semibold">
                    <span className="animate-spin">⏳</span> {t("gameContainer.syncingScore")}
                  </div>
                )}
                {!isSavingScore && syncResult?.saved && (
                  <div className="text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 font-bold">
                    <span>✓</span> {t("gameContainer.syncSuccess")}
                  </div>
                )}
                {!isSavingScore && syncResult?.isGuest && (
                  <div className="text-amber-700 dark:text-yellow-300 bg-amber-50 dark:bg-yellow-500/10 border border-amber-200 dark:border-yellow-500/20 py-2.5 px-3 rounded-xl">
                    <span>💡 {t("gameContainer.guestNotice")}</span>{" "}
                    <Link to="/login" className="underline font-bold text-cyan-600 dark:text-white">
                      {t("gameContainer.guestLoginLink")}
                    </Link>{" "}
                    {t("gameContainer.guestNoticeSuffix")}
                  </div>
                )}
              </div>

              {/* 操作按钮组 */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onRestart}
                  className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-500 font-black text-slate-950 shadow-lg shadow-cyan-500/30 transition hover:scale-105 active:scale-95 text-sm"
                >
                  {t("gameContainer.playAgain")}
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/games")}
                  className="px-5 py-3.5 rounded-2xl bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/15 text-slate-900 dark:text-white font-bold transition active:scale-95 text-sm"
                >
                  {t("gameContainer.backToHall")}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
