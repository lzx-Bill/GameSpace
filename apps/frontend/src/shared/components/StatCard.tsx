import { motion } from "framer-motion";

export const StatCard = ({ label, value, active, onClick }: { label: string; value: number; active?: boolean; onClick?: () => void }) => (
  <motion.button
    whileHover={{ scale: 1.03 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-left transition ${active ? "shadow-glow" : ""}`}
  >
    <div className="text-xs uppercase tracking-widest text-white/50">{label}</div>
    <div className="mt-2 text-2xl font-semibold">{value}</div>
  </motion.button>
);
