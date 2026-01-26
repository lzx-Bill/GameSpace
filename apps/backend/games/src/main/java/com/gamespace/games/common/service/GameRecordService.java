package com.gamespace.games.common.service;

import com.gamespace.games.common.model.GameRecord;
import com.gamespace.games.common.repository.GameRecordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * 游戏记录服务
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class GameRecordService {
    
    private final GameRecordRepository gameRecordRepository;
    
    @Transactional
    public GameRecord createGameRecord(String userId, String gameType, Integer score, Long duration) {
        GameRecord record = GameRecord.builder()
            .userId(userId)
            .gameType(gameType)
            .score(score)
            .duration(duration)
            .playedAt(LocalDateTime.now())
            .build();
        
        GameRecord saved = gameRecordRepository.save(record);
        log.info("Game record created: id={}, userId={}, gameType={}, score={}", 
            saved.getId(), userId, gameType, score);
        
        return saved;
    }
}
