package com.gamespace.games.common.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

/**
 * 通用游戏记录模型
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "game_records")
@CompoundIndexes({
    @CompoundIndex(name = "user_played_idx", def = "{'userId': 1, 'playedAt': -1}"),
    @CompoundIndex(name = "game_score_idx", def = "{'gameType': 1, 'score': -1}")
})
public class GameRecord {
    
    @Id
    private String id;
    
    @Indexed
    private String userId;
    
    @Indexed
    private String gameType;
    
    private Integer score;
    
    private Long duration;
    
    @Indexed
    private LocalDateTime playedAt;
    
    @CreatedDate
    private LocalDateTime createdAt;
    
    @LastModifiedDate
    private LocalDateTime updatedAt;
}
