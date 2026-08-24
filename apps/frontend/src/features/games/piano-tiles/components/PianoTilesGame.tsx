import React, { useEffect, useRef } from "react";
import { GameContainer, useGameScoreSync } from "../../framework";
import { pianoTilesManifest } from "../manifest";
import {
  usePianoTilesStore,
  HIT_LINE_Y
} from "../stores/usePianoTilesStore";
import { SONGS } from "../utils/audioSynth";

const TRACK_KEYS = ["D", "F", "J", "K"];
const PIANO_GAME_HEIGHT = 600;

export const PianoTilesGame: React.FC = () => {
  const requestRef = useRef<number | null>(null);

  const {
    currentSongId,
    tiles,
    hitEffects,
    score,
    highScore,
    combo,
    maxCombo,
    notesHit,
    perfectHits,
    greatHits,
    speed,
    isGameOver,
    isPaused,
    isPlaying,
    failReason,
    failedTrack,
    activeTrackPress,
    startTime,
    selectSong,
    startGame,
    tapTrack,
    tick,
    togglePause,
    resetGame,
    setTrackPressed
  } = usePianoTilesStore();

  const { syncScore, isSaving, lastSyncResult } = useGameScoreSync(pianoTilesManifest);

  // 初始自动开局
  useEffect(() => {
    if (!isPlaying && !isGameOver) {
      startGame();
    }
  }, []);

  // 游戏主时钟动画帧
  useEffect(() => {
    const loop = () => {
      if (isPlaying && !isGameOver && !isPaused) {
        tick();
      }
      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [isPlaying, isGameOver, isPaused, tick]);

  // 结算持久化成绩
  useEffect(() => {
    if (isGameOver) {
      const duration = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
      syncScore({
        score,
        duration,
        extraData: { maxCombo, notesHit, speed, song: currentSongId }
      }).catch(console.error);
    }
  }, [isGameOver]);

  // 键盘操作监听
  useEffect(() => {
    const keyToTrack: Record<string, number> = {
      // 1-4 数字键
      "1": 0,
      "2": 1,
      "3": 2,
      "4": 3,
      // 方向键
      ArrowLeft: 0,
      ArrowDown: 1,
      ArrowUp: 2,
      ArrowRight: 3,
      // D F J K 双手经典指法
      d: 0,
      D: 0,
      f: 1,
      F: 1,
      j: 2,
      J: 2,
      k: 3,
      K: 3,
      // A S (左手兼容)
      a: 0,
      A: 0,
      s: 1,
      S: 1
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        e.preventDefault();
        togglePause();
        return;
      }

      if (isPaused || isGameOver) return;

      const track = keyToTrack[e.key];
      if (track !== undefined) {
        e.preventDefault();
        setTrackPressed(track, true);
        tapTrack(track);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const track = keyToTrack[e.key];
      if (track !== undefined) {
        setTrackPressed(track, false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [isPaused, isGameOver, tapTrack, setTrackPressed, togglePause]);

  const activeSong = SONGS.find((s) => s.id === currentSongId) || SONGS[0];

  return (
    <GameContainer
      manifest={pianoTilesManifest}
      score={score}
      highScore={highScore}
      isGameOver={isGameOver}
      isPaused={isPaused}
      onPauseToggle={togglePause}
      onRestart={resetGame}
      syncResult={lastSyncResult}
      isSavingScore={isSaving}
      leftElements={
        <>
          <div className="text-[11px] font-black uppercase tracking-wider text-cyan-400 mb-2 flex items-center gap-1.5">
            <span>🎵</span> 传世曲目乐谱
          </div>
          <div className="space-y-2">
            {SONGS.map((song) => {
              const isSelected = currentSongId === song.id;
              return (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => selectSong(song.id)}
                  className={`w-full p-3 rounded-2xl border text-left transition flex items-center justify-between ${
                    isSelected
                      ? "bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-purple-400 text-purple-900 dark:text-white shadow-sm"
                      : "bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-white/70 hover:bg-slate-200 dark:hover:bg-white/10"
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{song.name}</div>
                    <div className="text-[10px] text-slate-500 dark:text-white/50">{song.composer} · {song.notes.length} 音阶</div>
                  </div>
                  {isSelected && <span className="text-purple-600 dark:text-cyan-400 text-xs font-bold">播放中 ♪</span>}
                </button>
              );
            })}
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-xs text-slate-700 dark:text-white/70 space-y-1.5 mt-3">
            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
              <span>🎹</span> 真实合成器引擎
            </div>
            <p className="text-[11px] text-slate-500 dark:text-white/50 leading-relaxed">
              基于 Web Audio 泛音合成技术。每敲击一个黑块，实时计算音阶波形包络。
            </p>
          </div>
        </>
      }
      statsElements={
        <>
          <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100 dark:border-white/5">
            <span className="text-slate-600 dark:text-white/60">连击数 / 最大连击:</span>
            <span className="font-bold text-amber-600 dark:text-yellow-300 font-mono text-sm">
              {combo} <span className="text-slate-400 dark:text-white/40 font-normal">/ {maxCombo}</span>
            </span>
          </div>
          <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100 dark:border-white/5">
            <span className="text-slate-600 dark:text-white/60">击中音符数:</span>
            <span className="font-bold text-purple-600 dark:text-purple-300 font-mono">{notesHit} 音</span>
          </div>
          <div className="flex justify-between items-center text-xs py-1 border-b border-slate-100 dark:border-white/5">
            <span className="text-slate-600 dark:text-white/60">完美率 (PERFECT):</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">
              {notesHit > 0 ? `${Math.round((perfectHits / notesHit) * 100)}%` : "100%"}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs py-1">
            <span className="text-slate-600 dark:text-white/60">下落加速度:</span>
            <span className="font-bold text-cyan-600 dark:text-cyan-400 font-mono">{speed.toFixed(1)}x</span>
          </div>
        </>
      }
    >
      <div className="flex flex-col items-center select-none max-w-md w-full">
        {/* 4 轨琴键主体区域 (大号全屏适配) */}
        <div
          className="relative w-full max-w-[320px] sm:max-w-[380px] xl:max-w-[400px] rounded-3xl overflow-hidden border-2 border-purple-500/40 bg-slate-950/95 shadow-[0_0_80px_rgba(168,85,247,0.3)] backdrop-blur-xl touch-none"
          style={{ height: `${PIANO_GAME_HEIGHT}px` }}
        >
          {/* 4 条音轨垂直分割网格 */}
          <div className="absolute inset-0 grid grid-cols-4 divide-x divide-white/10 pointer-events-none">
            {[0, 1, 2, 3].map((trackIdx) => (
              <div
                key={trackIdx}
                className={`h-full transition-colors duration-75 ${
                  activeTrackPress[trackIdx]
                    ? "bg-cyan-400/20 ring-2 ring-cyan-400/50"
                    : isGameOver && failedTrack === trackIdx
                    ? "bg-red-500/40"
                    : ""
                }`}
              />
            ))}
          </div>

          {/* 判定线 (Hit Line) */}
          <div
            className="absolute left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 shadow-[0_0_20px_rgba(34,211,238,0.9)] pointer-events-none z-10"
            style={{ top: `${HIT_LINE_Y}px` }}
          />

          {/* 下落黑块 (Piano Tiles) */}
          {tiles.map((tile) => {
            const left = `${tile.track * 25}%`;
            return (
              <div
                key={tile.id}
                style={{
                  top: `${tile.y}px`,
                  left,
                  width: "25%",
                  height: `${tile.height}px`
                }}
                className={`
                  absolute p-1 transition-transform duration-75
                  ${tile.hit ? "opacity-30 scale-95" : "opacity-100"}
                `}
              >
                <div
                  className={`
                    w-full h-full rounded-2xl border flex flex-col items-center justify-between p-2.5 shadow-xl
                    ${
                      tile.hit
                        ? "bg-cyan-900/60 border-cyan-500/40 text-cyan-300"
                        : "bg-gradient-to-b from-slate-900 via-purple-950 to-slate-900 border-purple-500/60 shadow-[0_0_25px_rgba(168,85,247,0.35)] text-white"
                    }
                  `}
                >
                  <span className="text-[11px] font-mono opacity-60 font-bold">
                    {tile.note}
                  </span>
                  <div className="w-10 h-1.5 rounded-full bg-white/20" />
                  <span className="text-sm font-black text-purple-300">♪</span>
                </div>
              </div>
            );
          })}

          {/* 点击判定文字特效 (PERFECT / GREAT) */}
          {hitEffects.map((effect) => (
            <div
              key={effect.id}
              style={{ left: `${effect.x}px`, top: `${effect.y}px` }}
              className={`absolute -translate-x-1/2 pointer-events-none font-black text-sm sm:text-base animate-bounce z-20 ${
                effect.type === "PERFECT"
                  ? "text-cyan-300 drop-shadow-[0_0_12px_rgba(6,182,212,1)]"
                  : "text-yellow-300 drop-shadow-[0_0_12px_rgba(234,179,8,1)]"
              }`}
            >
              {effect.text}
            </div>
          ))}

          {/* 底部按键交互区域 */}
          <div className="absolute bottom-0 left-0 right-0 h-32 grid grid-cols-4 gap-1.5 p-2.5 z-20">
            {[0, 1, 2, 3].map((trackIdx) => (
              <button
                key={trackIdx}
                type="button"
                onMouseDown={() => {
                  setTrackPressed(trackIdx, true);
                  tapTrack(trackIdx);
                }}
                onMouseUp={() => setTrackPressed(trackIdx, false)}
                onTouchStart={(e) => {
                  e.preventDefault();
                  setTrackPressed(trackIdx, true);
                  tapTrack(trackIdx);
                }}
                onTouchEnd={() => setTrackPressed(trackIdx, false)}
                className={`
                  rounded-2xl flex flex-col items-center justify-center border font-black text-xl transition-all active:scale-95 shadow-lg
                  ${
                    activeTrackPress[trackIdx]
                      ? "bg-gradient-to-b from-cyan-400 to-blue-500 text-slate-950 border-white shadow-xl shadow-cyan-500/60"
                      : "bg-slate-900/85 hover:bg-slate-800/85 text-white/90 border-white/15"
                  }
                `}
              >
                <span>{TRACK_KEYS[trackIdx]}</span>
                <span className="text-[10px] text-white/40 font-normal mt-0.5">
                  音轨 {trackIdx + 1}
                </span>
              </button>
            ))}
          </div>

          {/* 踩错失败提示浮层 */}
          {isGameOver && (
            <div className="absolute inset-0 bg-red-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-30 animate-in fade-in">
              <div className="text-5xl mb-2">💥</div>
              <h3 className="text-2xl font-black text-white mb-1">
                {failReason === "TAPPED_WHITE" ? "踩到白块啦！" : "漏掉黑块啦！"}
              </h3>
              <p className="text-xs text-red-300/80 mb-5">
                {failReason === "TAPPED_WHITE"
                  ? "注意保持专注，只敲击滑落的黑色音符块"
                  : "黑块掉出屏幕底部，节奏越来越快了！"}
              </p>
              <button
                type="button"
                onClick={resetGame}
                className="px-8 py-3 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 font-black text-white shadow-xl shadow-purple-500/30 hover:scale-105 transition"
              >
                再试一次
              </button>
            </div>
          )}
        </div>

        <p className="mt-3 text-xs text-white/60 hidden sm:block">
          💡 敲击键盘 <kbd className="px-2 py-0.5 rounded-lg bg-white/15 text-cyan-300 font-mono font-bold">D / F / J / K</kbd> 或 <kbd className="px-2 py-0.5 rounded-lg bg-white/15 text-cyan-300 font-mono font-bold">1 / 2 / 3 / 4</kbd>
        </p>
      </div>
    </GameContainer>
  );
};
