import { motion } from "framer-motion";
import { Project, ProjectStatus } from "../../features/projects";
import { useTranslation } from "../i18n";

type ProjectCardProps = {
  project: Project;
  onViewDetails?: (project: Project) => void;
};

export const ProjectCard = ({ project, onViewDetails }: ProjectCardProps) => {
  const { t } = useTranslation();

  const getStatusLabel = (status: ProjectStatus) => {
    switch (status) {
      case "PLANNING":
        return t("projects.planningTab");
      case "IN_PROGRESS":
        return t("projects.inProgressTab");
      case "COMPLETED":
        return t("projects.completedTab");
      default:
        return status;
    }
  };

  return (
    <motion.div
      whileHover={{ y: -6 }}
      className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-white/5 overflow-hidden shadow-sm dark:shadow-none transition-all duration-200"
    >
      <div className="h-36 w-full bg-gradient-to-r from-purple-500/30 via-cyan-500/30 to-fuchsia-500/30 animate-pulse" />
      <div className="p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{project.name}</h3>
          <span className="rounded-full bg-slate-100 dark:bg-white/10 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-white/80">
            {getStatusLabel(project.status)}
          </span>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-white/60 line-clamp-2">
          {project.description || t("projects.noDescription")}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-slate-100 dark:bg-white/10 px-2 py-1 text-xs font-medium text-slate-600 dark:text-white/70"
            >
              #{tag}
            </span>
          ))}
        </div>
        <button
          onClick={() => onViewDetails?.(project)}
          className="mt-4 inline-block text-sm font-semibold text-cyan-600 dark:text-accent transition hover:translate-x-1"
        >
          {t("projects.viewDetails")}
        </button>
      </div>
    </motion.div>
  );
};
