import { motion } from "framer-motion";
import { Project, ProjectStatus } from "../../features/projects";

const statusLabelMap: Record<ProjectStatus, string> = {
  PLANNING: "规划中",
  IN_PROGRESS: "进行中",
  COMPLETED: "已完成"
};

type ProjectCardProps = {
  project: Project;
  onViewDetails?: (project: Project) => void;
};

export const ProjectCard = ({ project, onViewDetails }: ProjectCardProps) => (
  <motion.div whileHover={{ y: -6 }} className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
    <div className="h-36 w-full bg-gradient-to-r from-purple-500/30 via-cyan-500/30 to-fuchsia-500/30 animate-pulse" />
    <div className="p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{project.name}</h3>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs">{statusLabelMap[project.status]}</span>
      </div>
      <p className="mt-2 text-sm text-white/60 line-clamp-2">{project.description || "暂无描述"}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-white/10 px-2 py-1 text-xs">#{tag}</span>
        ))}
      </div>
      <button
        onClick={() => onViewDetails?.(project)}
        className="mt-4 inline-block text-sm text-accent transition hover:translate-x-1"
      >
        查看详情 →
      </button>
    </div>
  </motion.div>
);
