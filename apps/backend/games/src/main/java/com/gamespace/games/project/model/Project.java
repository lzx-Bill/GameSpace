package com.gamespace.games.project.model;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.Data;

@Data
@Document(collection = "projects")
public class Project {
    @Id
    private String id;

    @Indexed
    private String ownerId;

    private String name;
    private String description;

    @Indexed
    private ProjectStatus status;

    private String coverId;
    private List<String> tags;

    @Indexed
    private LocalDate dueDate;

    private Instant createdAt;
    private Instant updatedAt;
}
