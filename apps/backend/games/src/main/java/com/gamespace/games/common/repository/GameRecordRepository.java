package com.gamespace.games.common.repository;

import com.gamespace.games.common.dto.PlayedGameInfo;
import com.gamespace.games.common.model.GameRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * 游戏记录仓库
 */
@Repository
public interface GameRecordRepository extends JpaRepository<GameRecord, String> {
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

    /**
     * 获取用户玩过的游戏列表（聚合）
     */
    @Query("SELECT new com.gamespace.games.common.dto.PlayedGameInfo(" +
           "g.gameType, " +
           "MAX(g.score), " +
           "COUNT(g), " +
           "SUM(g.duration), " +
           "MAX(g.playedAt)) " +
           "FROM GameRecord g " +
           "WHERE g.userId = :userId " +
           "GROUP BY g.gameType " +
           "ORDER BY MAX(g.playedAt) DESC")
    List<PlayedGameInfo> findUserPlayedGames(@Param("userId") String userId);
}
