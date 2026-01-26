package com.gamespace.games.snake.controller;

import com.gamespace.games.snake.dto.SnakeGameRequest;
import com.gamespace.games.snake.dto.SnakeGameResponse;
import com.gamespace.games.snake.model.SnakeGameDetail;
import com.gamespace.games.snake.service.SnakeGameService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * 贪吃蛇游戏控制器
 */
@RestController
@RequestMapping("/api/games/snake")
@RequiredArgsConstructor
public class SnakeGameController {
    
    private final SnakeGameService snakeGameService;
    
    /**
     * 提交游戏记录
     * 注意：实际的游戏记录保存应该在 api-gateway 的通用游戏控制器中处理
     * 这里只是提供一个示例接口
     */
    @PostMapping("/records")
    public ResponseEntity<SnakeGameResponse> submitGameRecord(
            @Valid @RequestBody SnakeGameRequest request,
            @RequestHeader("X-User-Id") String userId) {
        
        // 这里需要先调用通用的游戏记录服务保存基础记录
        // 然后获取 recordId 再保存详情
        // 实际实现应该在 api-gateway 中整合
        
        return ResponseEntity.ok().build();
    }
    
    /**
     * 获取游戏详情
     */
    @GetMapping("/records/{recordId}/detail")
    public ResponseEntity<SnakeGameDetail> getGameDetail(@PathVariable String recordId) {
        SnakeGameDetail detail = snakeGameService.getGameDetail(recordId);
        return ResponseEntity.ok(detail);
    }
}
