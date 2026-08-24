import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";

import { Layout } from "../shared/components/Layout";
import { LottieLoader } from "../shared/components/LottieLoader";
import { useProject, useUpdateProject } from "../features/projects/hooks";
import { ProjectStatus } from "../features/projects/types";
import { useTranslation } from "../shared/i18n";

export const ProjectDetailPage = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const { data: project, isLoading } = useProject(id ?? "", Boolean(id));
  const [status, setStatus] = useState<ProjectStatus>("PLANNING");
  const { mutateAsync, isPending } = useUpdateProject(id ?? "");

  const statusLabelMap: Record<ProjectStatus, string> = {
    PLANNING: t("projects.planningTab"),
    IN_PROGRESS: t("projects.inProgressTab"),
    COMPLETED: t("projects.completedTab")
  };

  useEffect(() => {
    if (project?.status) {
      setStatus(project.status);
    }
  }, [project]);

  const updateStatus = async (nextStatus: ProjectStatus) => {
    if (!project) {
      return;
    }
    setStatus(nextStatus);
    await mutateAsync({
      name: project.name,
      description: project.description,
      status: nextStatus,
      coverId: project.coverId,
      tags: project.tags,
      dueDate: project.dueDate ?? undefined
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <LottieLoader />
      </Layout>
    );
  }

  if (!project) {
    return (
      <Layout>
        <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-white/5 p-8 text-center text-slate-800 dark:text-white shadow-md">
          {t("projects.projectNotFound")}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-white/5 overflow-hidden shadow-md dark:shadow-xl transition-colors">
          <div className="h-40 w-full bg-gradient-to-r from-purple-500/30 via-cyan-500/30 to-fuchsia-500/30 animate-pulse" />
          <div className="p-6">
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">{project.name}</h1>
            <p className="mt-2 text-slate-600 dark:text-white/60">{project.description || t("projects.noDescription")}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-slate-100 dark:bg-white/10 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-white/80">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-white/5 p-6 shadow-md transition-colors">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t("projects.statusSection")}</h3>
            <select
              value={status}
              disabled={isPending}
              onChange={(event) => updateStatus(event.target.value as ProjectStatus)}
              className="mt-2 w-full rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:border-cyan-500"
            >
              <option value="PLANNING">{statusLabelMap.PLANNING}</option>
              <option value="IN_PROGRESS">{statusLabelMap.IN_PROGRESS}</option>
              <option value="COMPLETED">{statusLabelMap.COMPLETED}</option>
            </select>
            <p className="mt-2 text-xs text-slate-500 dark:text-white/50">{t("projects.statusHint")}</p>
          </div>

          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-white/5 p-6 shadow-md transition-colors">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t("projects.gameEntrance")}</h3>
            <p className="mt-2 text-slate-600 dark:text-white/60 text-sm">{t("projects.gameEntranceDesc")}</p>
            <button className="mt-4 rounded-xl bg-slate-100 dark:bg-white/10 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-white/70">
              {t("common.comingSoon")}
            </button>
          </div>
        </div>
      </motion.div>
    </Layout>
  );
};
