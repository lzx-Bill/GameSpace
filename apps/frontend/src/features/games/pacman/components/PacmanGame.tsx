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
  TILE_SIZE,
  TileType
} from "../data/map";
import { Direction } from "../utils/ghostAI";

const CANVAS_WIDTH = MAP_COLS * TILE_SIZE; // 342
const CANVAS_HEIGHT = MAP_ROWS * TILE_SIZE; // 378

// Web Audio API 纯净音效合成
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

  // 初始自动开局
  useEffect(() => {
    if (!isPlaying && !isGameOver && !isWon) {
      startGame();
    }
  }, []);

  // 键盘操作监听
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

  // 战绩结算持久化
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

  // 游戏主渲染时钟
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

  // 绘制迷宫、豆子、幽灵、吃豆人
  const drawGame = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 1. 背景
    ctx.fillStyle = "#030712";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 2. 绘制迷宫网格与豆子
    for (let r = 0; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        const tile = grid[r][c];
        const x = c * TILE_SIZE;
        const y = r * TILE_SIZE;

        if (tile === 1) {
          // 霓虹蓝色墙体
          ctx.fillStyle = "#1e1b4b";
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        } else if (tile === 2) {
          // 普通小豆子
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (tile === 3) {
          // 大能量豆 (呼吸闪烁)
          const pulse = (Math.sin(performance.now() * 0.008) + 1) * 2;
          ctx.fillStyle = "#fbbf24";
          ctx.shadowColor = "#fbbf24";
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 5 + pulse * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        } else if (tile === 4) {
          // 幽灵房门
          ctx.strokeStyle = "#f472b6";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y + TILE_SIZE / 2);
          ctx.lineTo(x + TILE_SIZE, y + TILE_SIZE / 2);
          ctx.stroke();
        }
      }
    }

    // 3. 绘制 4 个幽灵
    for (const ghost of ghosts) {
      drawGhost(ctx, ghost);
    }

    // 4. 绘制吃豆人 (Pac-Man)
    drawPacman(ctx, pacmanX, pacmanY, pacmanDir, mouthAngle);

    // 5. 绘制得分悬浮文字
    for (const txt of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = txt.alpha;
      ctx.fillStyle = txt.color;
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(txt.text, txt.x, txt.y);
      ctx.restore();
    }
  };

  // 绘制吃豆人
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
    ctx.shadowBlur = 10;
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

  // 绘制幽灵
  const drawGhost = (ctx: CanvasRenderingContext2D, ghost: GhostEntity) => {
    ctx.save();
    ctx.translate(ghost.x, ghost.y);

    const radius = TILE_SIZE / 2 - 1;
    const isFrightened = ghost.state === "FRIGHTENED";
    const isEaten = ghost.state === "EATEN";

    if (!isEaten) {
      // 身体颜色
      if (isFrightened) {
        // 临近恢复时白蓝闪烁
        const isFlashing = frightenedRemaining < 2000 && Math.floor(frightenedRemaining / 200) % 2 === 0;
        ctx.fillStyle = isFlashing ? "#ffffff" : "#1d4ed8";
      } else {
        ctx.fillStyle = ghost.color;
      }

      // 圆顶与下摆波浪裙边
      ctx.beginPath();
      ctx.arc(0, -2, radius, Math.PI, 0, false);
      ctx.lineTo(radius, radius);
      // 底部 3 个波浪
      ctx.lineTo(radius * 0.33, radius - 3);
      ctx.lineTo(0, radius);
      ctx.lineTo(-radius * 0.33, radius - 3);
      ctx.lineTo(-radius, radius);
      ctx.closePath();
      ctx.fill();
    }

    // 绘制眼睛 (眼白 + 瞳孔)
    const eyeOffset = {
      UP: { x: 0, y: -2 },
      DOWN: { x: 0, y: 2 },
      LEFT: { x: -2, y: 0 },
      RIGHT: { x: 2, y: 0 }
    }[ghost.dir];

    // 左眼白
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-3, -2, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 右眼白
    ctx.beginPath();
    ctx.arc(3, -2, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 瞳孔
    ctx.fillStyle = isFrightened ? "#f87171" : "#1e3a8a";
    ctx.beginPath();
    ctx.arc(-3 + eyeOffset.x * 0.6, -2 + eyeOffset.y * 0.6, 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(3 + eyeOffset.x * 0.6, -2 + eyeOffset.y * 0.6, 1.2, 0, Math.PI * 2);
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
      statsElements={
        <>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">剩余生命:</span>
            <span className="text-yellow-400 font-bold tracking-widest">
              {"🟡 ".repeat(Math.max(0, lives))}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">剩余豆子:</span>
            <span className="font-bold text-cyan-300">
              {dotsRemaining} <span className="text-white/40 font-normal">/ {totalDots}</span>
            </span>
          </div>
          {frightenedRemaining > 0 && (
            <div className="flex justify-between items-center text-xs bg-blue-950/60 p-1.5 rounded-lg border border-blue-500/30">
              <span className="text-blue-300">⚡ 反杀狂暴:</span>
              <span className="font-bold text-cyan-300 animate-pulse">
                {(frightenedRemaining / 1000).toFixed(1)}s
              </span>
            </div>
          )}
        </>
      }
    >
      <div className="flex flex-col items-center select-none max-w-sm w-full">
        {/* 迷宫画布 */}
        <div className="relative rounded-3xl overflow-hidden border-2 border-cyan-500/40 shadow-[0_0_60px_rgba(6,182,212,0.25)] bg-slate-950/90 backdrop-blur-xl">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="block"
          />

          {/* 获胜通关浮层 */}
          {isWon && (
            <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-30">
              <div className="text-5xl mb-2 animate-bounce">🏆</div>
              <h3 className="text-2xl font-black text-white mb-1">大获全胜！</h3>
              <p className="text-xs text-cyan-300 mb-4">你吃光了迷宫中的所有豆子！</p>
              <button
                onClick={resetGame}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 font-bold text-slate-950 shadow-lg hover:scale-105 transition"
              >
                再来一局
              </button>
            </div>
          )}
        </div>

        {/* 移动端虚拟方向键 */}
        <div className="mt-4 flex flex-col items-center gap-1.5 sm:hidden">
          <button
            onClick={() => setNextDirection("UP")}
            className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
          >
            ▲
          </button>
          <div className="flex gap-4">
            <button
              onClick={() => setNextDirection("LEFT")}
              className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
            >
              ◀
            </button>
            <button
              onClick={() => setNextDirection("DOWN")}
              className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
            >
              ▼
            </button>
            <button
              onClick={() => setNextDirection("RIGHT")}
              className="w-16 h-12 rounded-xl bg-white/10 active:bg-white/20 text-white font-bold flex items-center justify-center border border-white/10"
            >
              ▶
            </button>
          </div>
        </div>

        <p className="mt-3 text-xs text-white/50 hidden sm:block">
          💡 使用 <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 font-mono">W / A / S / D</kbd> 或方向键控制吃豆人走位与反杀
        </p>
      </div>
    </GameContainer>
  );
};
