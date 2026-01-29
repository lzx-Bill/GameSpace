package com.gamespace.apigateway.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.gamespace.apigateway.dto.ProjectRequest;
import com.gamespace.apigateway.dto.ProjectResponse;
import com.gamespace.apigateway.dto.ProjectStatsResponse;
import com.gamespace.apigateway.model.ProjectStatus;
import com.gamespace.apigateway.service.ProjectService;
import com.gamespace.apigateway.util.SecurityUtils;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/projects")
@Validated
public class ProjectController {
    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public ResponseEntity<List<ProjectResponse>> list(
            @RequestParam(name = "status") Optional<ProjectStatus> status,
            @RequestParam(name = "tag") Optional<String> tag) {
        String ownerId = SecurityUtils.getCurrentUserId();
        if (ownerId == null) {
            return ResponseEntity.ok(List.of());
        }
        return ResponseEntity.ok(projectService.list(ownerId, status, tag));
    }

    @GetMapping("/stats")
    public ResponseEntity<ProjectStatsResponse> stats() {
        String ownerId = SecurityUtils.getCurrentUserId();
        if (ownerId == null) {
            return ResponseEntity.ok(new ProjectStatsResponse(0, 0, 0, 0));
        }
        return ResponseEntity.ok(projectService.stats(ownerId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectResponse> getById(@PathVariable String id) {
        String ownerId = SecurityUtils.getCurrentUserId();
        if (ownerId == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(projectService.getById(ownerId, id));
    }

    @PostMapping
    public ResponseEntity<ProjectResponse> create(@Valid @RequestBody ProjectRequest request) {
        String ownerId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(projectService.create(ownerId, request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjectResponse> update(@PathVariable String id, @Valid @RequestBody ProjectRequest request) {
        String ownerId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(projectService.update(ownerId, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        String ownerId = SecurityUtils.getCurrentUserId();
        projectService.delete(ownerId, id);
        return ResponseEntity.noContent().build();
    }
}
