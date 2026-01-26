package com.gamespace.games.common.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlayedGameInfo {
    private String gameType;
    private Integer bestScore;
    private Long totalPlays;
    private Long totalDuration;
    private LocalDateTime lastPlayedAt;
}
