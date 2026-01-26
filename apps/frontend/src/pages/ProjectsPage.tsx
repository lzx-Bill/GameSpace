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

const statusFilters: { label: string; value?: ProjectStatus }[] = [
  { label: "全部" },
  { label: "规划中", value: "PLANNING" },
  { label: "进行中", value: "IN_PROGRESS" },
  { label: "已完成", value: "COMPLETED" }
];

export const ProjectsPage = () => {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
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

  if (!token) {
    return (
      <Layout>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
          <h1 className="text-2xl font-semibold">请先登录</h1>
          <p className="mt-2 text-white/60">登录后才能管理你的 Plan。</p>
          <Link className="mt-4 inline-block rounded-lg bg-accent px-4 py-2" to="/login">去登录</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-semibold">项目管理</motion.h1>
        <button onClick={() => navigate("/projects/new")} className="rounded-lg bg-accent px-4 py-2">新建 Plan</button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="全部" value={filteredStats.total} active={!status} onClick={() => setStatus(undefined)} />
        <StatCard label="规划中" value={filteredStats.planning} active={status === "PLANNING"} onClick={() => setStatus("PLANNING")} />
        <StatCard label="进行中" value={filteredStats.inProgress} active={status === "IN_PROGRESS"} onClick={() => setStatus("IN_PROGRESS")} />
        <StatCard label="已完成" value={filteredStats.completed} active={status === "COMPLETED"} onClick={() => setStatus("COMPLETED")} />
      </div>

      <div className="mt-6 flex items-center gap-3">
        {statusFilters.map((filter) => (
          <button
            key={filter.label}
            className={`rounded-full px-4 py-2 text-sm ${status === filter.value ? "bg-accent" : "bg-white/10"}`}
            onClick={() => setStatus(filter.value)}
          >
            {filter.label}
          </button>
        ))}
        <input
          value={tag}
          onChange={(event) => setTag(event.target.value.toLowerCase())}
          className="ml-auto w-48 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm"
          placeholder="按标签筛选"
        />
      </div>

      {isLoading ? (
        <div className="mt-10"><LottieLoader /></div>
      ) : isUnauthorized ? (
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h3 className="text-xl font-semibold">请先登录</h3>
          <p className="mt-2 text-white/60">登录后才能查看你的 Plan 列表。</p>
          <Link className="mt-4 inline-block rounded-lg bg-accent px-4 py-2" to="/login">去登录</Link>
        </div>
      ) : isError ? (
        <div className="mt-6 rounded-2xl border border-red-400/40 bg-red-500/10 p-6 text-sm text-red-200">
          获取 Plan 列表失败，请稍后重试。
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
            <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
              <h3 className="text-xl font-semibold">暂无 Plan</h3>
              <p className="mt-2 text-white/60">创建你的第一个 Plan 开始使用。</p>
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
              className={`rounded-full px-4 py-2 text-xs shadow-lg backdrop-blur-sm ${
                toast.type === "success"
                  ? "border border-emerald-400/40 bg-emerald-500/20 text-emerald-100"
                  : "border border-rose-400/40 bg-rose-500/20 text-rose-100"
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
