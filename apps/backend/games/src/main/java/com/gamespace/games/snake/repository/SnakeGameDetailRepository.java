package com.gamespace.games.snake.repository;

import com.gamespace.games.snake.model.SnakeGameDetail;
import org.springframework.data.mongodb.repository.MongoRepository;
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
}
