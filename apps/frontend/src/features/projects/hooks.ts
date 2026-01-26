import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { createProject, deleteProject, fetchProject, fetchProjects, fetchProjectStats, updateProject } from "./api";
import { ProjectRequest, ProjectStatus } from "./types";

export const useProjects = (status?: ProjectStatus, tag?: string, enabled = true) =>
  useQuery({ queryKey: ["projects", status, tag], queryFn: () => fetchProjects(status, tag), enabled });

export const useProjectStats = (enabled = true) =>
  useQuery({ queryKey: ["projectStats"], queryFn: fetchProjectStats, enabled });

export const useProject = (id: string, enabled = true) =>
  useQuery({ queryKey: ["project", id], queryFn: () => fetchProject(id), enabled: enabled && Boolean(id) });

export const useCreateProject = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: ProjectRequest) => createProject(payload),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["projects"], exact: false });
      client.invalidateQueries({ queryKey: ["projectStats"], exact: false });
    }
  });
};

export const useUpdateProject = (id: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: ProjectRequest) => updateProject(id, payload),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["projects"], exact: false });
      client.invalidateQueries({ queryKey: ["projectStats"], exact: false });
      client.invalidateQueries({ queryKey: ["project", id], exact: true });
    }
  });
};

export const useDeleteProject = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteProject(id),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["projects"], exact: false });
      client.invalidateQueries({ queryKey: ["projectStats"], exact: false });
    }
  });
};
