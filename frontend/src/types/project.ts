export type Project = {
  id: number;
  title: string;
  description: string;
  status: "PLANNING" | "IN_PROGRESS" | "COMPLETED" | "ON_HOLD";
  priority: "LOW" | "MEDIUM" | "HIGH";
  start_date: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
};

export type ProjectFormData = {
  title: string;
  description: string;
  status: Project["status"];
  priority: Project["priority"];
  start_date: string | null;
  due_date: string | null;
};