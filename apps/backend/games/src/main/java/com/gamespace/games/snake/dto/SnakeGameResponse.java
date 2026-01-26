package com.gamespace.games.snake.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 贪吃蛇游戏响应
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SnakeGameResponse {
    
    private String id;
    private String userId;
    private Integer score;
    private Long duration;
    private LocalDateTime playedAt;
    
    // 游戏详情
    private Integer finalLength;
    private Integer foodEaten;
    private Integer maxCombo;
    private String difficulty;
    private Integer gridSize;
    private PositionDTO finalHeadPosition;
    private String endReason;
    private Integer totalMoves;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PositionDTO {
        private Integer x;
        private Integer y;
    }
}
