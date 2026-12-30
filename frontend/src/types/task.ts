export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "COMPLETED";

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export interface Task {
  id: number;
  title: string;
  description: string;
  project: number;
  assigned_to: number | null;
  assigned_to_username: string | null;
  created_by: number | null;
  created_by_username: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskFormData {
  title: string;
  description: string;
  project: number;
  assigned_to: number | null;
  priority: TaskPriority;
  due_date: string | null;
}