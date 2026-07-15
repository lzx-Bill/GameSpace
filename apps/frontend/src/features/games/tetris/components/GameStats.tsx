import { useTetrisGameStore } from "../stores";

export const GameStats: React.FC = () => {
  const { score, level, lines, combo, maxCombo, tSpins, hardDrops } = useTetrisGameStore();

  return (
    <div className="tetris-stats space-y-4">
      <div>
        <h3 className="text-cyan-400 font-bold text-lg mb-3">游戏统计</h3>

        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-400">得分:</span>
            <span className="text-white font-bold">{score.toLocaleString()}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">等级:</span>
            <span className="text-white font-bold">{level}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">消行:</span>
            <span className="text-white font-bold">{lines}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">连击:</span>
            <span className="text-yellow-400 font-bold">{combo}x</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">最高连击:</span>
            <span className="text-yellow-400 font-bold">{maxCombo}x</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">T-Spin:</span>
            <span className="text-purple-400 font-bold">{tSpins}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">硬降:</span>
            <span className="text-cyan-400 font-bold">{hardDrops}</span>
          </div>
        </div>
      </div>
    </div>
  );
};