import api from "./api";
import type { Project, ProjectFormData } from "../types/project";

export const getProjects = async () => {
  const response = await api.get<Project[]>("/projects/");
  return response.data;
};

export const createProject = async (data: ProjectFormData) => {
  const response = await api.post<Project>("/projects/", data);
  return response.data;
};

export const updateProject = async (
  id: number,
  data: ProjectFormData
) => {
  const response = await api.patch<Project>(`/projects/${id}/`, data);
  return response.data;
};

export const deleteProject = async (id: number) => {
  await api.delete(`/projects/${id}/`);
};