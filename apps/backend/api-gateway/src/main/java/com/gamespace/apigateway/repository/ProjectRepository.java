package com.gamespace.apigateway.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.gamespace.apigateway.model.Project;
import com.gamespace.apigateway.model.ProjectStatus;

@Repository
public interface ProjectRepository extends JpaRepository<Project, String> {
    List<Project> findByOwnerId(String ownerId);
    List<Project> findByOwnerIdAndStatus(String ownerId, ProjectStatus status);

    @Query("SELECT DISTINCT p FROM Project p JOIN p.tags t WHERE p.ownerId = :ownerId AND LOWER(t) = LOWER(:tag)")
    List<Project> findByOwnerIdAndTagsContaining(@Param("ownerId") String ownerId, @Param("tag") String tag);

    @Query("SELECT DISTINCT p FROM Project p JOIN p.tags t WHERE p.ownerId = :ownerId AND p.status = :status AND LOWER(t) = LOWER(:tag)")
    List<Project> findByOwnerIdAndStatusAndTagsContaining(@Param("ownerId") String ownerId, @Param("status") ProjectStatus status, @Param("tag") String tag);
}
