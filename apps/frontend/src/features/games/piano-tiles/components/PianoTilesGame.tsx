import React, { useEffect, useRef } from "react";
import { GameContainer, useGameScoreSync } from "../../framework";
import { pianoTilesManifest } from "../manifest";
import {
  usePianoTilesStore,
  GAME_HEIGHT,
  HIT_LINE_Y
} from "../stores/usePianoTilesStore";
import { SONGS } from "../utils/audioSynth";

const TRACK_KEYS = ["D", "F", "J", "K"];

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
      d: 0,
      D: 0,
      "1": 0,
      f: 1,
      F: 1,
      "2": 1,
      j: 2,
      J: 2,
      "3": 2,
      k: 3,
      K: 3,
      "4": 3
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
      statsElements={
        <>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">当前曲目:</span>
            <span className="font-bold text-cyan-300">{activeSong.name}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">连击数 / 最大连击:</span>
            <span className="font-bold text-yellow-300">
              {combo} <span className="text-white/40 font-normal">/ {maxCombo}</span>
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">击中音符:</span>
            <span className="font-bold text-purple-300">{notesHit} 音</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">精准度 (PERFECT):</span>
            <span className="font-bold text-emerald-400">
              {notesHit > 0 ? `${Math.round((perfectHits / notesHit) * 100)}%` : "100%"}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/60">下落速率:</span>
            <span className="font-bold text-cyan-400">{speed.toFixed(1)}x</span>
          </div>
        </>
      }
    >
      <div className="flex flex-col items-center select-none max-w-sm w-full">
        {/* 曲目选择栏 */}
        <div className="flex items-center gap-1.5 mb-3 bg-slate-900/80 p-1.5 rounded-2xl border border-white/10 backdrop-blur-md">
          {SONGS.map((song) => (
            <button
              key={song.id}
              onClick={() => selectSong(song.id)}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-xl transition ${
                currentSongId === song.id
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md shadow-purple-500/30"
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              {song.name.split(" ")[0]}
            </button>
          ))}
        </div>

        {/* 4 轨琴键主体区域 */}
        <div
          className="relative w-[340px] rounded-3xl overflow-hidden border-2 border-purple-500/40 bg-slate-950/90 shadow-[0_0_60px_rgba(168,85,247,0.25)] backdrop-blur-xl"
          style={{ height: `${GAME_HEIGHT}px` }}
        >
          {/* 4 条音轨垂直分割网格 */}
          <div className="absolute inset-0 grid grid-cols-4 divide-x divide-white/10 pointer-events-none">
            {[0, 1, 2, 3].map((trackIdx) => (
              <div
                key={trackIdx}
                className={`h-full transition-colors duration-75 ${
                  activeTrackPress[trackIdx]
                    ? "bg-cyan-400/15 ring-2 ring-cyan-400/50"
                    : isGameOver && failedTrack === trackIdx
                    ? "bg-red-500/40"
                    : ""
                }`}
              />
            ))}
          </div>

          {/* 判定线 (Hit Line) */}
          <div
            className="absolute left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 shadow-[0_0_15px_rgba(34,211,238,0.8)] pointer-events-none z-10"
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
                    w-full h-full rounded-2xl border flex flex-col items-center justify-between p-2 shadow-lg
                    ${
                      tile.hit
                        ? "bg-cyan-900/60 border-cyan-500/40 text-cyan-300"
                        : "bg-gradient-to-b from-slate-900 via-purple-950 to-slate-900 border-purple-500/60 shadow-[0_0_20px_rgba(168,85,247,0.3)] text-white"
                    }
                  `}
                >
                  <span className="text-[10px] font-mono opacity-50 font-bold">
                    {tile.note}
                  </span>
                  <div className="w-8 h-1 rounded-full bg-white/20" />
                  <span className="text-xs font-black text-purple-300">♪</span>
                </div>
              </div>
            );
          })}

          {/* 点击判定文字特效 (PERFECT / GREAT) */}
          {hitEffects.map((effect) => (
            <div
              key={effect.id}
              style={{ left: `${effect.x}px`, top: `${effect.y}px` }}
              className={`absolute -translate-x-1/2 pointer-events-none font-black text-xs sm:text-sm animate-bounce z-20 ${
                effect.type === "PERFECT"
                  ? "text-cyan-300 drop-shadow-[0_0_8px_rgba(6,182,212,0.9)]"
                  : "text-yellow-300 drop-shadow-[0_0_8px_rgba(234,179,8,0.9)]"
              }`}
            >
              {effect.text}
            </div>
          ))}

          {/* 底部按键交互区域 (支持鼠标/触控点击) */}
          <div className="absolute bottom-0 left-0 right-0 h-28 grid grid-cols-4 gap-1 p-2 z-20">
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
                  rounded-2xl flex flex-col items-center justify-center border font-black text-lg transition-all active:scale-95
                  ${
                    activeTrackPress[trackIdx]
                      ? "bg-gradient-to-b from-cyan-400 to-blue-500 text-slate-950 border-white shadow-lg shadow-cyan-500/50"
                      : "bg-slate-900/80 hover:bg-slate-800/80 text-white/90 border-white/10"
                  }
                `}
              >
                <span>{TRACK_KEYS[trackIdx]}</span>
                <span className="text-[9px] text-white/40 font-normal">
                  轨 {trackIdx + 1}
                </span>
              </button>
            ))}
          </div>

          {/* 踩错失败提示浮层 */}
          {isGameOver && (
            <div className="absolute inset-0 bg-red-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-30">
              <div className="text-4xl mb-2">💥</div>
              <h3 className="text-2xl font-black text-white mb-1">
                {failReason === "TAPPED_WHITE" ? "踩到白块啦！" : "漏掉黑块啦！"}
              </h3>
              <p className="text-xs text-red-300/80 mb-4">
                {failReason === "TAPPED_WHITE"
                  ? "注意保持专注，只敲击滑落的黑色音符块"
                  : "黑块掉出屏幕底部，速度越来越快了！"}
              </p>
              <button
                onClick={resetGame}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 font-bold text-white shadow-lg hover:scale-105 transition"
              >
                再试一次
              </button>
            </div>
          )}
        </div>

        <p className="mt-3 text-xs text-white/50 hidden sm:block">
          💡 使用键盘 <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 font-mono">D / F / J / K</kbd> 或点击对应音轨奏响音符
        </p>
      </div>
    </GameContainer>
  );
};
