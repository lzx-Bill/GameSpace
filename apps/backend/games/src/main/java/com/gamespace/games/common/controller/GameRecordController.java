package com.gamespace.games.common.controller;

import com.gamespace.games.common.dto.PlayedGameInfo;
import com.gamespace.games.common.dto.UserGameStatsResponse;
import com.gamespace.games.common.model.GameRecord;
import com.gamespace.games.common.service.GameRecordService;
import com.gamespace.games.common.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/games")
@RequiredArgsConstructor
public class GameRecordController {
    
    private final GameRecordService gameRecordService;
    
    /**
     * 提交通用游戏记录（开箱即用，支持任意新游戏）
     */
    @PostMapping("/records")
    public ResponseEntity<GameRecord> submitGameRecord(
        @jakarta.validation.Valid @RequestBody com.gamespace.games.common.dto.SubmitGameRecordRequest request
    ) {
        String userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(gameRecordService.saveGenericGameRecord(userId, request));
    }

    /**
     * 获取用户的游戏记录（分页）
     */
    @GetMapping("/records")
    public ResponseEntity<Page<GameRecord>> getUserGameRecords(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        String userId = SecurityUtils.getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "playedAt"));
        return ResponseEntity.ok(gameRecordService.getUserGameRecords(userId, pageable));
    }
    
    /**
     * 获取用户玩过的游戏列表（聚合信息）
     */
    @GetMapping("/played")
    public ResponseEntity<List<PlayedGameInfo>> getUserPlayedGames() {
        String userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(gameRecordService.getUserPlayedGames(userId));
    }
    
    /**
     * 获取用户游戏统计信息
     */
    @GetMapping("/stats")
    public ResponseEntity<UserGameStatsResponse> getUserGameStats() {
        String userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(gameRecordService.getUserGameStats(userId));
    }
    
    /**
     * 获取用户在某个游戏中的详细记录
     */
    @GetMapping("/records/{gameType}")
    public ResponseEntity<Page<GameRecord>> getUserGameRecordsByType(
        @PathVariable String gameType,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        String userId = SecurityUtils.getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "playedAt"));
        return ResponseEntity.ok(gameRecordService.getUserGameRecordsByType(userId, gameType, pageable));
    }
}
