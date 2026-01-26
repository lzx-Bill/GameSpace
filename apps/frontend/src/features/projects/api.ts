import { api } from "../../lib/api";
import { Project, ProjectRequest, ProjectStats, ProjectStatus } from "./types";

export const fetchProjects = async (status?: ProjectStatus, tag?: string) => {
  const params: Record<string, string> = {};
  if (status) {
    params.status = status;
  }
  if (tag) {
    params.tag = tag;
  }
  const response = await api.get<Project[]>("/api/projects", { params });
  return response.data;
};

export const fetchProjectStats = async () => {
  const response = await api.get<ProjectStats>("/api/projects/stats");
  return response.data;
};

export const fetchProject = async (id: string) => {
  const response = await api.get<Project>(`/api/projects/${id}`);
  return response.data;
};

export const createProject = async (payload: ProjectRequest) => {
  const response = await api.post<Project>("/api/projects", payload);
  return response.data;
};

export const updateProject = async (id: string, payload: ProjectRequest) => {
  const response = await api.put<Project>(`/api/projects/${id}`, payload);
  return response.data;
};

export const deleteProject = async (id: string) => {
  await api.delete(`/api/projects/${id}`);
};
