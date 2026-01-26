package com.gamespace.games.snake.service;

import com.gamespace.games.common.model.GameRecord;
import com.gamespace.games.common.service.GameRecordService;
import com.gamespace.games.snake.dto.SnakeGameRequest;
import com.gamespace.games.snake.dto.SnakeGameResponse;
import com.gamespace.games.snake.model.SnakeGameDetail;
import com.gamespace.games.snake.repository.SnakeGameDetailRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 贪吃蛇游戏服务
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SnakeGameService {
    
    private static final String GAME_TYPE = "SNAKE";
    
    private final SnakeGameDetailRepository detailRepository;
    private final GameRecordService gameRecordService;
    
    /**
     * 保存完整的游戏记录（通用记录 + 游戏详情）
     * 
     * @param userId 用户ID
     * @param request 游戏数据请求
     * @return 完整的游戏响应
     */
    @Transactional
    public SnakeGameResponse saveCompleteGameRecord(String userId, SnakeGameRequest request) {
        // 1. 保存通用游戏记录
        GameRecord gameRecord = gameRecordService.createGameRecord(
            userId,
            GAME_TYPE,
            request.getScore(),
            request.getDuration()
        );
        
        log.info("Saved game record for user {}: recordId={}, score={}", 
            userId, gameRecord.getId(), request.getScore());
        
        // 2. 保存游戏专属详情
        SnakeGameDetail detail = saveGameDetail(gameRecord.getId(), request);
        
        log.info("Saved snake game detail: recordId={}, finalLength={}, foodEaten={}", 
            gameRecord.getId(), detail.getFinalLength(), detail.getFoodEaten());
        
        // 3. 构建完整响应
        return buildGameResponse(
            gameRecord.getId(),
            gameRecord.getUserId(),
            gameRecord.getScore(),
            gameRecord.getDuration(),
            gameRecord.getPlayedAt(),
            detail
        );
    }
    
    /**
     * 保存游戏详情
     */
    @Transactional
    public SnakeGameDetail saveGameDetail(String recordId, SnakeGameRequest request) {
        SnakeGameDetail detail = SnakeGameDetail.builder()
            .recordId(recordId)
            .finalLength(request.getFinalLength())
            .foodEaten(request.getFoodEaten())
            .maxCombo(request.getMaxCombo())
            .difficulty(request.getDifficulty())
            .gridSize(request.getGridSize())
            .finalHeadPosition(SnakeGameDetail.Position.builder()
                .x(request.getFinalHeadPosition().getX())
                .y(request.getFinalHeadPosition().getY())
                .build())
            .endReason(request.getEndReason())
            .totalMoves(request.getTotalMoves())
            .build();
        
        return detailRepository.save(detail);
    }
    
    /**
     * 获取游戏详情
     */
    public SnakeGameDetail getGameDetail(String recordId) {
        return detailRepository.findByRecordId(recordId)
            .orElseThrow(() -> new RuntimeException("Game detail not found"));
    }
    
    /**
     * 批量获取游戏详情
     */
    public Map<String, SnakeGameDetail> getGameDetails(List<String> recordIds) {
        List<SnakeGameDetail> details = detailRepository.findByRecordIdIn(recordIds);
        return details.stream()
            .collect(Collectors.toMap(SnakeGameDetail::getRecordId, detail -> detail));
    }
    
    /**
     * 构建游戏响应
     */
    public SnakeGameResponse buildGameResponse(
            String recordId,
            String userId,
            Integer score,
            Long duration,
            LocalDateTime playedAt,
            SnakeGameDetail detail) {
        
        return SnakeGameResponse.builder()
            .id(recordId)
            .userId(userId)
            .score(score)
            .duration(duration)
            .playedAt(playedAt)
            .finalLength(detail.getFinalLength())
            .foodEaten(detail.getFoodEaten())
            .maxCombo(detail.getMaxCombo())
            .difficulty(detail.getDifficulty())
            .gridSize(detail.getGridSize())
            .finalHeadPosition(SnakeGameResponse.PositionDTO.builder()
                .x(detail.getFinalHeadPosition().getX())
                .y(detail.getFinalHeadPosition().getY())
                .build())
            .endReason(detail.getEndReason())
            .totalMoves(detail.getTotalMoves())
            .build();
    }
    
    /**
     * 获取最高连击榜（前10名）
     */
    public List<SnakeGameDetail> getTopComboRecords() {
        return detailRepository.findTop10ByOrderByMaxComboDesc();
    }
    
    /**
     * 获取最长蛇长度榜（前10名）
     */
    public List<SnakeGameDetail> getTopLengthRecords() {
        return detailRepository.findTop10ByOrderByFinalLengthDesc();
    }
    
    /**
     * 统计各难度的游戏次数
     */
    public Map<String, Long> getDifficultyStats() {
        return Map.of(
            "EASY", detailRepository.countByDifficulty("EASY"),
            "MEDIUM", detailRepository.countByDifficulty("MEDIUM"),
            "HARD", detailRepository.countByDifficulty("HARD")
        );
    }
    
    /**
     * 统计各结束原因的游戏次数
     */
    public Map<String, Long> getEndReasonStats() {
        return Map.of(
            "WALL_COLLISION", detailRepository.countByEndReason("WALL_COLLISION"),
            "SELF_COLLISION", detailRepository.countByEndReason("SELF_COLLISION"),
            "MANUAL_QUIT", detailRepository.countByEndReason("MANUAL_QUIT")
        );
    }
}
