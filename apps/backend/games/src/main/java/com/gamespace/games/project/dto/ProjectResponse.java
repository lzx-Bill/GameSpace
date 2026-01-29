package com.gamespace.games.project.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import com.gamespace.games.project.model.ProjectStatus;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ProjectResponse {
    private String id;
    private String name;
    private String description;
    private ProjectStatus status;
    private String coverId;
    private List<String> tags;
    private LocalDate dueDate;
    private Instant createdAt;
    private Instant updatedAt;
}
