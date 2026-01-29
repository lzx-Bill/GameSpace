package com.gamespace.games.project.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.gamespace.games.project.model.Project;
import com.gamespace.games.project.model.ProjectStatus;

public interface ProjectRepository extends MongoRepository<Project, String> {
    List<Project> findByOwnerId(String ownerId);
    List<Project> findByOwnerIdAndStatus(String ownerId, ProjectStatus status);
    List<Project> findByOwnerIdAndTagsContaining(String ownerId, String tag);
    List<Project> findByOwnerIdAndStatusAndTagsContaining(String ownerId, ProjectStatus status, String tag);
}
