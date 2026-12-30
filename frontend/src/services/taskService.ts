import api from "./api";
import type { Task, TaskFormData, TaskStatus } from "../types/task";

export const getTasks = async (): Promise<Task[]> => {
  const response = await api.get("/tasks/");
  return response.data;
};

export const createTask = async (
  data: TaskFormData
): Promise<Task> => {
  const response = await api.post("/tasks/", data);
  return response.data;
};

export const updateTask = async (
  id: number,
  data: Partial<TaskFormData> & { status?: TaskStatus }
): Promise<Task> => {
  const response = await api.patch(`/tasks/${id}/`, data);
  return response.data;
};

export const deleteTask = async (id: number): Promise<void> => {
  await api.delete(`/tasks/${id}/`);
};