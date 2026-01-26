package com.gamespace.games.snake.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

/**
 * 贪吃蛇游戏详情数据模型
 * 存储游戏特有的详细信息
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "snake_details")
public class SnakeGameDetail {
    
    @Id
    private String id;
    
    /**
     * 关联的游戏记录ID
     */
    private String recordId;
    
    /**
     * 最终蛇的长度
     */
    private Integer finalLength;
    
    /**
     * 吃掉的食物数量
     */
    private Integer foodEaten;
    
    /**
     * 最高连击数
     */
    private Integer maxCombo;
    
    /**
     * 游戏难度 (EASY, MEDIUM, HARD)
     */
    private String difficulty;
    
    /**
     * 游戏地图大小
     */
    private Integer gridSize;
    
    /**
     * 蛇的最终位置（头部坐标）
     */
    private Position finalHeadPosition;
    
    /**
     * 游戏结束原因 (WALL_COLLISION, SELF_COLLISION, MANUAL_QUIT)
     */
    private String endReason;
    
    /**
     * 移动步数
     */
    private Integer totalMoves;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Position {
        private Integer x;
        private Integer y;
    }
}
