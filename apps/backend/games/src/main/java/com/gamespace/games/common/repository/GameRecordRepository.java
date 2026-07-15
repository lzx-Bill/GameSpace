package com.gamespace.games.common.repository;

import com.gamespace.games.common.model.GameRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 游戏记录仓库
 */
@Repository
public interface GameRecordRepository extends MongoRepository<GameRecord, String> {
    boolean existsByIdAndUserId(String id, String userId);
    
    /**
     * 根据用户ID查询游戏记录（分页）
     */
    Page<GameRecord> findByUserId(String userId, Pageable pageable);
    
    /**
     * 根据用户ID查询所有游戏记录
     */
    List<GameRecord> findByUserId(String userId);
    
    /**
     * 根据用户ID和游戏类型查询游戏记录（分页）
     */
    Page<GameRecord> findByUserIdAndGameType(String userId, String gameType, Pageable pageable);
}

