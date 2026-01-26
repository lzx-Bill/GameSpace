package com.gamespace.games.snake.controller;

import com.gamespace.games.common.service.GameRecordService;
import com.gamespace.games.snake.dto.SnakeGameRequest;
import com.gamespace.games.snake.dto.SnakeGameResponse;
import com.gamespace.games.snake.model.SnakeGameDetail;
import com.gamespace.games.snake.service.SnakeGameService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 贪吃蛇游戏控制器
 */
@Slf4j
@RestController
@RequestMapping("/api/games/snake")
@RequiredArgsConstructor
public class SnakeGameController {
    
    private static final String GAME_TYPE = "SNAKE";
    
    private final SnakeGameService snakeGameService;
    
    /**
     * 提交游戏记录
     * 
     * @param request 游戏数据
     * @param userId 用户ID（从请求头获取）
     * @return 保存的游戏记录
     */
    @PostMapping("/records")
    public ResponseEntity<SnakeGameResponse> submitGameRecord(
            @Valid @RequestBody SnakeGameRequest request,
            @RequestHeader("X-User-Id") String userId) {
        
        log.info("Submitting snake game record for user: {}, score: {}", userId, request.getScore());
        
        try {
            SnakeGameResponse response = snakeGameService.saveCompleteGameRecord(userId, request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            log.error("Failed to submit game record for user: {}", userId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * 获取游戏详情
     * 
     * @param recordId 游戏记录ID
     * @return 游戏详情
     */
    @GetMapping("/records/{recordId}/detail")
    public ResponseEntity<SnakeGameDetail> getGameDetail(@PathVariable String recordId) {
        try {
            SnakeGameDetail detail = snakeGameService.getGameDetail(recordId);
            return ResponseEntity.ok(detail);
        } catch (Exception e) {
            log.error("Failed to get game detail for recordId: {}", recordId, e);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }
    
    /**
     * 获取用户的游戏记录列表
     */
    @GetMapping("/records")
    public ResponseEntity<String> getUserRecords(@RequestHeader("X-User-Id") String userId) {
        // TODO: 实现分页查询
        return ResponseEntity.ok("Feature coming soon");
    }
    
    /**
     * 获取排行榜（前100名）
     */
    @GetMapping("/leaderboard")
    public ResponseEntity<String> getLeaderboard() {
        // TODO: 实现排行榜
        return ResponseEntity.ok("Feature coming soon");
    }
    
    /**
     * 获取用户统计信息
     */
    @GetMapping("/stats")
    public ResponseEntity<UserStatsResponse> getUserStats(@RequestHeader("X-User-Id") String userId) {
        // TODO: 实现统计
        UserStatsResponse stats = UserStatsResponse.builder()
            .highScore(0)
            .totalGames(0L)
            .build();
        return ResponseEntity.ok(stats);
    }
    
    /**
     * 用户统计响应
     */
    @lombok.Data
    @lombok.Builder
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    public static class UserStatsResponse {
        private Integer highScore;
        private Long totalGames;
    }
    
    /**
     * 获取最高连击榜（前10名）
     */
    @GetMapping("/leaderboard/combo")
    public ResponseEntity<List<SnakeGameDetail>> getTopComboRecords() {
        List<SnakeGameDetail> records = snakeGameService.getTopComboRecords();
        return ResponseEntity.ok(records);
    }
    
    /**
     * 获取最长蛇长度榜（前10名）
     */
    @GetMapping("/leaderboard/length")
    public ResponseEntity<List<SnakeGameDetail>> getTopLengthRecords() {
        List<SnakeGameDetail> records = snakeGameService.getTopLengthRecords();
        return ResponseEntity.ok(records);
    }
    
    /**
     * 获取难度统计
     */
    @GetMapping("/analytics/difficulty")
    public ResponseEntity<Map<String, Long>> getDifficultyStats() {
        Map<String, Long> stats = snakeGameService.getDifficultyStats();
        return ResponseEntity.ok(stats);
    }
    
    /**
     * 获取结束原因统计
     */
    @GetMapping("/analytics/end-reason")
    public ResponseEntity<Map<String, Long>> getEndReasonStats() {
        Map<String, Long> stats = snakeGameService.getEndReasonStats();
        return ResponseEntity.ok(stats);
    }
}
