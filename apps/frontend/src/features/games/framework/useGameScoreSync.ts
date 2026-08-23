import { useState } from "react";
import { api } from "../../../lib/api";
import { GameScorePayload, GameManifest } from "./types";

export interface ScoreSyncResult {
  saved: boolean;
  isGuest: boolean;
  error?: string;
}

export const useGameScoreSync = (manifest: GameManifest) => {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSyncResult, setLastSyncResult] = useState<ScoreSyncResult | null>(null);

  const isGuest = !localStorage.getItem("gamespace_token");

  const syncScore = async (payload: GameScorePayload): Promise<ScoreSyncResult> => {
    if (isGuest) {
      const result: ScoreSyncResult = { saved: false, isGuest: true };
      setLastSyncResult(result);
      return result;
    }

    setIsSaving(true);
    try {
      if (manifest.customScoreSaver) {
        await manifest.customScoreSaver(payload);
      } else {
        await api.post("/api/games/records", {
          gameType: manifest.id.toUpperCase(),
          score: payload.score,
          duration: payload.duration || 0,
          extraData: payload.extraData 
            ? (typeof payload.extraData === "string" ? payload.extraData : JSON.stringify(payload.extraData))
            : null
        });
      }

      const result: ScoreSyncResult = { saved: true, isGuest: false };
      setLastSyncResult(result);
      return result;
    } catch (err: any) {
      console.error(`Failed to sync score for ${manifest.id}:`, err);
      const result: ScoreSyncResult = {
        saved: false,
        isGuest: false,
        error: err?.response?.data?.message || err.message || "成绩保存失败"
      };
      setLastSyncResult(result);
      return result;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    syncScore,
    isSaving,
    lastSyncResult,
    isGuest
  };
};
