import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import { Layout } from "../shared/components/Layout";
import { TagInput } from "../shared/components/TagInput";
import { useCreateProject } from "../features/projects/hooks";
import { ProjectStatus } from "../features/projects/types";
import { useTranslation } from "../shared/i18n";

export const ProjectCreatePage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("PLANNING");
  const [tags, setTags] = useState<string[]>([]);
  const defaultCoverId = "cover-1";

  const { mutateAsync, isPending } = useCreateProject();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    await mutateAsync({ name, description, status, coverId: defaultCoverId, tags });
    navigate("/projects");
  };

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-white/5 p-6 sm:p-8 shadow-md dark:shadow-xl max-w-2xl mx-auto transition-colors"
      >
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">{t("projects.createTitle")}</h1>
        <form onSubmit={submit} className="mt-6 grid gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-white/60 mb-1">
                {t("projects.nameInput")}
              </label>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
                placeholder={t("projects.nameInput")}
                required
                maxLength={50}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-white/60 mb-1">
                {t("projects.descInput")}
              </label>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
                className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-cyan-500 transition-colors resize-none"
                placeholder={t("projects.descInput")}
                maxLength={200}
              />
            </div>

            <div className="flex items-center gap-3">
              <label className="text-xs font-bold text-slate-600 dark:text-white/60">{t("projects.statusLabel")}</label>
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value as ProjectStatus)}
                className="rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:border-cyan-500"
              >
                <option value="PLANNING">{t("projects.planningTab")}</option>
                <option value="IN_PROGRESS">{t("projects.inProgressTab")}</option>
                <option value="COMPLETED">{t("projects.completedTab")}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-white/60 mb-1">
                Tags
              </label>
              <TagInput value={tags} onChange={setTags} />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate("/projects")}
              className="rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-white/5 px-5 py-2.5 text-sm font-bold text-slate-700 dark:text-white/70 hover:bg-slate-100 dark:hover:bg-white/10 transition"
            >
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-105 active:scale-95 transition disabled:opacity-60"
            >
              {isPending ? t("common.saving") : t("projects.createSubmit")}
            </button>
          </div>
        </form>
      </motion.div>
    </Layout>
  );
};
