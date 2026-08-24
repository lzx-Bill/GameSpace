import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SONGS, SongSheet, pianoEngine } from "../utils/audioSynth";

export interface PianoTile {
  id: number;
  track: number; // 0, 1, 2, 3
  y: number; // 纵向像素坐标
  height: number;
  hit: boolean;
  note: string;
}

export type HitFeedbackType = "PERFECT" | "GREAT" | "MISS" | null;

export interface HitEffect {
  id: number;
  text: string;
  type: "PERFECT" | "GREAT";
  x: number;
  y: number;
}

export interface PianoTilesState {
  currentSongId: string;
  tiles: PianoTile[];
  hitEffects: HitEffect[];
  score: number;
  highScore: number;
  combo: number;
  maxCombo: number;
  notesHit: number;
  perfectHits: number;
  greatHits: number;
  speed: number;
  isGameOver: boolean;
  isPaused: boolean;
  isPlaying: boolean;
  failReason: "TAPPED_WHITE" | "MISSED_TILE" | null;
  failedTrack: number | null;
  activeTrackPress: [boolean, boolean, boolean, boolean];
  startTime: number | null;

  selectSong: (songId: string) => void;
  startGame: () => void;
  tapTrack: (trackIndex: number) => boolean;
  tick: () => void;
  togglePause: () => void;
  resetGame: () => void;
  setTrackPressed: (trackIndex: number, pressed: boolean) => void;
}

export const GAME_HEIGHT = 560;
export const TILE_HEIGHT = 140;
export const HIT_LINE_Y = 430; // 判定线垂直位置
export const INITIAL_SPEED = 4.2;

export const usePianoTilesStore = create<PianoTilesState>()(
  persist(
    (set, get) => {
      let nextTileId = 1;
      let nextEffectId = 1;
      let notePointer = 0;

      const getActiveSong = (id: string): SongSheet => {
        return SONGS.find((s) => s.id === id) || SONGS[0];
      };

      const spawnNextTile = (currentTiles: PianoTile[], songId: string): PianoTile => {
        const song = getActiveSong(songId);
        const note = song.notes[notePointer % song.notes.length];
        notePointer++;

        // 避免和上一个块生成在同一条轨
        const lastTile = currentTiles[currentTiles.length - 1];
        let availableTracks = [0, 1, 2, 3];
        if (lastTile) {
          availableTracks = availableTracks.filter((t) => t !== lastTile.track);
        }
        const track = availableTracks[Math.floor(Math.random() * availableTracks.length)];

        // 上一个块的最顶端 Y
        const topY = currentTiles.length > 0 ? currentTiles[currentTiles.length - 1].y : 0;
        const newY = Math.min(topY - TILE_HEIGHT, -TILE_HEIGHT);

        return {
          id: nextTileId++,
          track,
          y: newY,
          height: TILE_HEIGHT,
          hit: false,
          note
        };
      };

      return {
        currentSongId: "fur-elise",
        tiles: [],
        hitEffects: [],
        score: 0,
        highScore: 0,
        combo: 0,
        maxCombo: 0,
        notesHit: 0,
        perfectHits: 0,
        greatHits: 0,
        speed: INITIAL_SPEED,
        isGameOver: false,
        isPaused: false,
        isPlaying: false,
        failReason: null,
        failedTrack: null,
        activeTrackPress: [false, false, false, false],
        startTime: null,

        selectSong: (songId: string) => {
          set({ currentSongId: songId });
          get().startGame();
        },

        startGame: () => {
          nextTileId = 1;
          nextEffectId = 1;
          notePointer = 0;
          const { currentSongId } = get();

          // 初始化初始 5 个下落黑块
          const initialTiles: PianoTile[] = [];
          for (let i = 0; i < 5; i++) {
            const song = getActiveSong(currentSongId);
            const note = song.notes[notePointer % song.notes.length];
            notePointer++;

            const lastTile = initialTiles[initialTiles.length - 1];
            let availableTracks = [0, 1, 2, 3];
            if (lastTile) {
              availableTracks = availableTracks.filter((t) => t !== lastTile.track);
            }
            const track = availableTracks[Math.floor(Math.random() * availableTracks.length)];
            const y = HIT_LINE_Y - (i + 1) * TILE_HEIGHT;

            initialTiles.push({
              id: nextTileId++,
              track,
              y,
              height: TILE_HEIGHT,
              hit: false,
              note
            });
          }

          set({
            tiles: initialTiles,
            hitEffects: [],
            score: 0,
            combo: 0,
            maxCombo: 0,
            notesHit: 0,
            perfectHits: 0,
            greatHits: 0,
            speed: INITIAL_SPEED,
            isGameOver: false,
            isPaused: false,
            isPlaying: true,
            failReason: null,
            failedTrack: null,
            activeTrackPress: [false, false, false, false],
            startTime: Date.now()
          });
        },

        setTrackPressed: (trackIndex, pressed) => {
          set((state) => {
            const newPress: [boolean, boolean, boolean, boolean] = [...state.activeTrackPress];
            newPress[trackIndex] = pressed;
            return { activeTrackPress: newPress };
          });
        },

        tapTrack: (trackIndex: number) => {
          const state = get();
          if (state.isGameOver || state.isPaused) return false;
          if (!state.isPlaying) {
            get().startGame();
            return false;
          }

          // 找到当前未击中且最靠近判定线的黑块
          const unhitTiles = state.tiles
            .filter((t) => !t.hit)
            .sort((a, b) => b.y - a.y); // 按 Y 轴降序（最靠下的排在前面）

          if (unhitTiles.length === 0) return false;

          const lowestTile = unhitTiles[0];

          // 1. 如果点击的轨道匹配最靠下的黑块
          if (lowestTile.track === trackIndex) {
            // 判定有效打击区域 (y + height 在判定线附近)
            const tileBottom = lowestTile.y + lowestTile.height;
            const distance = Math.abs(tileBottom - (HIT_LINE_Y + 40));

            const isPerfect = distance < 45;
            const hitScore = isPerfect ? 50 : 30;
            const comboMultiplier = Math.min(4, 1 + Math.floor(state.combo / 10) * 0.5);
            const pointsGained = Math.round(hitScore * comboMultiplier);

            // 播放对应音符
            pianoEngine.playNote(lowestTile.note);

            const newCombo = state.combo + 1;
            const newMaxCombo = Math.max(state.maxCombo, newCombo);
            const newScore = state.score + pointsGained;
            const newHighScore = Math.max(state.highScore, newScore);

            // 随连击速度轻微递增
            const newSpeed = Math.min(10.5, INITIAL_SPEED + Math.floor(newScore / 400) * 0.4);

            // 添加浮动文字特效
            const newEffect: HitEffect = {
              id: nextEffectId++,
              text: isPerfect ? `PERFECT! +${pointsGained}` : `GREAT! +${pointsGained}`,
              type: isPerfect ? "PERFECT" : "GREAT",
              x: trackIndex * 85 + 42,
              y: HIT_LINE_Y - 20
            };

            const updatedTiles = state.tiles.map((t) =>
              t.id === lowestTile.id ? { ...t, hit: true } : t
            );

            set({
              tiles: updatedTiles,
              hitEffects: [...state.hitEffects.slice(-5), newEffect],
              score: newScore,
              highScore: newHighScore,
              combo: newCombo,
              maxCombo: newMaxCombo,
              notesHit: state.notesHit + 1,
              perfectHits: isPerfect ? state.perfectHits + 1 : state.perfectHits,
              greatHits: !isPerfect ? state.greatHits + 1 : state.greatHits,
              speed: newSpeed
            });

            return true;
          }

          // 2. 踩错白块 -> 游戏失败
          pianoEngine.playError();
          set({
            isGameOver: true,
            failReason: "TAPPED_WHITE",
            failedTrack: trackIndex
          });
          return false;
        },

        tick: () => {
          const state = get();
          if (!state.isPlaying || state.isGameOver || state.isPaused) return;

          let newTiles = state.tiles.map((t) => ({ ...t, y: t.y + state.speed }));

          // 检查是否有未击中的黑块掉出屏幕底部 -> 漏块判定失败
          const missed = newTiles.find((t) => !t.hit && t.y > GAME_HEIGHT);
          if (missed) {
            pianoEngine.playError();
            set({
              isGameOver: true,
              failReason: "MISSED_TILE",
              failedTrack: missed.track
            });
            return;
          }

          // 移除完全滑出屏幕的已击中黑块
          newTiles = newTiles.filter((t) => t.y < GAME_HEIGHT + 100);

          // 保持屏幕上方有足够的黑块
          while (newTiles.length < 6) {
            newTiles.push(spawnNextTile(newTiles, state.currentSongId));
          }

          set({ tiles: newTiles });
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
      name: "gamespace_piano_tiles_storage",
      partialize: (state) => ({ highScore: state.highScore })
    }
  )
);
