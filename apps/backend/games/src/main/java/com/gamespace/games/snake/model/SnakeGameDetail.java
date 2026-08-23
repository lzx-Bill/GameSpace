package com.gamespace.games.snake.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 贪吃蛇游戏详情数据模型
 * 存储游戏特有的详细信息
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "snake_details", indexes = {
    @Index(name = "idx_snake_record_id", columnList = "recordId", unique = true),
    @Index(name = "idx_snake_difficulty", columnList = "difficulty"),
    @Index(name = "idx_snake_end_reason", columnList = "endReason")
})
public class SnakeGameDetail {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    
    /**
     * 关联的游戏记录ID
     */
    @Column(nullable = false, unique = true)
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
    @Embedded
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
    @Embeddable
    public static class Position {
        @Column(name = "head_x")
        private Integer x;
        @Column(name = "head_y")
        private Integer y;
    }
}
