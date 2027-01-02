import {
  DndContext,
  closestCorners,
  PointerSensor,
  TouchSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from "@dnd-kit/core";

import { CSS } from "@dnd-kit/utilities";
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
  email: string;
  is_active: boolean;
  role_display: string;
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

function DraggableTaskCard({
  id,
  children,
}: {
  id: number;
  children: React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id,
  });

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
    position: "relative",
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div className="drag-handle-row">
        <button
          type="button"
          className="drag-handle"
          {...listeners}
          {...attributes}
          aria-label="Drag task"
          title="Drag to change task status"
        >
          ⠿
        </button>
      </div>

      {children}
    </div>
  );
}

function DroppableColumn({
  status,
  children,
}: {
  status: TaskStatus;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  return (
    <div
      ref={setNodeRef}
      className={`kanban-column ${
        isOver ? "kanban-column-over" : ""
      }`}
    >
      {children}
    </div>
  );
}

export default function Tasks() {
  const { user } = useAuth();

  const role = user?.role;
  const canManage = role === "ADMIN" || role === "MANAGER";

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isEditingTask, setIsEditingTask] = useState(false);
  const [savingTask, setSavingTask] = useState(false);

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    priority: "MEDIUM" as TaskPriority,
    project: 0,
    assigned_to: null as number | null,
    due_date: "",
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 180,
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor)
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [employeeSearch, setEmployeeSearch] = useState("");
  const [showEmployeeOptions, setShowEmployeeOptions] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProject, setSelectedProject] = useState("ALL");
  const [selectedPriority, setSelectedPriority] = useState("ALL");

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
            (employee: Employee) => employee.role_display === "EMPLOYEE" && employee.is_active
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

  const filteredEmployees = employees.filter((employee) =>
  `${employee.username} ${employee.email}`
    .toLowerCase()
    .includes(employeeSearch.toLowerCase())
  );

  const selectedEmployee = employees.find(
  (employee) => employee.id === form.assigned_to
  );

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (task.assigned_to_username ?? "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesProject =
      selectedProject === "ALL" ||
      task.project === Number(selectedProject);

    const matchesPriority =
      selectedPriority === "ALL" ||
      task.priority === selectedPriority;

    return matchesSearch && matchesProject && matchesPriority;
  });   

    const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const taskId = Number(active.id);
    const newStatus = String(over.id) as TaskStatus;

    const task = tasks.find((item) => item.id === taskId);

    if (!task || task.status === newStatus) return;

    const validStatus = columns.some(
      (column) => column.status === newStatus
    );

    if (!validStatus) return;

    const previousTasks = tasks;

    // Update the UI immediately.
    setTasks((currentTasks) =>
      currentTasks.map((item) =>
        item.id === taskId
          ? { ...item, status: newStatus }
          : item
      )
    );

    setError("");

    try {
      // Save the new status in Django.
      await updateTask(taskId, {
        status: newStatus,
      });
    } catch {
      // Restore the previous UI if the API fails.
      setTasks(previousTasks);
      setError("Could not move task. Please try again.");
    }
  };

  const openTaskDetails = (task: Task) => {
      setSelectedTask(task);
      setIsEditingTask(false);

      setEditForm({
        title: task.title,
        description: task.description,
        priority: task.priority,
        project: task.project,
        assigned_to: task.assigned_to,
        due_date: task.due_date ?? "",
      });
    };
    const handleEditTask = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedTask) return;

    try {
      setSavingTask(true);
      setError("");

      const updatedTask = await updateTask(selectedTask.id, {
        ...editForm,
        due_date: editForm.due_date || null,
      });

      setTasks((current) =>
        current.map((task) =>
          task.id === updatedTask.id ? updatedTask : task
        )
      );

      setSelectedTask(updatedTask);
      setIsEditingTask(false);
    } catch {
      setError("Unable to update task. Please try again.");
    } finally {
      setSavingTask(false);
    }
  };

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
        {selectedTask && (
          <div
            className="details-backdrop"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setSelectedTask(null);
                setIsEditingTask(false);
              }
            }}
          >
            <aside className="task-details-panel">
              <div className="details-header">
                <div>
                  <span className="tasks-eyebrow">TASK DETAILS</span>
                  <h2>{isEditingTask ? "Edit Task" : "Task Overview"}</h2>
                </div>

                <button
                  className="modal-close"
                  onClick={() => {
                    setSelectedTask(null);
                    setIsEditingTask(false);
                  }}
                  type="button"
                >
                  ×
                </button>
              </div>

              {isEditingTask ? (
                <form onSubmit={handleEditTask} className="details-form">
                  <label>Task title</label>
                  <input
                    required
                    maxLength={200}
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        title: e.target.value,
                      })
                    }
                  />

                  <label>Description</label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        description: e.target.value,
                      })
                    }
                  />

                  <label>Project</label>
                  <select
                    value={editForm.project}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        project: Number(e.target.value),
                      })
                    }
                  >
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.title}
                      </option>
                    ))}
                  </select>

                  <label>Assign employee</label>
                  <select
                    value={editForm.assigned_to ?? ""}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        assigned_to: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                  >
                    <option value="">Unassigned</option>

                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.username} ({employee.email})
                      </option>
                    ))}
                  </select>

                  <label>Priority</label>
                  <select
                    value={editForm.priority}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        priority: e.target.value as TaskPriority,
                      })
                    }
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>

                  <label>Due date</label>
                  <input
                    type="date"
                    value={editForm.due_date}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        due_date: e.target.value,
                      })
                    }
                  />

                  <div className="modal-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setIsEditingTask(false)}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="primary-button"
                      disabled={savingTask}
                    >
                      {savingTask ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="details-content">
                    <span className={priorityClass[selectedTask.priority]}>
                      {selectedTask.priority} PRIORITY
                    </span>

                    <h1>{selectedTask.title}</h1>

                    <p className="details-description">
                      {selectedTask.description || "No description provided."}
                    </p>

                    <div className="details-divider" />

                    <div className="details-field">
                      <span>Project</span>
                      <strong>
                        {getProjectName(selectedTask.project)}
                      </strong>
                    </div>

                    <div className="details-field">
                      <span>Assigned employee</span>
                      <strong>
                        {selectedTask.assigned_to_username
                          ? `@${selectedTask.assigned_to_username}`
                          : "Unassigned"}
                      </strong>
                    </div>

                    <div className="details-field">
                      <span>Status</span>
                      <strong>
                        {columns.find(
                          (column) => column.status === selectedTask.status
                        )?.title}
                      </strong>
                    </div>

                    <div className="details-field">
                      <span>Due date</span>
                      <strong>
                        {selectedTask.due_date
                          ? new Date(
                              selectedTask.due_date + "T00:00:00"
                            ).toLocaleDateString()
                          : "No deadline"}
                      </strong>
                    </div>

                    <div className="details-field">
                      <span>Created by</span>
                      <strong>
                        {selectedTask.created_by_username ?? "Unknown"}
                      </strong>
                    </div>

                    <div className="details-field">
                      <span>Created on</span>
                      <strong>
                        {new Date(selectedTask.created_at).toLocaleDateString()}
                      </strong>
                    </div>
                  </div>

                  {canManage && (
                    <div className="details-actions">
                      <button
                        className="secondary-button"
                        onClick={() => setIsEditingTask(true)}
                      >
                        Edit Task
                      </button>

                      <button
                        className="delete-detail-button"
                        onClick={async () => {
                          const id = selectedTask.id;
                          await handleDelete(id);
                          setSelectedTask(null);
                        }}
                      >
                        Delete Task
                      </button>
                    </div>
                  )}
                </>
              )}
            </aside>
          </div>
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

      <div className="task-toolbar">
        <div className="task-search">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search tasks, descriptions or employees..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
        >
          <option value="ALL">All Projects</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.title}
            </option>
          ))}
        </select>

        <select
          value={selectedPriority}
          onChange={(e) => setSelectedPriority(e.target.value)}
        >
          <option value="ALL">All Priorities</option>
          <option value="HIGH">High Priority</option>
          <option value="MEDIUM">Medium Priority</option>
          <option value="LOW">Low Priority</option>
        </select>

        <button
          className="secondary-button"
          onClick={() => {
            setSearchTerm("");
            setSelectedProject("ALL");
            setSelectedPriority("ALL");
          }}
        >
          Reset
        </button>
      </div>
      
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragEnd={handleDragEnd}
      >
      <section className="kanban-board">
        {columns.map((column) => {
          const columnTasks = filteredTasks.filter(
            (task) => task.status === column.status
          );

          return (
            <DroppableColumn key={column.status} status={column.status}>
              <div className="column-header">
                <h2>{column.title}</h2>
                <span>{columnTasks.length}</span>
              </div>

              <div className="task-list">
                {columnTasks.map((task) => (
                  <DraggableTaskCard key={task.id} id={task.id}>
                    <article className="task-card">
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

                    <button
                      type="button"
                      className="task-title-button"
                      onClick={() => openTaskDetails(task)}
                    >
                      {task.title}
                    </button>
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
                </DraggableTaskCard>
                ))}

                {columnTasks.length === 0 && (
                  <div className="empty-column">
                    No tasks here yet
                  </div>
                )}
              </div>
            </DroppableColumn>
          );
        })}
      </section>
      </DndContext>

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

            <label>Assign Employee</label>

            <div className="employee-selector">
              <input
                type="text"
                placeholder="Search employees..."
                value={
                  showEmployeeOptions
                    ? employeeSearch
                    : selectedEmployee
                      ? selectedEmployee.username
                      : ""
                }
                onFocus={() => {
                  setEmployeeSearch("");
                  setShowEmployeeOptions(true);
                }}
                onChange={(e) => setEmployeeSearch(e.target.value)}
              />

              {showEmployeeOptions && (
                <div className="employee-options">
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setForm({ ...form, assigned_to: null });
                      setShowEmployeeOptions(false);
                      setEmployeeSearch("");
                    }}
                  >
                    Unassigned
                  </button>

                  {filteredEmployees.map((employee) => (
                    <button
                      type="button"
                      key={employee.id}
                      className="employee-option"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setForm({
                          ...form,
                          assigned_to: employee.id,
                        });
                        setShowEmployeeOptions(false);
                        setEmployeeSearch("");
                      }}
                    >
                      <span className="employee-avatar">
                        {employee.username.charAt(0).toUpperCase()}
                      </span>

                      <span className="employee-info">
                        <strong>{employee.username}</strong>
                        <small>{employee.email}</small>
                      </span>

                      {form.assigned_to === employee.id && (
                        <span>✓</span>
                      )}
                    </button>
                  ))}

                  {filteredEmployees.length === 0 && (
                    <p className="employee-empty">No employees found.</p>
                  )}
                </div>
              )}
            </div>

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