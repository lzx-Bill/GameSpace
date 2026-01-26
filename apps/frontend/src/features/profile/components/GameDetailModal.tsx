import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { getUserGameRecords } from "../api";
import type { GameRecord, PageResponse } from "../types";
import { getGameById } from "../../../config/games";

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
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);

  const game = getGameById(gameType);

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
    return `${mins}分${secs}秒`;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString("zh-CN");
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
              className="bg-slate-800 rounded-2xl border-2 border-cyan-500/30 shadow-[0_0_40px_rgba(0,255,255,0.2)] max-w-3xl w-full max-h-[80vh] overflow-hidden flex flex-col"
            >
              {/* 头部 */}
              <div className="p-6 border-b border-cyan-500/20">
                <div className="flex items-center gap-4">
                  <span className="text-5xl">{game?.icon || "🎮"}</span>
                  <div>
                    <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
                      {game?.name || gameType}
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">游戏详细记录</p>
                  </div>
                </div>

                {/* 统计卡片 */}
                <div className="grid grid-cols-4 gap-3 mt-4">
                  <div className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-lg p-3">
                    <div className="text-xs text-cyan-300 mb-1">最高分</div>
                    <div className="text-xl font-bold text-cyan-400">{playedGameInfo.bestScore}</div>
                  </div>
                  <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-lg p-3">
                    <div className="text-xs text-purple-300 mb-1">游玩次数</div>
                    <div className="text-xl font-bold text-purple-400">{playedGameInfo.totalPlays}</div>
                  </div>
                  <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-lg p-3">
                    <div className="text-xs text-green-300 mb-1">总时长</div>
                    <div className="text-xl font-bold text-green-400">{formatDuration(playedGameInfo.totalDuration)}</div>
                  </div>
                  <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-lg p-3">
                    <div className="text-xs text-yellow-300 mb-1">最近游玩</div>
                    <div className="text-sm font-bold text-yellow-400">
                      {new Date(playedGameInfo.lastPlayedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* 记录列表 */}
              <div className="flex-1 overflow-y-auto p-6">
                <h3 className="text-lg font-bold text-cyan-400 mb-4">游戏记录</h3>
                {loading ? (
                  <div className="text-center text-slate-400 py-8">加载中...</div>
                ) : records.length === 0 ? (
                  <div className="text-center text-slate-400 py-8">暂无记录</div>
                ) : (
                  <div className="space-y-2">
                    {records.map((record) => (
                      <motion.div
                        key={record.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-slate-700/30 border border-slate-600/50 rounded-lg p-4 hover:border-cyan-500/50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="text-center">
                              <div className="text-xs text-slate-400">得分</div>
                              <div className="text-2xl font-bold text-cyan-400">{record.score}</div>
                            </div>
                            <div className="h-8 w-px bg-slate-600"></div>
                            <div>
                              <div className="text-sm text-slate-300">时长: {formatDuration(record.duration)}</div>
                              <div className="text-xs text-slate-500 mt-1">{formatDate(record.playedAt)}</div>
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
                      className="px-3 py-1 bg-slate-700/50 border border-cyan-500/30 rounded text-sm text-cyan-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
                    >
                      上一页
                    </button>
                    <span className="text-slate-400 text-sm">
                      {page + 1} / {totalPages}
                    </span>
                    <button
                      onClick={() => loadRecords(page + 1)}
                      disabled={page >= totalPages - 1}
                      className="px-3 py-1 bg-slate-700/50 border border-cyan-500/30 rounded text-sm text-cyan-300 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
                    >
                      下一页
                    </button>
                  </div>
                )}
              </div>

              {/* 底部按钮 */}
              <div className="p-6 border-t border-cyan-500/20">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onClose}
                  className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600 text-slate-300 font-medium rounded-lg hover:bg-slate-700 transition-colors"
                >
                  关闭
                </motion.button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
