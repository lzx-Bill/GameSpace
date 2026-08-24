import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { getUserGameRecords } from "../api";
import type { GameRecord } from "../types";
import { getGameById } from "../../games/registry";
import { useTranslation } from "../../../shared/i18n";

interface GameDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameType: string;
  playedGameInfo: {
    bestScore: number;
    totalPlays: number;
    totalDuration: number;
    lastPlayedAt: string;
  };
}

export const GameDetailModal = ({ isOpen, onClose, gameType, playedGameInfo }: GameDetailModalProps) => {
  const { t, getLocalizedManifest } = useTranslation();
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);

  const rawManifest = getGameById(gameType);
  const game = rawManifest ? getLocalizedManifest(rawManifest) : null;

  useEffect(() => {
    if (isOpen) {
      loadRecords(0);
    }
  }, [isOpen, gameType]);

  const loadRecords = async (pageNum: number) => {
    setLoading(true);
    try {
      const data = await getUserGameRecords(gameType, pageNum, 10);
      setRecords(data.content);
      setPage(data.number);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error("Load records failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 背景遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* 弹窗 */}
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-cyan-500/30 shadow-2xl max-w-3xl w-full max-h-[80vh] overflow-hidden flex flex-col transition-colors"
            >
              {/* 头部 */}
              <div className="p-6 border-b border-slate-200 dark:border-cyan-500/20">
                <div className="flex items-center gap-4">
                  <span className="text-5xl">{game?.icon || "🎮"}</span>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-cyan-400 dark:to-purple-400">
                      {game?.name || gameType}
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">{t("profile.detailModal.title")}</p>
                  </div>
                </div>

                {/* 统计卡片 */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                  <div className="bg-cyan-500/10 dark:bg-cyan-500/20 border border-cyan-500/30 rounded-2xl p-3">
                    <div className="text-[11px] font-bold text-cyan-700 dark:text-cyan-300 mb-1">{t("profile.bestScoreLabel")}</div>
                    <div className="text-xl font-black text-slate-900 dark:text-cyan-400 font-mono">{playedGameInfo.bestScore}</div>
                  </div>
                  <div className="bg-purple-500/10 dark:bg-purple-500/20 border border-purple-500/30 rounded-2xl p-3">
                    <div className="text-[11px] font-bold text-purple-700 dark:text-purple-300 mb-1">{t("profile.totalPlaysLabel")}</div>
                    <div className="text-xl font-black text-slate-900 dark:text-purple-400 font-mono">{playedGameInfo.totalPlays}</div>
                  </div>
                  <div className="bg-green-500/10 dark:bg-green-500/20 border border-green-500/30 rounded-2xl p-3">
                    <div className="text-[11px] font-bold text-green-700 dark:text-green-300 mb-1">{t("profile.totalDurationLabel")}</div>
                    <div className="text-xl font-black text-slate-900 dark:text-green-400 font-mono">{formatDuration(playedGameInfo.totalDuration)}</div>
                  </div>
                  <div className="bg-amber-500/10 dark:bg-yellow-500/20 border border-amber-500/30 rounded-2xl p-3">
                    <div className="text-[11px] font-bold text-amber-700 dark:text-yellow-300 mb-1">{t("profile.lastPlayedLabel")}</div>
                    <div className="text-xs font-bold text-slate-800 dark:text-yellow-400 font-mono mt-1">
                      {new Date(playedGameInfo.lastPlayedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* 记录列表 */}
              <div className="flex-1 overflow-y-auto p-6">
                <h3 className="text-base font-bold text-slate-900 dark:text-cyan-400 mb-4">{t("profile.detailModal.recordListTitle")}</h3>
                {loading ? (
                  <div className="text-center text-slate-500 dark:text-slate-400 py-8">{t("common.loading")}</div>
                ) : records.length === 0 ? (
                  <div className="text-center text-slate-500 dark:text-slate-400 py-8">{t("profile.detailModal.noRecords")}</div>
                ) : (
                  <div className="space-y-2">
                    {records.map((record) => (
                      <motion.div
                        key={record.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-slate-50 dark:bg-slate-700/30 border border-slate-200 dark:border-slate-600/50 rounded-xl p-3.5 hover:border-cyan-500/50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="text-center">
                              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{t("profile.detailModal.score")}</div>
                              <div className="text-xl font-black text-slate-900 dark:text-cyan-400 font-mono">{record.score}</div>
                            </div>
                            <div className="h-8 w-px bg-slate-300 dark:bg-slate-600" />
                            <div>
                              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                {t("profile.detailModal.duration")}: {formatDuration(record.duration)}
                              </div>
                              <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 font-mono">{formatDate(record.playedAt)}</div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* 分页 */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-6">
                    <button
                      onClick={() => loadRecords(page - 1)}
                      disabled={page === 0}
                      className="px-3 py-1 bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-cyan-500/30 rounded-lg text-xs font-bold text-slate-700 dark:text-cyan-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                    >
                      {t("profile.prevPage")}
                    </button>
                    <span className="text-slate-500 text-xs font-mono">
                      {page + 1} / {totalPages}
                    </span>
                    <button
                      onClick={() => loadRecords(page + 1)}
                      disabled={page >= totalPages - 1}
                      className="px-3 py-1 bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-cyan-500/30 rounded-lg text-xs font-bold text-slate-700 dark:text-cyan-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                    >
                      {t("profile.nextPage")}
                    </button>
                  </div>
                )}
              </div>

              {/* 底部按钮 */}
              <div className="p-4 sm:p-6 border-t border-slate-200 dark:border-cyan-500/20">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-300 font-bold text-sm rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                >
                  {t("profile.detailModal.close")}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
