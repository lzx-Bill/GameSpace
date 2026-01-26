package com.gamespace.games.snake.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * 贪吃蛇游戏提交请求
 */
@Data
public class SnakeGameRequest {
    
    @NotNull(message = "Score cannot be null")
    @Min(value = 0, message = "Score must be non-negative")
    private Integer score;
    
    @NotNull(message = "Duration cannot be null")
    @Min(value = 0, message = "Duration must be non-negative")
    private Long duration;
    
    @NotNull(message = "Final length cannot be null")
    @Min(value = 1, message = "Final length must be at least 1")
    private Integer finalLength;
    
    @NotNull(message = "Food eaten cannot be null")
    @Min(value = 0, message = "Food eaten must be non-negative")
    private Integer foodEaten;
    
    @NotNull(message = "Max combo cannot be null")
    @Min(value = 0, message = "Max combo must be non-negative")
    private Integer maxCombo;
    
    @NotBlank(message = "Difficulty cannot be blank")
    private String difficulty;
    
    @NotNull(message = "Grid size cannot be null")
    @Min(value = 10, message = "Grid size must be at least 10")
    private Integer gridSize;
    
    @NotNull(message = "Final head position cannot be null")
    private PositionDTO finalHeadPosition;
    
    @NotBlank(message = "End reason cannot be blank")
    private String endReason;
    
    @NotNull(message = "Total moves cannot be null")
    @Min(value = 0, message = "Total moves must be non-negative")
    private Integer totalMoves;
    
    @Data
    public static class PositionDTO {
        @NotNull(message = "X coordinate cannot be null")
        private Integer x;
        
        @NotNull(message = "Y coordinate cannot be null")
        private Integer y;
    }
}
