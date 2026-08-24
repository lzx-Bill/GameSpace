import React from "react";

export interface VirtualDPadProps {
  onUp?: () => void;
  onDown?: () => void;
  onLeft?: () => void;
  onRight?: () => void;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export const VirtualDPad: React.FC<VirtualDPadProps> = ({
  onUp,
  onDown,
  onLeft,
  onRight,
  className = "",
  size = "md"
}) => {
  const btnSize =
    size === "sm"
      ? "w-11 h-9 text-xs"
      : size === "lg"
      ? "w-16 h-13 text-base"
      : "w-14 h-11 text-sm";

  const btnStyle = `${btnSize} rounded-2xl bg-slate-200/90 hover:bg-slate-300/90 dark:bg-slate-800/90 dark:hover:bg-slate-700/90 active:bg-cyan-500 active:text-slate-950 text-slate-900 dark:text-white font-black flex flex-col items-center justify-center border border-slate-300 dark:border-white/15 shadow-md active:scale-90 transition-all`;

  return (
    <div
      className={`flex flex-col items-center gap-1.5 select-none touch-manipulation ${className}`}
    >
      {/* 向上 (Up / W) */}
      <button
        type="button"
        onClick={onUp}
        onTouchStart={(e) => {
          e.preventDefault();
          onUp?.();
        }}
        className={btnStyle}
      >
        <span>▲</span>
        <span className="text-[9px] text-cyan-600 dark:text-cyan-300 font-mono -mt-1 opacity-80">W</span>
      </button>

      {/* 左右下 (Left / Down / Right) */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onLeft}
          onTouchStart={(e) => {
            e.preventDefault();
            onLeft?.();
          }}
          className={btnStyle}
        >
          <span>◀</span>
          <span className="text-[9px] text-cyan-600 dark:text-cyan-300 font-mono -mt-1 opacity-80">A</span>
        </button>

        <button
          type="button"
          onClick={onDown}
          onTouchStart={(e) => {
            e.preventDefault();
            onDown?.();
          }}
          className={btnStyle}
        >
          <span>▼</span>
          <span className="text-[9px] text-cyan-600 dark:text-cyan-300 font-mono -mt-1 opacity-80">S</span>
        </button>

        <button
          type="button"
          onClick={onRight}
          onTouchStart={(e) => {
            e.preventDefault();
            onRight?.();
          }}
          className={btnStyle}
        >
          <span>▶</span>
          <span className="text-[9px] text-cyan-600 dark:text-cyan-300 font-mono -mt-1 opacity-80">D</span>
        </button>
      </div>
    </div>
  );
};
