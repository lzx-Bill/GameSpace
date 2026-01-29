package com.gamespace.games.project.dto;

import java.time.LocalDate;
import java.util.List;

import com.gamespace.games.project.model.ProjectStatus;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ProjectRequest {
    @NotBlank
    @Size(max = 50)
    private String name;

    @Size(max = 200)
    private String description;

    @NotNull
    private ProjectStatus status;

    @NotBlank
    private String coverId;

    @Size(max = 10)
    private List<@Size(max = 20) String> tags;

    private LocalDate dueDate;
}
