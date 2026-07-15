import { Difficulty } from "../types";

interface GameSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsChange: (difficulty: Difficulty) => void;
}

export const GameSettings = ({ isOpen, onClose, onSettingsChange }: GameSettingsProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-cyan-400/30 bg-slate-900 p-6 shadow-[0_0_50px_rgba(34,211,238,0.2)]">
        <h2 className="mb-4 text-2xl font-bold text-white">下落速度</h2>
        <div className="grid grid-cols-2 gap-3">
          {Object.values(Difficulty).map((difficulty) => (
            <button
              key={difficulty}
              className="rounded-lg border border-slate-700 px-4 py-3 text-sm text-slate-200 hover:border-cyan-400 hover:text-cyan-300"
              onClick={() => { onSettingsChange(difficulty); onClose(); }}
            >
              {difficulty}
            </button>
          ))}
        </div>
        <button className="mt-4 w-full text-sm text-slate-400 hover:text-white" onClick={onClose}>取消</button>
      </div>
    </div>
  );
};
