import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";

import { Layout } from "../shared/components/Layout";
import { LottieLoader } from "../shared/components/LottieLoader";
import { ProjectCard } from "../shared/components/ProjectCard";
import { ProjectDetailModal } from "../shared/components/ProjectDetailModal";
import { StatCard } from "../shared/components/StatCard";
import { useAuthStore } from "../shared/stores/authStore";
import { useProjects, useProjectStats } from "../features/projects/hooks";
import { Project, ProjectStatus } from "../features/projects/types";
import { useTranslation } from "../shared/i18n";

export const ProjectsPage = () => {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  const { t } = useTranslation();
  const [status, setStatus] = useState<ProjectStatus | undefined>(undefined);
  const [tag, setTag] = useState("");
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const { data: stats } = useProjectStats(Boolean(token));
  const { data: projects, isLoading, isError, error } = useProjects(status, tag || undefined, Boolean(token));
  const isUnauthorized = axios.isAxiosError(error) && error.response?.status === 401;

  const filteredStats = useMemo(() => ({
    total: stats?.total ?? 0,
    planning: stats?.planning ?? 0,
    inProgress: stats?.inProgress ?? 0,
    completed: stats?.completed ?? 0
  }), [stats]);

  const statusFilters: { label: string; value?: ProjectStatus }[] = [
    { label: t("projects.allTab") },
    { label: t("projects.planningTab"), value: "PLANNING" },
    { label: t("projects.inProgressTab"), value: "IN_PROGRESS" },
    { label: t("projects.completedTab"), value: "COMPLETED" }
  ];

  if (!token) {
    return (
      <Layout>
        <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-white/5 p-8 shadow-md dark:shadow-xl text-center max-w-lg mx-auto mt-12 transition-colors">
          <div className="text-5xl mb-3">🔒</div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">{t("common.loginRequired")}</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-white/60">{t("common.loginToContinue")}</p>
          <Link
            className="mt-5 inline-block rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-2.5 font-bold text-white shadow-md active:scale-95 transition"
            to="/login"
          >
            {t("common.goToLogin")}
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-black text-slate-900 dark:text-white">
          {t("projects.title")}
        </motion.h1>
        <button
          onClick={() => navigate("/projects/new")}
          className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 font-bold text-white shadow-md hover:brightness-105 active:scale-95 transition"
        >
          {t("projects.newPlan")}
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("projects.allTab")} value={filteredStats.total} active={!status} onClick={() => setStatus(undefined)} />
        <StatCard label={t("projects.planningTab")} value={filteredStats.planning} active={status === "PLANNING"} onClick={() => setStatus("PLANNING")} />
        <StatCard label={t("projects.inProgressTab")} value={filteredStats.inProgress} active={status === "IN_PROGRESS"} onClick={() => setStatus("IN_PROGRESS")} />
        <StatCard label={t("projects.completedTab")} value={filteredStats.completed} active={status === "COMPLETED"} onClick={() => setStatus("COMPLETED")} />
      </div>

      <div className="mt-6 flex items-center gap-2 sm:gap-3 flex-wrap">
        {statusFilters.map((filter) => (
          <button
            key={filter.label}
            className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition ${
              status === filter.value
                ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md"
                : "bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 hover:bg-slate-200 dark:hover:bg-white/10"
            }`}
            onClick={() => setStatus(filter.value)}
          >
            {filter.label}
          </button>
        ))}
        <input
          value={tag}
          onChange={(event) => setTag(event.target.value.toLowerCase())}
          className="ml-auto w-48 rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-white/5 text-slate-900 dark:text-white px-4 py-2 text-xs sm:text-sm focus:outline-none focus:border-cyan-500 transition-colors"
          placeholder={t("projects.filterByTag")}
        />
      </div>

      {isLoading ? (
        <div className="mt-10"><LottieLoader /></div>
      ) : isUnauthorized ? (
        <div className="mt-6 rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-white/5 p-6 shadow-md">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{t("common.loginRequired")}</h3>
          <p className="mt-2 text-slate-600 dark:text-white/60">{t("common.loginToContinue")}</p>
          <Link className="mt-4 inline-block rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 font-bold text-white" to="/login">
            {t("common.goToLogin")}
          </Link>
        </div>
      ) : isError ? (
        <div className="mt-6 rounded-3xl border border-red-400/40 bg-red-500/10 p-6 text-sm text-red-600 dark:text-red-300 font-semibold">
          {t("projects.updateFailed")}
        </div>
      ) : (
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects?.length ? projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onViewDetails={(selected) => setActiveProject(selected)}
            />
          )) : (
            <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-white/5 p-8 text-center sm:col-span-2 lg:col-span-3 shadow-md">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{t("projects.noPlansTitle")}</h3>
              <p className="mt-2 text-slate-600 dark:text-white/60">{t("projects.noPlansDesc")}</p>
            </div>
          )}
        </div>
      )}
      <AnimatePresence>
        {toast ? (
          <motion.div
            className="fixed left-1/2 top-6 z-50 -translate-x-1/2"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div
              className={`rounded-full px-5 py-2 text-xs font-bold shadow-lg backdrop-blur-sm ${
                toast.type === "success"
                  ? "border border-emerald-400/40 bg-emerald-500/20 text-emerald-800 dark:text-emerald-100"
                  : "border border-rose-400/40 bg-rose-500/20 text-rose-800 dark:text-rose-100"
              }`}
            >
              {toast.message}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      {activeProject ? (
        <ProjectDetailModal
          project={activeProject}
          onClose={() => setActiveProject(null)}
          onNotify={(message, type) => {
            setToast({ message, type });
            window.setTimeout(() => setToast(null), 2000);
          }}
        />
      ) : null}
    </Layout>
  );
};
