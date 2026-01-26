package com.gamespace.games.snake.service;

import com.gamespace.games.snake.dto.SnakeGameRequest;
import com.gamespace.games.snake.dto.SnakeGameResponse;
import com.gamespace.games.snake.model.SnakeGameDetail;
import com.gamespace.games.snake.repository.SnakeGameDetailRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 贪吃蛇游戏服务
 */
@Service
@RequiredArgsConstructor
public class SnakeGameService {
    
    private final SnakeGameDetailRepository detailRepository;
    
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
}
