import { ScoreSyncResult } from "../../framework/useGameScoreSync";

interface GameOverModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRestart: () => void;
  score: number;
  syncResult?: ScoreSyncResult | null;
  isSavingScore?: boolean;
}

export const GameOverModal = ({
  isOpen,
  onClose,
  onRestart,
  score,
  syncResult,
  isSavingScore
}: GameOverModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-purple-400/40 bg-slate-900/95 p-8 text-center shadow-[0_0_60px_rgba(168,85,247,0.25)]">
        <p className="text-sm uppercase tracking-[0.3em] text-purple-300">Game over</p>
        <h2 className="mt-3 text-4xl font-black text-white">{score.toLocaleString()}</h2>
        <p className="mt-1 text-sm text-slate-400">本局得分</p>

        {isSavingScore && (
          <p className="mt-3 text-xs text-cyan-300 animate-pulse">正在保存战绩到云端...</p>
        )}

        {syncResult && (
          <div className="mt-3 text-xs">
            {syncResult.saved && (
              <span className="text-emerald-400">✓ 战绩已同步至个人档案</span>
            )}
            {syncResult.isGuest && (
              <span className="text-amber-400">ℹ️ 游客体验中，登录后可同步排行榜</span>
            )}
            {syncResult.error && (
              <span className="text-red-400">⚠️ {syncResult.error}</span>
            )}
          </div>
        )}

        <button
          className="mt-6 w-full rounded-lg bg-gradient-to-r from-cyan-500 to-purple-600 py-3 font-bold text-white shadow-lg hover:from-cyan-600 hover:to-purple-700 transition active:scale-95"
          onClick={onRestart}
        >
          再来一局
        </button>
        <button
          className="mt-3 text-sm text-slate-400 hover:text-white transition"
          onClick={onClose}
        >
          关闭
        </button>
      </div>
    </div>
  );
};
