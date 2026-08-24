import React, { useEffect, useRef } from "react";
import { GameContainer, useGameScoreSync } from "../../framework";
import { pacmanManifest } from "../manifest";
import {
  usePacmanStore,
  GhostEntity,
  FloatingText
} from "../stores/usePacmanStore";
import {
  MAP_COLS,
  MAP_ROWS,
  TILE_SIZE
} from "../data/map";
import { Direction } from "../utils/ghostAI";

const CANVAS_WIDTH = MAP_COLS * TILE_SIZE; // 418
const CANVAS_HEIGHT = MAP_ROWS * TILE_SIZE; // 462

class PacmanAudioEngine {
  private ctx: AudioContext | null = null;
  private lastWakaTime = 0;

  private getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playWaka() {
    const nowTime = performance.now();
    if (nowTime - this.lastWakaTime < 130) return;
    this.lastWakaTime = nowTime;

    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(540, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch {}
  }

  playPowerPellet() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(900, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch {}
  }

  playEatGhost() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch {}
  }

  playDeath() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(500, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.35, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch {}
  }
}

const pacmanAudio = new PacmanAudioEngine();

const GHOST_DESCRIPTIONS = [
  { name: "Blinky", color: "#ef4444", role: "赤影追击", desc: "直线锁定，紧追不舍" },
  { name: "Pinky", color: "#f472b6", role: "粉影伏击", desc: "预判走位，前方堵截" },
  { name: "Inky", color: "#38bdf8", role: "青影夹击", desc: "配合赤影，两面包抄" },
  { name: "Clyde", color: "#fb923c", role: "橙影巡游", desc: "远追近退，徘徊不定" }
];

export const PacmanGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<number | null>(null);

  const {
    grid,
    pacmanX,
    pacmanY,
    pacmanDir,
    mouthAngle,
    ghosts,
    floatingTexts,
    score,
    highScore,
    lives,
    dotsRemaining,
    totalDots,
    frightenedRemaining,
    isGameOver,
    isWon,
    isPaused,
    isPlaying,
    startTime,
    startGame,
    setNextDirection,
    tick,
    togglePause,
    resetGame
  } = usePacmanStore();

  const { syncScore, isSaving, lastSyncResult } = useGameScoreSync(pacmanManifest);

  useEffect(() => {
    if (!isPlaying && !isGameOver && !isWon) {
      startGame();
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        e.preventDefault();
        togglePause();
        return;
      }

      if (isPaused || isGameOver || isWon) return;

      let dir: Direction | null = null;
      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          dir = "UP";
          break;
        case "ArrowDown":
        case "s":
        case "S":
          dir = "DOWN";
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          dir = "LEFT";
          break;
        case "ArrowRight":
        case "d":
        case "D":
          dir = "RIGHT";
          break;
      }

      if (dir) {
        e.preventDefault();
        setNextDirection(dir);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPaused, isGameOver, isWon, setNextDirection, togglePause]);

  useEffect(() => {
    if (isGameOver || isWon) {
      const duration = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
      syncScore({
        score,
        duration,
        extraData: { isWon, dotsEaten: totalDots - dotsRemaining, livesRemaining: lives }
      }).catch(console.error);
    }
  }, [isGameOver, isWon]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const loop = () => {
      if (isPlaying && !isGameOver && !isWon && !isPaused) {
        const events = tick();
        if (events.dotEaten) {
          pacmanAudio.playWaka();
        }
        if (events.energizerEaten) {
          pacmanAudio.playPowerPellet();
        }
        if (events.ghostEaten !== null) {
          pacmanAudio.playEatGhost();
        }
        if (events.pacmanDied) {
          pacmanAudio.playDeath();
        }
      }

      drawGame(ctx);
      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [isPlaying, isGameOver, isWon, isPaused, pacmanX, pacmanY, pacmanDir, mouthAngle, ghosts, floatingTexts, grid]);

  const drawGame = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 背景
    ctx.fillStyle = "#030712";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 迷宫网格与豆子
    for (let r = 0; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        const tile = grid[r][c];
        const x = c * TILE_SIZE;
        const y = r * TILE_SIZE;

        if (tile === 1) {
          ctx.fillStyle = "#1e1b4b";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        } else if (tile === 2) {
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 3, 0, Math.PI * 2);
          ctx.fill();
        } else if (tile === 3) {
          const pulse = (Math.sin(performance.now() * 0.008) + 1) * 2;
          ctx.fillStyle = "#fbbf24";
          ctx.shadowColor = "#fbbf24";
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 6 + pulse * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        } else if (tile === 4) {
          ctx.strokeStyle = "#f472b6";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y + TILE_SIZE / 2);
          ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE / 2);
          ctx.stroke();
        }
      }
    }

    // 绘制 4 个幽灵
    for (const ghost of ghosts) {
      drawGhost(ctx, ghost);
    }

    // 绘制吃豆人
    drawPacman(ctx, pacmanX, pacmanY, pacmanDir, mouthAngle);

    // 浮动得分文字
    for (const txt of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = txt.alpha;
      ctx.fillStyle = txt.color;
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(txt.text, txt.x, txt.y);
      ctx.restore();
    }
  };

  const drawPacman = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    dir: Direction,
    mouth: number
  ) => {
    ctx.save();
    ctx.translate(x, y);

    let angleOffset = 0;
    if (dir === "RIGHT") angleOffset = 0;
    if (dir === "DOWN") angleOffset = 0.5 * Math.PI;
    if (dir === "LEFT") angleOffset = Math.PI;
    if (dir === "UP") angleOffset = 1.5 * Math.PI;

    ctx.fillStyle = "#facc15";
    ctx.shadowColor = "#facc15";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      TILE_SIZE / 2 - 1,
      angleOffset + mouth * Math.PI,
      angleOffset + (2 - mouth) * Math.PI
    );
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const drawGhost = (ctx: CanvasRenderingContext2D, ghost: GhostEntity) => {
    ctx.save();
    ctx.translate(ghost.x, ghost.y);

    const radius = TILE_SIZE / 2 - 1;
    const isFrightened = ghost.state === "FRIGHTENED";
    const isEaten = ghost.state === "EATEN";

    if (!isEaten) {
      if (isFrightened) {
        const isFlashing = frightenedRemaining < 2000 && Math.floor(frightenedRemaining / 200) % 2 === 0;
        ctx.fillStyle = isFlashing ? "#ffffff" : "#1d4ed8";
      } else {
        ctx.fillStyle = ghost.color;
      }

      ctx.beginPath();
      ctx.arc(0, -2, radius, Math.PI, 0, false);
      ctx.lineTo(radius, radius);
      ctx.lineTo(radius * 0.33, radius - 3);
      ctx.lineTo(0, radius);
      ctx.lineTo(-radius * 0.33, radius - 3);
      ctx.lineTo(-radius, radius);
      ctx.closePath();
      ctx.fill();
    }

    const eyeOffset = {
      UP: { x: 0, y: -2 },
      DOWN: { x: 0, y: 2 },
      LEFT: { x: -2, y: 0 },
      RIGHT: { x: 2, y: 0 }
    }[ghost.dir];

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-3.5, -2, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(3.5, -2, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isFrightened ? "#f87171" : "#1e3a8a";
    ctx.beginPath();
    ctx.arc(-3.5 + eyeOffset.x * 0.7, -2 + eyeOffset.y * 0.7, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(3.5 + eyeOffset.x * 0.7, -2 + eyeOffset.y * 0.7, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  return (
    <GameContainer
      manifest={pacmanManifest}
      score={score}
      highScore={highScore}
      isGameOver={isGameOver || isWon}
      isPaused={isPaused}
      onPauseToggle={togglePause}
      onRestart={resetGame}
      syncResult={lastSyncResult}
      isSavingScore={isSaving}
      leftElements={
        <>
          <div className="text-[11px] font-black uppercase tracking-wider text-cyan-400 mb-2 flex items-center gap-1.5">
            <span>👻</span> 幽灵图鉴与性格 AI
          </div>
          <div className="space-y-1.5">
            {GHOST_DESCRIPTIONS.map((g) => (
              <div
                key={g.name}
                className="p-2.5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-3.5 h-3.5 rounded-full shadow-md"
                    style={{ backgroundColor: g.color }}
                  />
                  <div>
                    <div className="text-xs font-bold text-white">{g.name} · {g.role}</div>
                    <div className="text-[10px] text-white/50">{g.desc}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-2xl bg-white/5 border border-white/5 text-xs text-white/70 space-y-1.5 mt-3">
            <div className="font-bold text-white flex items-center gap-1">
              <span>⚡</span> 能量豆反杀连击
            </div>
            <p className="text-[11px] text-white/50 leading-relaxed">
              吃大能量豆后幽灵变蓝，连续吃幽灵分值按指数翻倍：200 $\to$ 400 $\to$ 800 $\to$ 1600！
            </p>
          </div>
        </>
      }
      statsElements={
        <>
          <div className="flex justify-between items-center text-xs py-1 border-b border-white/5">
            <span className="text-white/60">剩余生命:</span>
            <span className="text-yellow-400 font-bold tracking-widest font-mono">
              {"🟡 ".repeat(Math.max(0, lives))}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs py-1 border-b border-white/5">
            <span className="text-white/60">剩余豆子:</span>
            <span className="font-bold text-cyan-300 font-mono text-sm">
              {dotsRemaining} <span className="text-white/40 font-normal text-xs">/ {totalDots}</span>
            </span>
          </div>
          {frightenedRemaining > 0 && (
            <div className="flex justify-between items-center text-xs bg-blue-950/70 p-2 rounded-xl border border-blue-500/40">
              <span className="text-blue-300 font-bold">⚡ 反杀狂暴:</span>
              <span className="font-bold text-cyan-300 animate-pulse font-mono text-sm">
                {(frightenedRemaining / 1000).toFixed(1)}s
              </span>
            </div>
          )}
        </>
      }
    >
      <div className="flex flex-col items-center select-none max-w-md w-full">
        {/* 迷宫画布 (大号全屏适配) */}
        <div className="relative rounded-3xl overflow-hidden border-2 border-cyan-500/40 shadow-[0_0_80px_rgba(6,182,212,0.3)] bg-slate-950/95 backdrop-blur-xl">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="block"
          />

          {isWon && (
            <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-30 animate-in fade-in">
              <div className="text-6xl mb-2 animate-bounce">🏆</div>
              <h3 className="text-3xl font-black text-white mb-1">大获全胜！</h3>
              <p className="text-sm text-cyan-300 mb-6">你吃光了迷宫中的所有豆子！</p>
              <button
                type="button"
                onClick={resetGame}
                className="px-8 py-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-500 font-black text-slate-950 shadow-xl shadow-cyan-500/30 hover:scale-105 transition"
              >
                再来一局
              </button>
            </div>
          )}
        </div>

        {/* 移动端虚拟方向键 */}
        <div className="mt-4 flex flex-col items-center gap-1.5 sm:hidden">
          <button
            type="button"
            onClick={() => setNextDirection("UP")}
            className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
          >
            ▲
          </button>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setNextDirection("LEFT")}
              className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
            >
              ◀
            </button>
            <button
              type="button"
              onClick={() => setNextDirection("DOWN")}
              className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
            >
              ▼
            </button>
            <button
              type="button"
              onClick={() => setNextDirection("RIGHT")}
              className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
            >
              ▶
            </button>
          </div>
        </div>

        <p className="mt-3 text-xs text-white/60 hidden sm:block">
          💡 使用 <kbd className="px-2 py-0.5 rounded-lg bg-white/15 text-cyan-300 font-mono font-bold">W / A / S / D</kbd> 或方向键控制吃豆人走位
        </p>
      </div>
    </GameContainer>
  );
};
