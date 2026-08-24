import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import type { UserProfile, UpdateProfileRequest } from "../types";
import { useTranslation } from "../../../shared/i18n";

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSave: (data: UpdateProfileRequest) => Promise<void>;
}

export const EditProfileModal = ({ isOpen, onClose, profile, onSave }: EditProfileModalProps) => {
  const { t } = useTranslation();
  const [nickname, setNickname] = useState(profile.nickname || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [avatar, setAvatar] = useState(profile.avatar || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave({ nickname, bio, avatar });
      onClose();
    } catch (error) {
      console.error("Save failed:", error);
    } finally {
      setIsSaving(false);
    }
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
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-cyan-500/30 shadow-2xl max-w-lg w-full p-6 transition-colors"
            >
              <h2 className="text-2xl font-black text-slate-900 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-cyan-400 dark:to-purple-400 mb-6">
                {t("profile.editModal.title")}
              </h2>

              <div className="space-y-4">
                {/* 昵称 */}
                <div>
                  <label className="block text-slate-700 dark:text-cyan-300 text-xs font-bold mb-1.5">
                    {t("profile.editModal.nickname")}
                  </label>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-cyan-500/30 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                    placeholder={t("profile.editModal.nicknamePlaceholder")}
                  />
                </div>

                {/* 简介 */}
                <div>
                  <label className="block text-slate-700 dark:text-cyan-300 text-xs font-bold mb-1.5">
                    {t("profile.editModal.bio")}
                  </label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-cyan-500/30 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors resize-none"
                    placeholder={t("profile.editModal.bioPlaceholder")}
                  />
                </div>

                {/* 头像URL */}
                <div>
                  <label className="block text-slate-700 dark:text-cyan-300 text-xs font-bold mb-1.5">
                    {t("profile.editModal.avatarUrl")}
                  </label>
                  <input
                    type="text"
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-cyan-500/30 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                    placeholder={t("profile.editModal.avatarUrlPlaceholder")}
                  />
                </div>
              </div>

              {/* 按钮组 */}
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                >
                  {t("profile.editModal.cancelButton")}
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-sm rounded-xl shadow-md transition-all disabled:opacity-50"
                >
                  {isSaving ? t("common.saving") : t("profile.editModal.saveButton")}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
