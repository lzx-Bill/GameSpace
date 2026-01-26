import { api } from "../../../../lib/api";
import { SnakeGameRequest, SnakeGameRecord } from "../types";

export const snakeApi = {
  /**
   * 提交游戏记录
   */
  submitGameRecord: async (data: SnakeGameRequest): Promise<SnakeGameRecord> => {
    const response = await api.post("/api/games/snake/records", data);
    return response.data;
  },

  /**
   * 获取游戏详情
   */
  getGameDetail: async (recordId: string): Promise<SnakeGameRecord> => {
    const response = await api.get(`/api/games/snake/records/${recordId}/detail`);
    return response.data;
  },

  /**
   * 获取用户游戏记录列表
   */
  getUserRecords: async (limit: number = 10): Promise<SnakeGameRecord[]> => {
    const response = await api.get("/api/games/snake/records", {
      params: { limit }
    });
    return response.data;
  },

  /**
   * 获取排行榜
   */
  getLeaderboard: async (limit: number = 100): Promise<SnakeGameRecord[]> => {
    const response = await api.get("/api/games/snake/leaderboard", {
      params: { limit }
    });
    return response.data;
  }
};
