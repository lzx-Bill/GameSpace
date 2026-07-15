import { useTetrisGameStore } from "../stores";

export const GameControls = () => {
  const { movePiece, rotatePiece, softDrop, hardDrop, holdPiece } = useTetrisGameStore();

  return (
    <div className="tetris-stats">
      <h3 className="mb-3 text-lg font-bold text-cyan-400">操作</h3>
      <div className="grid grid-cols-3 gap-2">
        <button className="control-btn bg-slate-700 text-white" onClick={() => movePiece(-1)} aria-label="左移">←</button>
        <button className="control-btn bg-purple-600 text-white" onClick={rotatePiece} aria-label="旋转">↻</button>
        <button className="control-btn bg-slate-700 text-white" onClick={() => movePiece(1)} aria-label="右移">→</button>
        <button className="control-btn bg-slate-700 text-white" onClick={holdPiece} aria-label="暂存">H</button>
        <button className="control-btn bg-cyan-700 text-white" onClick={softDrop} aria-label="下移">↓</button>
        <button className="control-btn bg-cyan-500 text-slate-950" onClick={hardDrop} aria-label="硬降">⇊</button>
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-400">方向键移动 · 空格硬降 · Shift 暂存 · P 暂停</p>
    </div>
  );
};
