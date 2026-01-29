package com.gamespace.games.project.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ProjectStatsResponse {
    private long total;
    private long planning;
    private long inProgress;
    private long completed;
}
