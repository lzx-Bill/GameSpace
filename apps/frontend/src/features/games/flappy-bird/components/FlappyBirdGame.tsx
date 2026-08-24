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

// Web Audio API 极简纯净音频合成器（无需任何外置 mp3 依赖）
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
    startGame,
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
      // 上管道
      drawPipe(ctx, pipe.x, 0, pipe.topHeight, true);
      // 下管道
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

    // 5. 绘制地面 (Ground & Grid)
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

    // 6. 绘制小鸟 (Cyber Bird)
    drawBird(ctx, BIRD_X, birdY, birdRotation);

    // 7. 未开始时的引导提示
    if (!isPlaying && !isGameOver) {
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.roundRect?.(40, 200, CANVAS_WIDTH - 80, 120, 16);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("按空格或点击起飞", CANVAS_WIDTH / 2, 245);

      ctx.font = "14px sans-serif";
      ctx.fillStyle = "#38bdf8";
      ctx.fillText("穿过管道获得分数", CANVAS_WIDTH / 2, 280);
      ctx.restore();
    }
  };

  // 管道绘制辅助
  const drawPipe = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    height: number,
    isTop: boolean
  ) => {
    ctx.save();

    // 管道主体渐变
    const pipeGrad = ctx.createLinearGradient(x, 0, x + PIPE_WIDTH, 0);
    pipeGrad.addColorStop(0, "#059669");
    pipeGrad.addColorStop(0.3, "#34d399");
    pipeGrad.addColorStop(0.7, "#10b981");
    pipeGrad.addColorStop(1, "#047857");

    ctx.fillStyle = pipeGrad;
    ctx.fillRect(x, y, PIPE_WIDTH, height);

    // 管道边框
    ctx.strokeStyle = "#022c22";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, PIPE_WIDTH, height);

    // 管道口凸起边缘
    const capHeight = 22;
    const capExtra = 5;
    const capX = x - capExtra;
    const capY = isTop ? y + height - capHeight : y;
    const capWidth = PIPE_WIDTH + capExtra * 2;

    ctx.fillStyle = pipeGrad;
    ctx.fillRect(capX, capY, capWidth, capHeight);
    ctx.strokeRect(capX, capY, capWidth, capHeight);

    // 管道霓虹反光线
    ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 10, y);
    ctx.lineTo(x + 10, y + height);
    ctx.stroke();

    ctx.restore();
  };

  // 小鸟绘制辅助
  const drawBird = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    rotationDeg: number
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rotationDeg * Math.PI) / 180);

    // 身体 (黄色渐变)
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

    // 鸟嘴 (橙色三角形)
    ctx.fillStyle = "#ea580c";
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.lineTo(19, 5);
    ctx.lineTo(8, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 翅膀 (随飞行时间动态拍打)
    const wingYOffset = Math.sin(wingOffsetRef.current) * 4;
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.ellipse(-6, 2 + wingYOffset, 7, 4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  };

  // 获得勋章称号
  const getMedal = () => {
    if (score >= 40) return { name: "白金徽章", icon: "💎", color: "text-cyan-300" };
    if (score >= 25) return { name: "黄金徽章", icon: "🥇", color: "text-yellow-400" };
    if (score >= 10) return { name: "白银徽章", icon: "🥈", color: "text-slate-300" };
    if (score >= 5) return { name: "青铜徽章", icon: "🥉", color: "text-amber-600" };
    return null;
  };

  const medal = getMedal();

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
      statsElements={
        <>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">通过管道数:</span>
            <span className="font-bold text-cyan-300">{pipesPassed} 组</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">拍动翅膀:</span>
            <span className="font-bold text-yellow-300">{flapsCount} 次</span>
          </div>
          {medal && (
            <div className="flex justify-between items-center text-xs border-t border-white/5 pt-2">
              <span className="text-white/60">当前成就:</span>
              <span className={`font-bold flex items-center gap-1 ${medal.color}`}>
                <span>{medal.icon}</span> {medal.name}
              </span>
            </div>
          )}
        </>
      }
    >
      <div
        className="flex flex-col items-center select-none"
        onClick={handleJumpAction}
      >
        <div className="relative rounded-3xl overflow-hidden border-2 border-cyan-500/40 shadow-[0_0_50px_rgba(6,182,212,0.25)] backdrop-blur-xl cursor-pointer">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="block"
          />

          {/* 得分悬浮大字 */}
          <div className="absolute top-6 left-0 right-0 flex justify-center pointer-events-none">
            <span className="text-5xl font-black text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)] tracking-wider">
              {score}
            </span>
          </div>
        </div>

        <p className="mt-4 text-xs text-white/50 hidden sm:block">
          💡 点击画布或按 <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 font-mono">空格 / W</kbd> 起飞跳跃
        </p>
      </div>
    </GameContainer>
  );
};
