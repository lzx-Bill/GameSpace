package com.gamespace.games.common.repository;

import com.gamespace.games.common.model.GameRecord;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

/**
 * 游戏记录仓库
 */
@Repository
public interface GameRecordRepository extends MongoRepository<GameRecord, String> {
}
