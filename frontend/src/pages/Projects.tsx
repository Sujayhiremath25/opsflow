import { useEffect, useState } from "react";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../services/projectServices";

import type { Project, ProjectFormData } from "../types/project";

const initialForm: ProjectFormData = {
  title: "",
  description: "",
  status: "PLANNING",
  priority: "MEDIUM",
  start_date: "",
  due_date: "",
};

function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState<ProjectFormData>(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchProjects = async () => {
    try {
      setError("");
      const data = await getProjects();
      setProjects(data);
    } catch {
      setError("Unable to load projects. Check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        start_date: form.start_date || null,
        due_date: form.due_date || null,
      };

      if (editingId !== null) {
        await updateProject(editingId, payload);
      } else {
        await createProject(payload);
      }

      setForm(initialForm);
      setEditingId(null);
      await fetchProjects();
    } catch {
      setError("Unable to save project. Check the entered details.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (project: Project) => {
    setEditingId(project.id);

    setForm({
      title: project.title,
      description: project.description,
      status: project.status,
      priority: project.priority,
      start_date: project.start_date || "",
      due_date: project.due_date || "",
    });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this project?")) {
      return;
    }

    try {
      setError("");
      await deleteProject(id);
      await fetchProjects();
    } catch {
      setError("Unable to delete project.");
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  if (loading) {
    return <div className="page-content">Loading projects...</div>;
  }

  return (
    <div className="page-content">
      <center><h2>Project Management</h2>
      <p>Create and manage your projects.</p></center>

      {error && <p className="error-message">{error}</p>}

      <form className="project-form" onSubmit={handleSubmit}>
        <h3>{editingId !== null ? "Edit Project" : "Create Project"}</h3>

        <label>Project Title</label>
        <input
          type="text"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Enter project title"
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Enter project description"
        />

        <label>Status</label>
        <select
          name="status"
          value={form.status}
          onChange={handleChange}
        >
          <option value="PLANNING">Planning</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="ON_HOLD">On Hold</option>
        </select>

        <label>Priority</label>
        <select
          name="priority"
          value={form.priority}
          onChange={handleChange}
        >
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>

        <label>Start Date</label>
        <input
          type="date"
          name="start_date"
          value={form.start_date || ""}
          onChange={handleChange}
        />

        <label>Due Date</label>
        <input
          type="date"
          name="due_date"
          value={form.due_date || ""}
          onChange={handleChange}
        />

        <button type="submit" disabled={saving}>
          {saving
            ? "Saving..."
            : editingId !== null
              ? "Update Project"
              : "Create Project"}
        </button>

        {editingId !== null && (
          <button type="button" onClick={handleCancel}>
            Cancel
          </button>
        )}
      </form>

      <section className="project-list">
        <h3>All Projects ({projects.length})</h3>

        {projects.length === 0 ? (
          <p>No projects available. Create your first project!</p>
        ) : (
          projects.map((project) => (
            <div className="project-card" key={project.id}>
              <h3>{project.title}</h3>

              <p>{project.description}</p>

              <p>Status: {project.status.replace("_", " ")}</p>
              <p>Priority: {project.priority}</p>
              <p>Due Date: {project.due_date || "Not specified"}</p>

              <button onClick={() => handleEdit(project)}>
                Edit
              </button>

              <button onClick={() => handleDelete(project.id)}>
                Delete
              </button>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default Projects;