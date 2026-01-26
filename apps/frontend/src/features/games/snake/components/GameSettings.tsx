import { motion } from "framer-motion";
import { useState } from "react";
import { Difficulty } from "../types";

interface GameSettingsProps {
  onStart: (gridSize: number, difficulty: Difficulty) => void;
}

export const GameSettings: React.FC<GameSettingsProps> = ({ onStart }) => {
  const [gridSize, setGridSize] = useState(20);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);

  const handleStart = () => {
    onStart(gridSize, difficulty);
  };

  // 预设地图尺寸选项
  const mapSizes = [
    { value: 15, label: "小 (15x15)" },
    { value: 20, label: "中 (20x20)" },
    { value: 25, label: "大 (25x25)" },
    { value: 30, label: "超大 (30x30)" }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm rounded-xl p-8 border border-cyan-500/30 shadow-[0_0_30px_rgba(0,255,255,0.2)]"
    >
      <h2 className="text-3xl font-bold text-cyan-400 mb-6 text-center">
        游戏设置
      </h2>

      <div className="space-y-6">
        {/* 地图大小 */}
        <div>
          <label className="block text-cyan-300 text-sm font-medium mb-3">
            地图大小
          </label>
          <div className="grid grid-cols-2 gap-3">
            {mapSizes.map(({ value, label }) => (
              <motion.button
                key={value}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setGridSize(value)}
                className={`
                  px-4 py-3 rounded-lg font-medium transition-all
                  ${gridSize === value
                    ? "bg-cyan-500/30 border-2 border-cyan-500 text-cyan-300 shadow-[0_0_20px_rgba(0,255,255,0.5)]"
                    : "bg-slate-700/50 border border-slate-600 text-slate-400 hover:border-slate-500"
                  }
                `}
              >
                {label}
              </motion.button>
            ))}
          </div>
        </div>

        {/* 难度选择 */}
        <div>
          <label className="block text-cyan-300 text-sm font-medium mb-3">
            选择难度
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: Difficulty.EASY, label: "简单", desc: "200ms", color: "green" },
              { value: Difficulty.MEDIUM, label: "中等", desc: "150ms", color: "yellow" },
              { value: Difficulty.HARD, label: "困难", desc: "100ms", color: "orange" },
              { value: Difficulty.EXPERT, label: "专家", desc: "70ms", color: "red" }
            ].map(({ value, label, desc, color }) => (
              <motion.button
                key={value}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setDifficulty(value)}
                className={`
                  px-4 py-3 rounded-lg font-medium transition-all
                  ${difficulty === value
                    ? color === "green" ? "bg-green-500/30 border-2 border-green-500 text-green-300 shadow-[0_0_20px_rgba(34,197,94,0.5)]"
                    : color === "yellow" ? "bg-yellow-500/30 border-2 border-yellow-500 text-yellow-300 shadow-[0_0_20px_rgba(234,179,8,0.5)]"
                    : color === "orange" ? "bg-orange-500/30 border-2 border-orange-500 text-orange-300 shadow-[0_0_20px_rgba(249,115,22,0.5)]"
                    : "bg-red-500/30 border-2 border-red-500 text-red-300 shadow-[0_0_20px_rgba(239,68,68,0.5)]"
                    : "bg-slate-700/50 border border-slate-600 text-slate-400 hover:border-slate-500"
                  }
                `}
              >
                <div>{label}</div>
                <div className="text-xs opacity-70">{desc}</div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* 开始按钮 */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleStart}
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold py-4 px-6 rounded-lg shadow-[0_0_30px_rgba(0,255,255,0.4)] hover:shadow-[0_0_40px_rgba(0,255,255,0.6)] transition-all"
        >
          开始游戏
        </motion.button>
      </div>
    </motion.div>
  );
};
