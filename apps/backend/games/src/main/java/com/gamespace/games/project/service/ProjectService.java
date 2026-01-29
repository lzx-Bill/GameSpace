package com.gamespace.games.project.service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.gamespace.games.project.dto.ProjectRequest;
import com.gamespace.games.project.dto.ProjectResponse;
import com.gamespace.games.project.dto.ProjectStatsResponse;
import com.gamespace.games.project.model.Project;
import com.gamespace.games.project.model.ProjectStatus;
import com.gamespace.games.project.repository.ProjectRepository;

@Service
public class ProjectService {
    private static final int MAX_TAGS = 10;
    private static final int MAX_TAG_LENGTH = 20;

    private final ProjectRepository projectRepository;

    public ProjectService(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    public ProjectResponse create(String ownerId, ProjectRequest request) {
        Project project = new Project();
        project.setOwnerId(ownerId);
        applyRequest(project, request);
        project.setCreatedAt(Instant.now());
        project.setUpdatedAt(Instant.now());
        Project saved = projectRepository.save(project);
        return toResponse(saved);
    }

    public ProjectResponse update(String ownerId, String projectId, ProjectRequest request) {
        Project project = getOwnedProject(ownerId, projectId);
        applyRequest(project, request);
        project.setUpdatedAt(Instant.now());
        Project saved = projectRepository.save(project);
        return toResponse(saved);
    }

    public ProjectResponse getById(String ownerId, String projectId) {
        return toResponse(getOwnedProject(ownerId, projectId));
    }

    public List<ProjectResponse> list(String ownerId, Optional<ProjectStatus> status, Optional<String> tag) {
        List<Project> projects;
        if (status.isPresent() && tag.isPresent()) {
            projects = projectRepository.findByOwnerIdAndStatusAndTagsContaining(ownerId, status.get(), tag.get());
        } else if (status.isPresent()) {
            projects = projectRepository.findByOwnerIdAndStatus(ownerId, status.get());
        } else if (tag.isPresent()) {
            projects = projectRepository.findByOwnerIdAndTagsContaining(ownerId, tag.get());
        } else {
            projects = projectRepository.findByOwnerId(ownerId);
        }

        return projects.stream()
                .sorted(Comparator.comparing(Project::getUpdatedAt).reversed())
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public void delete(String ownerId, String projectId) {
        Project project = getOwnedProject(ownerId, projectId);
        projectRepository.delete(project);
    }

    public ProjectStatsResponse stats(String ownerId) {
        List<Project> projects = projectRepository.findByOwnerId(ownerId);
        long total = projects.size();
        long planning = projects.stream().filter(p -> p.getStatus() == ProjectStatus.PLANNING).count();
        long inProgress = projects.stream().filter(p -> p.getStatus() == ProjectStatus.IN_PROGRESS).count();
        long completed = projects.stream().filter(p -> p.getStatus() == ProjectStatus.COMPLETED).count();
        return new ProjectStatsResponse(total, planning, inProgress, completed);
    }

    private Project getOwnedProject(String ownerId, String projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new IllegalArgumentException("Project not found"));
        if (!project.getOwnerId().equals(ownerId)) {
            throw new IllegalArgumentException("Project not found");
        }
        return project;
    }

    private void applyRequest(Project project, ProjectRequest request) {
        project.setName(request.getName().trim());
        project.setDescription(request.getDescription());
        project.setStatus(request.getStatus());
        project.setCoverId(request.getCoverId().trim());
        project.setTags(normalizeTags(request.getTags()));
        project.setDueDate(request.getDueDate());
    }

    private List<String> normalizeTags(List<String> tags) {
        if (tags == null) {
            return List.of();
        }
        List<String> cleaned = new ArrayList<>();
        for (String tag : tags) {
            if (tag == null) {
                continue;
            }
            String value = tag.trim();
            if (value.isEmpty()) {
                continue;
            }
            if (value.length() > MAX_TAG_LENGTH) {
                throw new IllegalArgumentException("Tag length exceeds " + MAX_TAG_LENGTH);
            }
            String normalized = value.toLowerCase(Locale.ROOT);
            if (!cleaned.contains(normalized)) {
                cleaned.add(normalized);
            }
        }
        if (cleaned.size() > MAX_TAGS) {
            throw new IllegalArgumentException("Too many tags (max " + MAX_TAGS + ")");
        }
        return cleaned;
    }

    private ProjectResponse toResponse(Project project) {
        return ProjectResponse.builder()
                .id(project.getId())
                .name(project.getName())
                .description(project.getDescription())
                .status(project.getStatus())
                .coverId(project.getCoverId())
                .tags(project.getTags())
                .dueDate(project.getDueDate())
                .createdAt(project.getCreatedAt())
                .updatedAt(project.getUpdatedAt())
                .build();
    }
}
