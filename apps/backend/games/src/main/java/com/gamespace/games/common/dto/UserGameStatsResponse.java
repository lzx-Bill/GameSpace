package com.gamespace.games.common.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserGameStatsResponse {
    private Long totalGamesPlayed;    // 总游戏次数
    private Long totalPlayTime;       // 总游戏时间（秒）
    private Integer highestScore;     // 最高分
    private Long uniqueGamesCount;    // 玩过的游戏种类数
}
