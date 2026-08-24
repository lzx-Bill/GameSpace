import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Layout } from "../shared/components/Layout";
import { getUserProfile, updateUserProfile, getUserPlayedGames, getUserGameStats } from "../features/profile/api";
import { EditProfileModal } from "../features/profile/components/EditProfileModal";
import { GameDetailModal } from "../features/profile/components/GameDetailModal";
import type { UserProfile, PlayedGameInfo, UserGameStats, UpdateProfileRequest } from "../features/profile/types";
import { getGameById } from "../features/games/registry";
import { useTranslation } from "../shared/i18n";
import { Link } from "react-router-dom";

export const ProfilePage = () => {
  const { t, getLocalizedManifest } = useTranslation();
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
  const pageSize = 6;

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
      showToastMessage(t("profile.saveSuccess"));
    } catch (error) {
      showToastMessage(t("profile.saveFailed"));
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
    if (seconds <= 0) return "0s";
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) return `${hours}h ${mins}m`;
    if (mins > 0) return `${mins}m ${secs > 0 ? `${secs}s` : ""}`;
    return `${secs}s`;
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
          <div className="text-cyan-600 dark:text-cyan-400 font-bold text-xl">{t("common.loading")}</div>
        </div>
      </Layout>
    );
  }

  if (!profile) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[calc(100vh-200px)] gap-4">
          <div className="text-rose-500 font-bold text-xl">{t("common.loginRequired")}</div>
          <Link to="/login" className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold">
            {t("common.goToLogin")}
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-[calc(100vh-120px)] flex flex-col">
        {/* 上部分：个人信息卡片 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-slate-200 dark:border-cyan-500/30 bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-6 mb-6 shadow-md dark:shadow-xl transition-colors"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 sm:gap-6">
              {/* 头像 */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center text-2xl sm:text-3xl font-black text-white border-2 border-white/20 shadow-md flex-shrink-0"
              >
                {profile.avatar ? (
                  <img src={profile.avatar} alt="avatar" className="w-full h-full rounded-2xl object-cover" />
                ) : (
                  profile.username.charAt(0).toUpperCase()
                )}
              </motion.div>

              {/* 信息 */}
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-cyan-400 dark:to-purple-400">
                  {profile.nickname || profile.username}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5 font-mono">@{profile.username}</p>
                <p className="text-slate-600 dark:text-slate-300 mt-1.5 text-xs sm:text-sm max-w-2xl">
                  {profile.bio || t("profile.bioPlaceholder")}
                </p>
              </div>
            </div>

            {/* 编辑按钮 */}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsEditModalOpen(true)}
              className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl shadow-md text-xs sm:text-sm text-center active:scale-95 transition"
            >
              {t("profile.editProfile")}
            </motion.button>
          </div>
        </motion.div>

        {/* 下部分：导航栏和内容 */}
        <div className="flex-1 flex flex-col overflow-hidden rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl shadow-md dark:shadow-xl transition-colors">
          {/* 选项卡切换 */}
          <div className="flex border-b border-slate-200 dark:border-white/10 p-2 gap-2">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab("games")}
              className={`flex-1 px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${
                activeTab === "games"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md"
                  : "bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10"
              }`}
            >
              🎮 {t("profile.tabGames")}
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab("stats")}
              className={`flex-1 px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${
                activeTab === "stats"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md"
                  : "bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10"
              }`}
            >
              📊 {t("profile.tabStats")}
            </motion.button>
          </div>

          {/* 内容区域 */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {activeTab === "games" && (
              <div>
                {playedGames.length === 0 ? (
                  <div className="text-center text-slate-500 dark:text-slate-400 py-16">
                    <div className="text-5xl mb-3">🎮</div>
                    <p className="font-semibold">{t("profile.noPlayedGames")}</p>
                    <p className="text-xs mt-1 text-slate-400 dark:text-slate-500">{t("profile.noPlayedGamesDesc")}</p>
                    <Link
                      to="/"
                      className="inline-block mt-4 px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-bold shadow-md"
                    >
                      {t("profile.browseArcade")}
                    </Link>
                  </div>
                ) : (
                  <>
                    {/* 游戏网格 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                      {paginatedGames.map((game, index) => {
                        const rawManifest = getGameById(game.gameType);
                        const manifest = rawManifest ? getLocalizedManifest(rawManifest) : null;
                        return (
                          <motion.div
                            key={game.gameType}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            whileHover={{ y: -4 }}
                            onClick={() => handleViewGameDetail(game)}
                            className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-cyan-500/30 bg-slate-50 dark:bg-slate-800/70 hover:border-cyan-500 hover:shadow-lg cursor-pointer transition-all p-5"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="text-4xl">{manifest?.icon || "🎮"}</div>
                              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-green-500/15 text-green-700 dark:text-green-300 border border-green-500/30 font-mono">
                                {t("profile.bestScoreLabel")}: {game.bestScore}
                              </span>
                            </div>

                            <h3 className="text-xl font-bold text-slate-900 dark:text-cyan-400 mb-2">
                              {manifest?.name || game.gameType}
                            </h3>
                            <div className="text-slate-600 dark:text-slate-300 text-xs space-y-1 mb-4">
                              <div>{t("profile.totalPlaysLabel")}: {game.totalPlays}</div>
                              <div>{t("profile.totalDurationLabel")}: {formatDuration(game.totalDuration)}</div>
                              <div className="text-slate-400 dark:text-slate-500 font-mono">
                                {t("profile.lastPlayedLabel")}: {new Date(game.lastPlayedAt).toLocaleDateString()}
                              </div>
                            </div>

                            <button
                              type="button"
                              className="w-full py-2 rounded-xl bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/15 text-slate-900 dark:text-white font-bold text-xs transition flex items-center justify-center gap-1"
                            >
                              <span>{t("profile.viewDetail")}</span>
                              <span>→</span>
                            </button>
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* 分页 */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-center gap-3 mt-8">
                        <button
                          onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                          disabled={currentPage === 0}
                          className="px-4 py-2 bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-cyan-500/30 rounded-xl text-slate-700 dark:text-cyan-300 text-xs font-bold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                        >
                          {t("profile.prevPage")}
                        </button>
                        <span className="text-xs font-mono font-bold text-slate-500">
                          {currentPage + 1} / {totalPages}
                        </span>
                        <button
                          onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                          disabled={currentPage >= totalPages - 1}
                          className="px-4 py-2 bg-slate-100 dark:bg-slate-700/50 border border-slate-200 dark:border-cyan-500/30 rounded-xl text-slate-700 dark:text-cyan-300 text-xs font-bold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                        >
                          {t("profile.nextPage")}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {activeTab === "stats" && gameStats && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-5">
                  {t("profile.stats.statsSummary")}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* 总游戏次数 */}
                  <div className="bg-cyan-500/10 dark:bg-cyan-500/15 border border-cyan-500/30 rounded-2xl p-5 shadow-sm">
                    <div className="text-3xl mb-2">🎮</div>
                    <div className="text-cyan-700 dark:text-cyan-300 text-xs font-bold mb-1">{t("profile.stats.totalGamesPlayed")}</div>
                    <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
                      {gameStats.totalGamesPlayed}
                    </div>
                  </div>

                  {/* 总游戏时长 */}
                  <div className="bg-purple-500/10 dark:bg-purple-500/15 border border-purple-500/30 rounded-2xl p-5 shadow-sm">
                    <div className="text-3xl mb-2">⏱️</div>
                    <div className="text-purple-700 dark:text-purple-300 text-xs font-bold mb-1">{t("profile.stats.totalTimeSpent")}</div>
                    <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
                      {formatDuration(gameStats.totalPlayTime)}
                    </div>
                  </div>

                  {/* 历史最高分 */}
                  <div className="bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 rounded-2xl p-5 shadow-sm">
                    <div className="text-3xl mb-2">🏆</div>
                    <div className="text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-1">{t("profile.bestScoreLabel")}</div>
                    <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
                      {gameStats.highestScore.toLocaleString()}
                    </div>
                  </div>

                  {/* 游戏种类 */}
                  <div className="bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/30 rounded-2xl p-5 shadow-sm">
                    <div className="text-3xl mb-2">🎯</div>
                    <div className="text-amber-700 dark:text-yellow-300 text-xs font-bold mb-1">{t("profile.stats.favoriteGame")}</div>
                    <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
                      {gameStats.uniqueGamesCount}
                    </div>
                  </div>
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
          className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-6 py-3 rounded-2xl shadow-xl font-bold text-sm"
        >
          {toastMessage}
        </motion.div>
      )}
    </Layout>
  );
};
