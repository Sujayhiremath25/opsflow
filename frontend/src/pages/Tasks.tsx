import { useEffect, useState } from "react";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../services/taskService";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import type {
  Task,
  TaskStatus,
  TaskPriority,
  TaskFormData,
} from "../types/task";

interface Project {
  id: number;
  title: string;
}

interface Employee {
  id: number;
  username: string;
  role_display?: string;
}

const columns: { title: string; status: TaskStatus }[] = [
  { title: "To Do", status: "TODO" },
  { title: "In Progress", status: "IN_PROGRESS" },
  { title: "In Review", status: "IN_REVIEW" },
  { title: "Completed", status: "COMPLETED" },
];

const priorityClass: Record<TaskPriority, string> = {
  LOW: "priority-low",
  MEDIUM: "priority-medium",
  HIGH: "priority-high",
};

export default function Tasks() {
  const { user } = useAuth();

  const role = user?.role;
  const canManage = role === "ADMIN" || role === "MANAGER";

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState<TaskFormData>({
    title: "",
    description: "",
    project: 0,
    assigned_to: null,
    priority: "MEDIUM",
    due_date: null,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [taskResponse, projectResponse] = await Promise.all([
        getTasks(),
        api.get("/projects/"),
      ]);

      setTasks(taskResponse);
      setProjects(projectResponse.data);

      if (canManage) {
        const employeeResponse = await api.get("/auth/employees/");
        setEmployees(
          employeeResponse.data.filter(
            (employee: Employee) => employee.role_display === "Employee"
          )
        );
      }
    } catch {
      setError("Unable to load tasks. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await createTask({
        ...form,
        project: Number(form.project),
        assigned_to: form.assigned_to
          ? Number(form.assigned_to)
          : null,
      });

      setShowForm(false);
      setForm({
        title: "",
        description: "",
        project: 0,
        assigned_to: null,
        priority: "MEDIUM",
        due_date: null,
      });

      await loadData();
    } catch {
      setError("Could not create task. Check the form and permissions.");
    }
  };

  const handleStatusChange = async (
    task: Task,
    status: TaskStatus
  ) => {
    try {
      await updateTask(task.id, { status });
      await loadData();
    } catch {
      setError("Could not update task status.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await deleteTask(id);
      setTasks((previous) => previous.filter((task) => task.id !== id));
    } catch {
      setError("Could not delete task.");
    }
  };

  const getProjectName = (id: number) =>
    projects.find((project) => project.id === id)?.title ?? "Project";

  if (loading) {
    return <div className="tasks-loading">Loading tasks...</div>;
  }

  return (
    <main className="tasks-page">
      <header className="tasks-header">
        <div>
          <span className="tasks-eyebrow">WORKSPACE / TASKS</span>
          <h1>Task Management</h1>
          <p>Plan, organize and track your team's work.</p>
        </div>

        {canManage && (
          <button
            className="primary-button"
            onClick={() => setShowForm(true)}
          >
            + Create Task
          </button>
        )}
      </header>

      <section className="task-summary">
        <div className="summary-card">
          <span>Total Tasks</span>
          <strong>{tasks.length}</strong>
        </div>
        <div className="summary-card">
          <span>To Do</span>
          <strong>
            {tasks.filter((t) => t.status === "TODO").length}
          </strong>
        </div>
        <div className="summary-card">
          <span>In Progress</span>
          <strong>
            {tasks.filter((t) => t.status === "IN_PROGRESS").length}
          </strong>
        </div>
        <div className="summary-card">
          <span>Completed</span>
          <strong>
            {tasks.filter((t) => t.status === "COMPLETED").length}
          </strong>
        </div>
      </section>

      {error && <div className="tasks-error">{error}</div>}

      <section className="kanban-board">
        {columns.map((column) => {
          const columnTasks = tasks.filter(
            (task) => task.status === column.status
          );

          return (
            <div className="kanban-column" key={column.status}>
              <div className="column-header">
                <h2>{column.title}</h2>
                <span>{columnTasks.length}</span>
              </div>

              <div className="task-list">
                {columnTasks.map((task) => (
                  <article className="task-card" key={task.id}>
                    <div className="task-card-top">
                      <span className={priorityClass[task.priority]}>
                        {task.priority}
                      </span>

                      {canManage && (
                        <button
                          className="delete-task"
                          onClick={() => handleDelete(task.id)}
                          aria-label="Delete task"
                        >
                          ×
                        </button>
                      )}
                    </div>

                    <h3>{task.title}</h3>
                    <p>{task.description || "No description provided."}</p>

                    <div className="task-project">
                      {getProjectName(task.project)}
                    </div>

                    <div className="task-card-footer">
                      <span>
                        {task.assigned_to_username
                          ? `@${task.assigned_to_username}`
                          : "Unassigned"}
                      </span>
                      <span>
                        {task.due_date
                          ? new Date(task.due_date).toLocaleDateString()
                          : "No deadline"}
                      </span>
                    </div>

                    <select
                      className="status-select"
                      value={task.status}
                      onChange={(e) =>
                        handleStatusChange(
                          task,
                          e.target.value as TaskStatus
                        )
                      }
                      aria-label={`Change status for ${task.title}`}
                    >
                      {columns.map((item) => (
                        <option
                          key={item.status}
                          value={item.status}
                        >
                          {item.title}
                        </option>
                      ))}
                    </select>
                  </article>
                ))}

                {columnTasks.length === 0 && (
                  <div className="empty-column">
                    No tasks here yet
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {showForm && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowForm(false);
          }}
        >
          <form className="task-modal" onSubmit={handleCreate}>
            <div className="modal-heading">
              <div>
                <span className="tasks-eyebrow">WORKSPACE</span>
                <h2>Create a task</h2>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <label>Task title</label>
            <input
              required
              maxLength={200}
              placeholder="e.g. Build employee dashboard"
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
            />

            <label>Description</label>
            <textarea
              placeholder="Describe what needs to be done..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />

            <label>Project</label>
            <select
              required
              value={form.project || ""}
              onChange={(e) =>
                setForm({ ...form, project: Number(e.target.value) })
              }
            >
              <option value="" disabled>
                Select project
              </option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </select>

            <label>Assign employee</label>
            <select
              value={form.assigned_to ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  assigned_to: e.target.value
                    ? Number(e.target.value)
                    : null,
                })
              }
            >
              <option value="">Unassigned</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.username}
                </option>
              ))}
            </select>

            <div className="form-row">
              <div>
                <label>Priority</label>
                <select
                  value={form.priority}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      priority: e.target.value as TaskPriority,
                    })
                  }
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>

              <div>
                <label>Due date</label>
                <input
                  type="date"
                  value={form.due_date ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      due_date: e.target.value || null,
                    })
                  }
                />
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="primary-button">
                Create Task
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}