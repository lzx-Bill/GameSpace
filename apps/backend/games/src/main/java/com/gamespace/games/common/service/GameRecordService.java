package com.gamespace.games.common.service;

import com.gamespace.games.common.dto.PlayedGameInfo;
import com.gamespace.games.common.dto.UserGameStatsResponse;
import com.gamespace.games.common.model.GameRecord;
import com.gamespace.games.common.repository.GameRecordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 游戏记录服务
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class GameRecordService {
    
    private final GameRecordRepository gameRecordRepository;
    private final MongoTemplate mongoTemplate;
    
    @Transactional
    public GameRecord createGameRecord(String userId, String gameType, Integer score, Long duration) {
        log.info("创建游戏记录 - userId: {}, gameType: {}, score: {}, duration: {}秒", 
            userId, gameType, score, duration);
        
        GameRecord record = GameRecord.builder()
            .userId(userId)
            .gameType(gameType)
            .score(score)
            .duration(duration)
            .playedAt(LocalDateTime.now())
            .build();
        
        GameRecord saved = gameRecordRepository.save(record);
        log.info("✓ 游戏记录已保存到数据库 - id: {}, userId: {}, gameType: {}, score: {}, duration: {}秒", 
            saved.getId(), userId, gameType, score, duration);
        
        return saved;
    }
    
    /**
     * 获取用户的游戏记录（分页）
     */
    public Page<GameRecord> getUserGameRecords(String userId, Pageable pageable) {
        return gameRecordRepository.findByUserId(userId, pageable);
    }

    public boolean ownsRecord(String userId, String recordId) {
        return gameRecordRepository.existsByIdAndUserId(recordId, userId);
    }
    
    /**
     * 获取用户在某个游戏中的记录（分页）
     */
    public Page<GameRecord> getUserGameRecordsByType(String userId, String gameType, Pageable pageable) {
        return gameRecordRepository.findByUserIdAndGameType(userId, gameType, pageable);
    }
    
    /**
     * 获取用户玩过的游戏列表（聚合）
     */
    public List<PlayedGameInfo> getUserPlayedGames(String userId) {
        Aggregation aggregation = Aggregation.newAggregation(
            Aggregation.match(Criteria.where("userId").is(userId)),
            Aggregation.group("gameType")
                .max("score").as("bestScore")
                .count().as("totalPlays")
                .sum("duration").as("totalDuration")
                .max("playedAt").as("lastPlayedAt"),
            Aggregation.project()
                .and("_id").as("gameType")
                .and("bestScore").as("bestScore")
                .and("totalPlays").as("totalPlays")
                .and("totalDuration").as("totalDuration")
                .and("lastPlayedAt").as("lastPlayedAt"),
            Aggregation.sort(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC, "lastPlayedAt"))
        );
        
        AggregationResults<PlayedGameInfo> results = mongoTemplate.aggregate(
            aggregation, "game_records", PlayedGameInfo.class);
        
        return results.getMappedResults();
    }
    
    /**
     * 获取用户游戏统计
     */
    public UserGameStatsResponse getUserGameStats(String userId) {
        List<GameRecord> records = gameRecordRepository.findByUserId(userId);
        
        if (records.isEmpty()) {
            return UserGameStatsResponse.builder()
                .totalGamesPlayed(0L)
                .totalPlayTime(0L)
                .highestScore(0)
                .uniqueGamesCount(0L)
                .build();
        }
        
        long totalGamesPlayed = records.size();
        long totalPlayTime = records.stream()
            .mapToLong(r -> r.getDuration() != null ? r.getDuration() : 0)
            .sum();
        int highestScore = records.stream()
            .mapToInt(r -> r.getScore() != null ? r.getScore() : 0)
            .max()
            .orElse(0);
        long uniqueGamesCount = records.stream()
            .map(GameRecord::getGameType)
            .distinct()
            .count();
        
        return UserGameStatsResponse.builder()
            .totalGamesPlayed(totalGamesPlayed)
            .totalPlayTime(totalPlayTime)
            .highestScore(highestScore)
            .uniqueGamesCount(uniqueGamesCount)
            .build();
    }
}

