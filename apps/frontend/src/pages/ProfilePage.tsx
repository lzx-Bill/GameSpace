import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Layout } from "../shared/components/Layout";
import { getUserProfile, updateUserProfile, getUserPlayedGames, getUserGameStats } from "../features/profile/api";
import { EditProfileModal } from "../features/profile/components/EditProfileModal";
import { GameDetailModal } from "../features/profile/components/GameDetailModal";
import type { UserProfile, PlayedGameInfo, UserGameStats, UpdateProfileRequest } from "../features/profile/types";
import { getGameById } from "../features/games/registry";

export const ProfilePage = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [playedGames, setPlayedGames] = useState<PlayedGameInfo[]>([]);
  const [gameStats, setGameStats] = useState<UserGameStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"games" | "stats">("games");
  
  // 弹窗状态
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedGame, setSelectedGame] = useState<PlayedGameInfo | null>(null);
  
  // 提示消息
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // 分页状态
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 6; // 一行3个，显示2行

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [profileData, gamesData, statsData] = await Promise.all([
        getUserProfile(),
        getUserPlayedGames(),
        getUserGameStats()
      ]);
      setProfile(profileData);
      setPlayedGames(gamesData);
      setGameStats(statsData);
    } catch (error) {
      console.error("Load profile failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (data: UpdateProfileRequest) => {
    try {
      const updated = await updateUserProfile(data);
      setProfile(updated);
      showToastMessage("保存成功！");
    } catch (error) {
      showToastMessage("保存失败，请重试");
      throw error;
    }
  };

  const showToastMessage = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleViewGameDetail = (game: PlayedGameInfo) => {
    setSelectedGame(game);
    setIsDetailModalOpen(true);
  };

  const formatDuration = (seconds: number) => {
    if (seconds <= 0) return "0秒";
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) return `${hours}小时${mins}分钟`;
    if (mins > 0) return `${mins}分${secs > 0 ? `${secs}秒` : ""}`;
    return `${secs}秒`;
  };

  // 分页逻辑
  const totalPages = Math.ceil(playedGames.length / pageSize);
  const paginatedGames = playedGames.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize
  );

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <div className="text-cyan-400 text-xl">加载中...</div>
        </div>
      </Layout>
    );
  }

  if (!profile) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <div className="text-red-400 text-xl">加载失败</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-[calc(100vh-120px)] flex flex-col">
        {/* 上部分：个人信息 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border-2 border-cyan-500/30 bg-gradient-to-br from-slate-800/70 to-slate-900/70 p-4 sm:p-6 mb-6"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 sm:gap-6">
              {/* 头像 */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center text-2xl sm:text-4xl font-bold text-white border-4 border-cyan-400/30 shadow-[0_0_30px_rgba(0,255,255,0.3)] flex-shrink-0"
              >
                {profile.avatar ? (
                  <img src={profile.avatar} alt="avatar" className="w-full h-full rounded-full object-cover" />
                ) : (
                  profile.username.charAt(0).toUpperCase()
                )}
              </motion.div>

              {/* 信息 */}
              <div>
                <h1 className="text-xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
                  {profile.nickname || profile.username}
                </h1>
                <p className="text-slate-400 text-xs sm:text-sm mt-0.5">@{profile.username}</p>
                {profile.bio && (
                  <p className="text-slate-300 mt-2 text-xs sm:text-sm max-w-2xl">{profile.bio}</p>
                )}
                <p className="text-slate-500 text-[11px] sm:text-xs mt-1.5">
                  加入于 {new Date(profile.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* 编辑按钮 */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsEditModalOpen(true)}
              className="w-full sm:w-auto px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(0,255,255,0.3)] hover:shadow-[0_0_30px_rgba(0,255,255,0.5)] transition-all text-xs sm:text-sm text-center"
            >
              编辑资料
            </motion.button>
          </div>
        </motion.div>

        {/* 下部分：导航栏和内容 */}
        <div className="flex-1 flex flex-col overflow-hidden rounded-2xl border-2 border-cyan-500/30 bg-gradient-to-br from-slate-800/70 to-slate-900/70">
          {/* 导航栏 */}
          <div className="flex border-b border-cyan-500/20 p-2 gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab("games")}
              className={`flex-1 px-6 py-3 rounded-lg font-bold transition-all ${
                activeTab === "games"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-[0_0_20px_rgba(0,255,255,0.3)]"
                  : "bg-slate-700/30 text-slate-400 hover:bg-slate-700/50"
              }`}
            >
              🎮 我的游戏
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab("stats")}
              className={`flex-1 px-6 py-3 rounded-lg font-bold transition-all ${
                activeTab === "stats"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-[0_0_20px_rgba(0,255,255,0.3)]"
                  : "bg-slate-700/30 text-slate-400 hover:bg-slate-700/50"
              }`}
            >
              📊 游戏统计
            </motion.button>
          </div>

          {/* 内容区域 */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === "games" && (
              <div>
                {playedGames.length === 0 ? (
                  <div className="text-center text-slate-400 py-12">
                    <div className="text-6xl mb-4">🎮</div>
                    <p>还没有游戏记录，快去游戏大厅体验吧！</p>
                  </div>
                ) : (
                  <>
                    {/* 游戏网格 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                      {paginatedGames.map((game, index) => {
                        const gameConfig = getGameById(game.gameType);
                        return (
                          <motion.div
                            key={game.gameType}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ y: -8, scale: 1.02 }}
                            className="relative rounded-2xl overflow-hidden border-2 border-cyan-500/30 bg-gradient-to-br from-slate-800/70 to-slate-900/70 hover:border-cyan-500 hover:shadow-[0_0_40px_rgba(0,255,255,0.3)] cursor-pointer transition-all"
                          >
                            {/* 游戏图标背景 */}
                            <div className="absolute top-0 right-0 text-9xl opacity-5">
                              {gameConfig?.icon || "🎮"}
                            </div>

                            <div className="relative p-6">
                              {/* 游戏头部 */}
                              <div className="flex items-start justify-between mb-4">
                                <div className="text-5xl">{gameConfig?.icon || "🎮"}</div>
                                <div className="flex flex-col gap-2">
                                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-300 border border-green-500/30">
                                    最高分: {game.bestScore}
                                  </span>
                                </div>
                              </div>

                              {/* 游戏信息 */}
                              <h3 className="text-2xl font-bold text-cyan-400 mb-2">
                                {gameConfig?.name || game.gameType}
                              </h3>
                              <div className="text-slate-300 text-sm space-y-1 mb-4">
                                <div>游玩次数: {game.totalPlays}</div>
                                <div>总时长: {formatDuration(game.totalDuration)}</div>
                                <div className="text-xs text-slate-500">
                                  最近: {new Date(game.lastPlayedAt).toLocaleDateString()}
                                </div>
                              </div>

                              {/* 底部按钮 */}
                              <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleViewGameDetail(game)}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-lg shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] transition-all"
                              >
                                <span>查看详情</span>
                                <span>→</span>
                              </motion.div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* 分页 */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-center gap-3 mt-8">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                          disabled={currentPage === 0}
                          className="px-4 py-2 bg-slate-700/50 border border-cyan-500/30 rounded-lg text-cyan-300 font-medium disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
                        >
                          上一页
                        </motion.button>
                        <div className="flex gap-2">
                          {Array.from({ length: totalPages }, (_, i) => (
                            <motion.button
                              key={i}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => setCurrentPage(i)}
                              className={`w-10 h-10 rounded-lg font-bold transition-all ${
                                currentPage === i
                                  ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-[0_0_20px_rgba(0,255,255,0.3)]"
                                  : "bg-slate-700/50 border border-cyan-500/30 text-slate-400 hover:bg-slate-700"
                              }`}
                            >
                              {i + 1}
                            </motion.button>
                          ))}
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                          disabled={currentPage >= totalPages - 1}
                          className="px-4 py-2 bg-slate-700/50 border border-cyan-500/30 rounded-lg text-cyan-300 font-medium disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
                        >
                          下一页
                        </motion.button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {activeTab === "stats" && gameStats && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 mb-6">
                  整体游戏统计
                </h2>

                <div className="grid grid-cols-2 gap-6">
                  {/* 总游戏次数 */}
                  <motion.div
                    whileHover={{ scale: 1.02, y: -4 }}
                    className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-2 border-cyan-500/30 rounded-2xl p-8 shadow-[0_0_30px_rgba(0,255,255,0.2)]"
                  >
                    <div className="text-6xl mb-4">🎮</div>
                    <div className="text-cyan-300 text-sm mb-2">总游戏次数</div>
                    <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
                      {gameStats.totalGamesPlayed}
                    </div>
                  </motion.div>

                  {/* 总游戏时长 */}
                  <motion.div
                    whileHover={{ scale: 1.02, y: -4 }}
                    className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-2 border-purple-500/30 rounded-2xl p-8 shadow-[0_0_30px_rgba(168,85,247,0.2)]"
                  >
                    <div className="text-6xl mb-4">⏱️</div>
                    <div className="text-purple-300 text-sm mb-2">总游戏时长</div>
                    <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                      {formatDuration(gameStats.totalPlayTime)}
                    </div>
                  </motion.div>

                  {/* 最高分 */}
                  <motion.div
                    whileHover={{ scale: 1.02, y: -4 }}
                    className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-2 border-green-500/30 rounded-2xl p-8 shadow-[0_0_30px_rgba(16,185,129,0.2)]"
                  >
                    <div className="text-6xl mb-4">🏆</div>
                    <div className="text-green-300 text-sm mb-2">历史最高分</div>
                    <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400">
                      {gameStats.highestScore}
                    </div>
                  </motion.div>

                  {/* 游戏种类 */}
                  <motion.div
                    whileHover={{ scale: 1.02, y: -4 }}
                    className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/30 rounded-2xl p-8 shadow-[0_0_30px_rgba(251,191,36,0.2)]"
                  >
                    <div className="text-6xl mb-4">🎯</div>
                    <div className="text-yellow-300 text-sm mb-2">游戏种类</div>
                    <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">
                      {gameStats.uniqueGamesCount}
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* 编辑弹窗 */}
      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        profile={profile}
        onSave={handleSaveProfile}
      />

      {/* 游戏详情弹窗 */}
      {selectedGame && (
        <GameDetailModal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          gameType={selectedGame.gameType}
          playedGameInfo={selectedGame}
        />
      )}

      {/* Toast 提示 */}
      {showToast && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-6 py-3 rounded-lg shadow-[0_0_30px_rgba(0,255,255,0.5)] font-bold"
        >
          {toastMessage}
        </motion.div>
      )}
    </Layout>
  );
};
