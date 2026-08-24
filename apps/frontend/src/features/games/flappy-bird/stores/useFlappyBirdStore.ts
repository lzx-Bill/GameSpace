import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Pipe {
  id: number;
  x: number;
  topHeight: number;
  bottomHeight: number;
  passed: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
}

export interface FlappyBirdState {
  birdY: number;
  birdVelocity: number;
  birdRotation: number;
  pipes: Pipe[];
  particles: Particle[];
  score: number;
  highScore: number;
  isGameOver: boolean;
  isPaused: boolean;
  isPlaying: boolean;
  flapsCount: number;
  pipesPassed: number;
  startTime: number | null;

  startGame: () => void;
  jump: () => void;
  tick: () => { pointScored: boolean; hit: boolean };
  togglePause: () => void;
  resetGame: () => void;
  addScoreParticles: (x: number, y: number) => void;
}

export const CANVAS_WIDTH = 380;
export const CANVAS_HEIGHT = 560;
export const GROUND_HEIGHT = 70;
export const BIRD_X = 85;
export const BIRD_RADIUS = 15;
export const PIPE_WIDTH = 56;
export const PIPE_GAP = 135;
export const GRAVITY = 0.36;
export const JUMP_FORCE = -7.2;
export const PIPE_SPEED = 2.4;
export const PIPE_INTERVAL = 110;

export const useFlappyBirdStore = create<FlappyBirdState>()(
  persist(
    (set, get) => {
      let frameCounter = 0;
      let nextPipeId = 1;

      return {
        birdY: (CANVAS_HEIGHT - GROUND_HEIGHT) / 2,
        birdVelocity: 0,
        birdRotation: 0,
        pipes: [],
        particles: [],
        score: 0,
        highScore: 0,
        isGameOver: false,
        isPaused: false,
        isPlaying: false,
        flapsCount: 0,
        pipesPassed: 0,
        startTime: null,

        startGame: () => {
          frameCounter = 0;
          nextPipeId = 1;
          set({
            birdY: (CANVAS_HEIGHT - GROUND_HEIGHT) / 2,
            birdVelocity: 0,
            birdRotation: 0,
            pipes: [],
            particles: [],
            score: 0,
            isGameOver: false,
            isPaused: false,
            isPlaying: true,
            flapsCount: 0,
            pipesPassed: 0,
            startTime: Date.now()
          });
        },

        jump: () => {
          const { isGameOver, isPaused, isPlaying, startGame } = get();
          if (isGameOver) return;
          if (!isPlaying) {
            startGame();
            set({ birdVelocity: JUMP_FORCE, flapsCount: 1 });
            return;
          }
          if (isPaused) return;

          set((state) => ({
            birdVelocity: JUMP_FORCE,
            flapsCount: state.flapsCount + 1
          }));
        },

        addScoreParticles: (x: number, y: number) => {
          const colors = ["#22d3ee", "#f59e0b", "#a855f7", "#ec4899", "#10b981"];
          const newParticles: Particle[] = [];
          for (let i = 0; i < 14; i++) {
            const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5);
            const speed = 1.5 + Math.random() * 3.5;
            newParticles.push({
              x,
              y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              color: colors[Math.floor(Math.random() * colors.length)],
              size: 3 + Math.random() * 3,
              alpha: 1
            });
          }
          set((state) => ({
            particles: [...state.particles, ...newParticles]
          }));
        },

        tick: () => {
          const state = get();
          if (!state.isPlaying || state.isGameOver || state.isPaused) {
            return { pointScored: false, hit: false };
          }

          let pointScored = false;
          let hit = false;

          // 1. 物理计算
          let newVelocity = state.birdVelocity + GRAVITY;
          if (newVelocity > 10) newVelocity = 10;
          let newY = state.birdY + newVelocity;

          // 计算旋转角：向上冲时仰角（最大 -25°），下落时俯角（最大 80°）
          let newRotation = Math.max(-25, Math.min(80, newVelocity * 6.5));

          // 2. 撞地与撞顶判定
          const playAreaHeight = CANVAS_HEIGHT - GROUND_HEIGHT;
          if (newY - BIRD_RADIUS <= 0) {
            newY = BIRD_RADIUS;
            newVelocity = 0;
          }
          if (newY + BIRD_RADIUS >= playAreaHeight) {
            newY = playAreaHeight - BIRD_RADIUS;
            hit = true;
          }

          // 3. 管道生成与移动
          frameCounter++;
          let updatedPipes = state.pipes.map((p) => ({ ...p, x: p.x - PIPE_SPEED }));

          if (frameCounter >= PIPE_INTERVAL) {
            frameCounter = 0;
            const minHeight = 60;
            const maxHeight = playAreaHeight - PIPE_GAP - minHeight;
            const topHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
            const bottomHeight = playAreaHeight - topHeight - PIPE_GAP;

            updatedPipes.push({
              id: nextPipeId++,
              x: CANVAS_WIDTH,
              topHeight,
              bottomHeight,
              passed: false
            });
          }

          // 过滤屏幕外的管道
          updatedPipes = updatedPipes.filter((p) => p.x + PIPE_WIDTH > -20);

          // 4. 碰撞与得分判定
          let newScore = state.score;
          let newPipesPassed = state.pipesPassed;

          for (const pipe of updatedPipes) {
            // 得分判定：通过管道中心
            if (!pipe.passed && pipe.x + PIPE_WIDTH / 2 < BIRD_X) {
              pipe.passed = true;
              newScore += 1;
              newPipesPassed += 1;
              pointScored = true;
            }

            // 管道碰撞箱判定 (小鸟圆心与矩形相交)
            const birdRight = BIRD_X + BIRD_RADIUS - 4;
            const birdLeft = BIRD_X - BIRD_RADIUS + 4;
            const birdTop = newY - BIRD_RADIUS + 4;
            const birdBottom = newY + BIRD_RADIUS - 4;

            const pipeLeft = pipe.x;
            const pipeRight = pipe.x + PIPE_WIDTH;

            if (birdRight > pipeLeft && birdLeft < pipeRight) {
              // 撞上部管道
              if (birdTop < pipe.topHeight) {
                hit = true;
              }
              // 撞下部管道
              if (birdBottom > playAreaHeight - pipe.bottomHeight) {
                hit = true;
              }
            }
          }

          // 5. 粒子更新
          const updatedParticles = state.particles
            .map((p) => ({
              ...p,
              x: p.x + p.vx,
              y: p.y + p.vy,
              alpha: p.alpha - 0.035,
              size: Math.max(0, p.size - 0.1)
            }))
            .filter((p) => p.alpha > 0);

          const newHighScore = Math.max(state.highScore, newScore);

          set({
            birdY: newY,
            birdVelocity: newVelocity,
            birdRotation: newRotation,
            pipes: updatedPipes,
            particles: updatedParticles,
            score: newScore,
            highScore: newHighScore,
            pipesPassed: newPipesPassed,
            isGameOver: hit
          });

          return { pointScored, hit };
        },

        togglePause: () => {
          set((state) => ({ isPaused: !state.isPaused }));
        },

        resetGame: () => {
          get().startGame();
        }
      };
    },
    {
      name: "gamespace_flappy_bird_storage",
      partialize: (state) => ({ highScore: state.highScore })
    }
  )
);
