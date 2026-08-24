import React, { useEffect, useRef, useCallback } from "react";
import { GameContainer, useGameScoreSync } from "../../framework";
import { flappyBirdManifest } from "../manifest";
import {
  useFlappyBirdStore,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  GROUND_HEIGHT,
  BIRD_X,
  BIRD_RADIUS,
  PIPE_WIDTH
} from "../stores/useFlappyBirdStore";

// Web Audio API 极简纯净音频合成器
class FlappySoundPlayer {
  private ctx: AudioContext | null = null;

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

  playJump() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(750, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch {}
  }

  playPoint() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(987.77, ctx.currentTime); // B5
      osc.frequency.setValueAtTime(1318.51, ctx.currentTime + 0.08); // E6
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {}
  }

  playHit() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch {}
  }
}

const sounds = new FlappySoundPlayer();

export const FlappyBirdGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const wingOffsetRef = useRef<number>(0);
  const groundOffsetRef = useRef<number>(0);

  const {
    birdY,
    birdRotation,
    pipes,
    particles,
    score,
    highScore,
    isGameOver,
    isPaused,
    isPlaying,
    flapsCount,
    pipesPassed,
    startTime,
    jump,
    tick,
    togglePause,
    resetGame,
    addScoreParticles
  } = useFlappyBirdStore();

  const { syncScore, isSaving, lastSyncResult } = useGameScoreSync(flappyBirdManifest);

  // 键盘与操作监听
  const handleJumpAction = useCallback(() => {
    sounds.playJump();
    jump();
  }, [jump]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        handleJumpAction();
      } else if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        togglePause();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleJumpAction, togglePause]);

  // 结算自动持久化成绩
  useEffect(() => {
    if (isGameOver) {
      sounds.playHit();
      const duration = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
      syncScore({
        score,
        duration,
        extraData: { pipesPassed, flapsCount }
      }).catch(console.error);
    }
  }, [isGameOver]);

  // 主渲染与游戏时钟循环
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastTime = performance.now();

    const loop = (currentTime: number) => {
      const delta = currentTime - lastTime;
      if (delta >= 16) {
        lastTime = currentTime;

        if (isPlaying && !isGameOver && !isPaused) {
          const result = tick();
          if (result.pointScored) {
            sounds.playPoint();
            addScoreParticles(BIRD_X, birdY);
          }
          if (result.hit) {
            sounds.playHit();
          }

          wingOffsetRef.current = (wingOffsetRef.current + 0.25) % (Math.PI * 2);
          groundOffsetRef.current = (groundOffsetRef.current + 2.4) % 24;
        }

        // 绘制画面
        drawCanvas(ctx);
      }

      animationFrameRef.current = requestAnimationFrame(loop);
    };

    animationFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, isGameOver, isPaused, birdY, birdRotation, pipes, particles, score]);

  // Canvas 绘制函数
  const drawCanvas = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 1. 天空渐变背景
    const skyGradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    skyGradient.addColorStop(0, "#091e3a");
    skyGradient.addColorStop(0.6, "#1e3a8a");
    skyGradient.addColorStop(1, "#312e81");
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 2. 远景群山与城市剪影 (Parallax Skyline)
    ctx.fillStyle = "rgba(15, 23, 42, 0.6)";
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT - GROUND_HEIGHT);
    for (let x = 0; x <= CANVAS_WIDTH; x += 40) {
      const h = Math.sin(x * 0.02) * 30 + 40;
      ctx.lineTo(x, CANVAS_HEIGHT - GROUND_HEIGHT - h);
    }
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // 3. 绘制管道
    for (const pipe of pipes) {
      drawPipe(ctx, pipe.x, 0, pipe.topHeight, true);
      const bottomY = CANVAS_HEIGHT - GROUND_HEIGHT - pipe.bottomHeight;
      drawPipe(ctx, pipe.x, bottomY, pipe.bottomHeight, false);
    }

    // 4. 绘制粒子特效
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. 绘制地面
    const groundY = CANVAS_HEIGHT - GROUND_HEIGHT;
    const groundGrad = ctx.createLinearGradient(0, groundY, 0, CANVAS_HEIGHT);
    groundGrad.addColorStop(0, "#047857");
    groundGrad.addColorStop(0.15, "#065f46");
    groundGrad.addColorStop(1, "#022c22");
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, groundY, CANVAS_WIDTH, GROUND_HEIGHT);

    // 地面草坪发光顶边
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(CANVAS_WIDTH, groundY);
    ctx.stroke();

    // 地面斜纹滚动线
    ctx.strokeStyle = "rgba(52, 211, 153, 0.25)";
    ctx.lineWidth = 2;
    for (let x = -groundOffsetRef.current; x < CANVAS_WIDTH + 30; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.lineTo(x - 15, CANVAS_HEIGHT);
      ctx.stroke();
    }

    // 6. 绘制小鸟
    drawBird(ctx, BIRD_X, birdY, birdRotation);

    // 7. 未开始时的引导提示
    if (!isPlaying && !isGameOver) {
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.roundRect?.(30, 200, CANVAS_WIDTH - 60, 130, 20);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("按空格或点击起飞", CANVAS_WIDTH / 2, 250);

      ctx.font = "14px sans-serif";
      ctx.fillStyle = "#38bdf8";
      ctx.fillText("穿过高低水管挑战高分", CANVAS_WIDTH / 2, 285);
      ctx.restore();
    }
  };

  const drawPipe = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    height: number,
    isTop: boolean
  ) => {
    ctx.save();
    const pipeGrad = ctx.createLinearGradient(x, 0, x + PIPE_WIDTH, 0);
    pipeGrad.addColorStop(0, "#059669");
    pipeGrad.addColorStop(0.3, "#34d399");
    pipeGrad.addColorStop(0.7, "#10b981");
    pipeGrad.addColorStop(1, "#047857");

    ctx.fillStyle = pipeGrad;
    ctx.fillRect(x, y, PIPE_WIDTH, height);

    ctx.strokeStyle = "#022c22";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, PIPE_WIDTH, height);

    const capHeight = 22;
    const capExtra = 5;
    const capX = x - capExtra;
    const capY = isTop ? y + height - capHeight : y;
    const capWidth = PIPE_WIDTH + capExtra * 2;

    ctx.fillStyle = pipeGrad;
    ctx.fillRect(capX, capY, capWidth, capHeight);
    ctx.strokeRect(capX, capY, capWidth, capHeight);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 10, y);
    ctx.lineTo(x + 10, y + height);
    ctx.stroke();

    ctx.restore();
  };

  const drawBird = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    rotationDeg: number
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rotationDeg * Math.PI) / 180);

    const birdGrad = ctx.createRadialGradient(-3, -3, 2, 0, 0, BIRD_RADIUS);
    birdGrad.addColorStop(0, "#fde047");
    birdGrad.addColorStop(0.7, "#eab308");
    birdGrad.addColorStop(1, "#ca8a04");

    ctx.fillStyle = birdGrad;
    ctx.beginPath();
    ctx.arc(0, 0, BIRD_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#713f12";
    ctx.lineWidth = 2;
    ctx.stroke();

    // 眼睛
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(6, -5, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 瞳孔
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(8, -5, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 鸟嘴
    ctx.fillStyle = "#ea580c";
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.lineTo(19, 5);
    ctx.lineTo(8, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 翅膀
    const wingYOffset = Math.sin(wingOffsetRef.current) * 4;
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.ellipse(-6, 2 + wingYOffset, 7, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  };

  // 勋章列表
  const MEDAL_TIERS = [
    { name: "青铜勋章", icon: "🥉", req: 5, color: "text-amber-600", desc: "通过 5 组管道" },
    { name: "白银勋章", icon: "🥈", req: 10, color: "text-slate-300", desc: "通过 10 组管道" },
    { name: "黄金勋章", icon: "🥇", req: 25, color: "text-yellow-400", desc: "通过 25 组管道" },
    { name: "白金勋章", icon: "💎", req: 40, color: "text-cyan-300", desc: "通过 40 组管道" }
  ];

  return (
    <GameContainer
      manifest={flappyBirdManifest}
      score={score}
      highScore={highScore}
      isGameOver={isGameOver}
      isPaused={isPaused}
      onPauseToggle={togglePause}
      onRestart={() => {
        resetGame();
        sounds.playJump();
      }}
      syncResult={lastSyncResult}
      isSavingScore={isSaving}
      leftElements={
        <>
          <div className="text-[11px] font-black uppercase tracking-wider text-cyan-400 mb-2 flex items-center gap-1.5">
            <span>🏆</span> 飞行段位成就
          </div>
          <div className="space-y-2">
            {MEDAL_TIERS.map((tier) => {
              const isUnlocked = score >= tier.req || highScore >= tier.req;
              return (
                <div
                  key={tier.name}
                  className={`p-2.5 rounded-2xl border flex items-center justify-between transition ${
                    isUnlocked
                      ? "bg-cyan-500/10 border-cyan-500/30 shadow-sm"
                      : "bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 opacity-60"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">{tier.icon}</span>
                    <div>
                      <div className={`text-xs font-bold ${tier.color}`}>{tier.name}</div>
                      <div className="text-[10px] text-slate-500 dark:text-white/50">{tier.desc}</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-slate-700 dark:text-white">
                    {isUnlocked ? "✓ 已解锁" : `需 ${tier.req} 分`}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      }
      statsElements={
        <>
          <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100 dark:border-white/5">
            <span className="text-slate-600 dark:text-white/60">通过管道数:</span>
            <span className="font-bold text-cyan-600 dark:text-cyan-300 font-mono text-sm">{pipesPassed} 组</span>
          </div>
          <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100 dark:border-white/5">
            <span className="text-slate-600 dark:text-white/60">拍动翅膀:</span>
            <span className="font-bold text-amber-600 dark:text-yellow-300 font-mono text-sm">{flapsCount} 次</span>
          </div>
          <div className="flex justify-between items-center text-xs py-1">
            <span className="text-slate-600 dark:text-white/60">当前下落速率:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">2.4x</span>
          </div>
        </>
      }
    >
      <div
        className="flex flex-col items-center select-none"
        onClick={handleJumpAction}
      >
        <div className="relative w-full max-w-[320px] sm:max-w-[380px] rounded-3xl overflow-hidden border-2 border-cyan-500/40 shadow-[0_0_80px_rgba(6,182,212,0.3)] backdrop-blur-xl cursor-pointer touch-none">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="block w-full h-auto"
          />

          {/* 得分悬浮大字 */}
          <div className="absolute top-6 left-0 right-0 flex justify-center pointer-events-none">
            <span className="text-6xl font-black text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] tracking-wider">
              {score}
            </span>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-600 dark:text-white/60 hidden sm:block">
          💡 点击画布或按 <kbd className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-white/15 text-cyan-600 dark:text-cyan-300 font-mono font-bold">空格 / W / ↑</kbd> 起飞跳跃
        </p>
      </div>
    </GameContainer>
  );
};
