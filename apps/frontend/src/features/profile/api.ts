import { api } from "../../lib/api";
import type {
  UserProfile,
  UpdateProfileRequest,
  PlayedGameInfo,
  UserGameStats,
  GameRecord,
  PageResponse
} from "./types";

/**
 * 获取当前用户信息
 */
export const getUserProfile = async (): Promise<UserProfile> => {
  const response = await api.get<UserProfile>("/api/users/profile");
  return response.data;
};

/**
 * 更新用户信息
 */
export const updateUserProfile = async (data: UpdateProfileRequest): Promise<UserProfile> => {
  const response = await api.put<UserProfile>("/api/users/profile", data);
  return response.data;
};

/**
 * 获取用户玩过的游戏列表
 */
export const getUserPlayedGames = async (): Promise<PlayedGameInfo[]> => {
  const response = await api.get<PlayedGameInfo[]>("/api/games/played");
  return response.data;
};

/**
 * 获取用户游戏统计
 */
export const getUserGameStats = async (): Promise<UserGameStats> => {
  const response = await api.get<UserGameStats>("/api/games/stats");
  return response.data;
};

/**
 * 获取用户在某个游戏中的详细记录
 */
export const getUserGameRecords = async (
  gameType: string,
  page: number = 0,
  size: number = 10
): Promise<PageResponse<GameRecord>> => {
  const response = await api.get<PageResponse<GameRecord>>(
    `/api/games/records/${gameType}`,
    { params: { page, size } }
  );
  return response.data;
};
