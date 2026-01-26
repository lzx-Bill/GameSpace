export type ProjectStatus = "PLANNING" | "IN_PROGRESS" | "COMPLETED";

export type Project = {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  coverId: string;
  tags: string[];
  dueDate?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProjectStats = {
  total: number;
  planning: number;
  inProgress: number;
  completed: number;
};

export type ProjectRequest = {
  name: string;
  description?: string;
  status: ProjectStatus;
  coverId: string;
  tags: string[];
  dueDate?: string | null;
};
