import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import gsap from "gsap";

interface GameStatsProps {
  score: number;
  foodEaten: number;
  maxCombo: number;
  currentCombo: number;
  length: number;
  moves: number;
}

export const GameStats: React.FC<GameStatsProps> = ({
  score,
  foodEaten,
  maxCombo,
  currentCombo,
  length,
  moves
}) => {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    gsap.to({ value: displayScore }, {
      value: score,
      duration: 0.5,
      onUpdate: function() {
        setDisplayScore(Math.floor(this.targets()[0].value));
      }
    });
  }, [score]);

  const stats = [
    { label: "分数", value: displayScore, color: "cyan", icon: "🎯" },
    { label: "长度", value: length, color: "green", icon: "📏" },
    { label: "食物", value: foodEaten, color: "pink", icon: "🍎" },
    { label: "连击", value: currentCombo, color: "yellow", icon: "⚡" },
    { label: "最高连击", value: maxCombo, color: "purple", icon: "🔥" },
    { label: "步数", value: moves, color: "blue", icon: "👣" }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className={`
            bg-gradient-to-br from-slate-800/70 to-slate-900/70 
            backdrop-blur-sm rounded-lg p-4 
            border border-${stat.color}-500/30 
            shadow-[0_0_20px_rgba(var(--tw-${stat.color}-500),0.2)]
            hover:shadow-[0_0_30px_rgba(var(--tw-${stat.color}-500),0.4)]
            transition-all duration-300
          `}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">{stat.label}</span>
            <span className="text-2xl">{stat.icon}</span>
          </div>
          <div className={`text-3xl font-bold text-${stat.color}-400`}>
            {stat.value}
          </div>
        </motion.div>
      ))}

      {/* 连击动画 */}
      <AnimatePresence>
        {currentCombo > 1 && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            className="col-span-2 md:col-span-3 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500 rounded-lg p-4 text-center"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 0.5 }}
              className="text-yellow-400 font-bold text-2xl"
            >
              🔥 {currentCombo}x 连击！🔥
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
