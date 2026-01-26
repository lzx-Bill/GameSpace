// 用户信息相关类型
export interface UserProfile {
  id: string;
  username: string;
  nickname?: string;
  bio?: string;
  avatar?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface UpdateProfileRequest {
  nickname?: string;
  bio?: string;
  avatar?: string;
}

// 游戏记录相关类型
export interface GameRecord {
  id: string;
  userId: string;
  gameType: string;
  score: number;
  duration: number;
  playedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlayedGameInfo {
  gameType: string;
  bestScore: number;
  totalPlays: number;
  totalDuration: number;
  lastPlayedAt: string;
}

export interface UserGameStats {
  totalGamesPlayed: number;
  totalPlayTime: number;
  highestScore: number;
  uniqueGamesCount: number;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
