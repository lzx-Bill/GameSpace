import { motion } from "framer-motion";

export const StatCard = ({ label, value, active, onClick }: { label: string; value: number; active?: boolean; onClick?: () => void }) => (
  <motion.button
    whileHover={{ scale: 1.03 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`rounded-2xl border px-5 py-4 text-left transition-all duration-200 ${
      active
        ? "border-cyan-500 bg-cyan-500/10 dark:bg-cyan-500/15 shadow-glow"
        : "border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 shadow-sm dark:shadow-none"
    }`}
  >
    <div className="text-xs uppercase tracking-widest text-slate-500 dark:text-white/50 font-semibold">{label}</div>
    <div className="mt-2 text-2xl font-black text-slate-900 dark:text-white">{value}</div>
  </motion.button>
);
