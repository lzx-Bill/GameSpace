import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";

import { Layout } from "../shared/components/Layout";
import { LottieLoader } from "../shared/components/LottieLoader";
import { useProject, useUpdateProject } from "../features/projects/hooks";
import { ProjectStatus } from "../features/projects/types";

const statusLabelMap: Record<ProjectStatus, string> = {
  PLANNING: "规划中",
  IN_PROGRESS: "进行中",
  COMPLETED: "已完成"
};

export const ProjectDetailPage = () => {
  const { id } = useParams();
  const { data: project, isLoading } = useProject(id ?? "", Boolean(id));
  const [status, setStatus] = useState<ProjectStatus>("PLANNING");
  const { mutateAsync, isPending } = useUpdateProject(id ?? "");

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
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8">项目不存在。</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
          <div className="h-40 w-full bg-gradient-to-r from-purple-500/30 via-cyan-500/30 to-fuchsia-500/30 animate-pulse" />
          <div className="p-6">
            <h1 className="text-3xl font-semibold">{project.name}</h1>
            <p className="mt-2 text-white/60">{project.description || "暂无描述"}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-white/10 px-3 py-1 text-xs">#{tag}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h3 className="text-lg font-semibold">状态</h3>
            <select
              value={status}
              disabled={isPending}
              onChange={(event) => updateStatus(event.target.value as ProjectStatus)}
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 text-white px-3 py-2"
            >
              <option value="PLANNING">{statusLabelMap.PLANNING}</option>
              <option value="IN_PROGRESS">{statusLabelMap.IN_PROGRESS}</option>
              <option value="COMPLETED">{statusLabelMap.COMPLETED}</option>
            </select>
            <p className="mt-2 text-xs text-white/50">状态由用户手动调整。</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h3 className="text-lg font-semibold">游戏入口</h3>
            <p className="mt-2 text-white/60">游戏模块将在这里展示。</p>
            <button className="mt-4 rounded-lg bg-white/10 px-4 py-2 text-sm">即将开放</button>
          </div>
        </div>
      </motion.div>
    </Layout>
  );
};
