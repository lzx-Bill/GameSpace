interface GameOverModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRestart: () => void;
  score: number;
}

export const GameOverModal = ({ isOpen, onClose, onRestart, score }: GameOverModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-purple-400/40 bg-slate-900 p-8 text-center shadow-[0_0_60px_rgba(168,85,247,0.25)]">
        <p className="text-sm uppercase tracking-[0.3em] text-purple-300">Game over</p>
        <h2 className="mt-3 text-4xl font-black text-white">{score.toLocaleString()}</h2>
        <p className="mt-1 text-sm text-slate-400">本局得分</p>
        <button className="mt-6 w-full rounded-lg bg-gradient-to-r from-cyan-500 to-purple-600 py-3 font-bold text-white" onClick={onRestart}>再来一局</button>
        <button className="mt-3 text-sm text-slate-400 hover:text-white" onClick={onClose}>关闭</button>
      </div>
    </div>
  );
};
