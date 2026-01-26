import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { projectCovers } from "../../config/covers";
import { useUpdateProject } from "../../features/projects";
import { Project, ProjectStatus } from "../../features/projects";

const statusLabelMap: Record<ProjectStatus, string> = {
  PLANNING: "规划中",
  IN_PROGRESS: "进行中",
  COMPLETED: "已完成"
};

type ProjectDetailModalProps = {
  project: Project;
  onClose: () => void;
  onNotify: (message: string, type: "success" | "error") => void;
};

export const ProjectDetailModal = ({ project, onClose, onNotify }: ProjectDetailModalProps) => {
  const [status, setStatus] = useState<ProjectStatus>(project.status);
  const [dueDate, setDueDate] = useState<string>(project.dueDate ? project.dueDate.slice(0, 10) : "");
  const { mutateAsync, isPending } = useUpdateProject(project.id);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  useEffect(() => {
    setStatus(project.status);
    setDueDate(project.dueDate ? project.dueDate.slice(0, 10) : "");
  }, [project]);

  const cover = projectCovers.find((item) => item.id === project.coverId);
  const resolvedDueDate = useMemo(() => (dueDate ? new Date(dueDate).toISOString() : undefined), [dueDate]);

  const handleSave = async () => {
    try {
      await mutateAsync({
        name: project.name,
        description: project.description,
        status,
        coverId: project.coverId,
        tags: project.tags,
        dueDate: resolvedDueDate
      });
      onNotify("修改成功", "success");
      onClose();
    } catch {
      onNotify("修改失败", "error");
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="relative w-[92%] max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-slate-900/95 shadow-2xl"
          initial={{ y: 30, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 20, opacity: 0, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 180, damping: 18 }}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="relative h-44 w-full overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/40 via-cyan-500/40 to-fuchsia-500/40 animate-pulse" />
            {cover?.src ? (
              <img src={cover.src} alt={project.name} className="absolute inset-0 h-full w-full object-cover mix-blend-screen opacity-70" />
            ) : null}
            <div className="absolute inset-0 bg-slate-950/50" />
            <button
              onClick={onClose}
              className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs text-white/80 transition hover:bg-white/20"
            >
              关闭
            </button>
          </div>


          <div className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-white">{project.name}</h2>
                <p className="mt-2 text-sm text-white/60">{project.description || "暂无描述"}</p>
              </div>
              <span className="rounded-full bg-white/10 px-4 py-2 text-xs text-white/80">
                {statusLabelMap[status]}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {project.tags.length ? project.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">#{tag}</span>
              )) : (
                <span className="text-xs text-white/40">未设置标签</span>
              )}
            </div>

            <div className="mt-6 grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/70 sm:grid-cols-2">
              <div>
                <div className="text-xs text-white/40">状态</div>
                <select
                  value={status}
                  disabled={isPending}
                  onChange={(event) => setStatus(event.target.value as ProjectStatus)}
                  className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 text-white px-3 py-2"
                >
                  <option value="PLANNING">{statusLabelMap.PLANNING}</option>
                  <option value="IN_PROGRESS">{statusLabelMap.IN_PROGRESS}</option>
                  <option value="COMPLETED">{statusLabelMap.COMPLETED}</option>
                </select>
              </div>
              <div>
                <div className="text-xs text-white/40">计划时间</div>
                <input
                  type="date"
                  value={dueDate}
                  disabled={isPending}
                  onChange={(event) => setDueDate(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 text-white px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs text-white/40">最后更新</div>
                <div className="mt-1 text-white/80">{new Date(project.updatedAt).toLocaleString()}</div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={onClose}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 transition hover:bg-white/10"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                disabled={isPending}
                className="rounded-full bg-accent px-5 py-2 text-sm text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? "保存中..." : "保存修改"}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
