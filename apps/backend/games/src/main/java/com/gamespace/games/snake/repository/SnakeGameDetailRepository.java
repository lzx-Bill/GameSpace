package com.gamespace.games.snake.repository;

import com.gamespace.games.snake.model.SnakeGameDetail;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SnakeGameDetailRepository extends MongoRepository<SnakeGameDetail, String> {
    
    /**
     * 根据游戏记录ID查找详情
     */
    Optional<SnakeGameDetail> findByRecordId(String recordId);
    
    /**
     * 根据记录ID列表批量查找
     */
    List<SnakeGameDetail> findByRecordIdIn(List<String> recordIds);
    
    /**
     * 根据难度查找（用于统计分析）
     */
    List<SnakeGameDetail> findByDifficulty(String difficulty);
    
    /**
     * 根据结束原因查找（用于分析玩家死亡原因）
     */
    List<SnakeGameDetail> findByEndReason(String endReason);
    
    /**
     * 查找最高连击数的记录（前N名）
     */
    List<SnakeGameDetail> findTop10ByOrderByMaxComboDesc();
    
    /**
     * 查找最长蛇长度的记录（前N名）
     */
    List<SnakeGameDetail> findTop10ByOrderByFinalLengthDesc();
    
    /**
     * 统计指定难度的游戏次数
     */
    long countByDifficulty(String difficulty);
    
    /**
     * 统计指定结束原因的游戏次数
     */
    long countByEndReason(String endReason);
}
