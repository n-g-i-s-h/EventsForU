import { useState, useEffect } from "react";

function Tasks({
  tasks = [],
  onTaskCreated,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    due_date: "",
    status: "todo",
    priority: "medium",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (editingTask) {
      setFormData({
        title: editingTask.title || "",
        description: editingTask.description || "",
        due_date: editingTask.due_date || "",
        status: editingTask.status || "todo",
        priority: editingTask.priority || "medium",
      });

      setShowForm(true);
    }
  }, [editingTask]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      due_date: "",
      status: "todo",
      priority: "medium",
    });

    setEditingTask(null);
    setShowForm(false);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (editingTask) {
        await onEdit(editingTask, formData);
      } else {
        await onTaskCreated(formData);
      }

      resetForm();
    } catch (err) {
      setError("Unable to save task. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "completed",
  ).length;

  const progress =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0">Event Tasks</h4>

        <button
          className="btn btn-primary"
          onClick={() => {
            setEditingTask(null);
            setShowForm(true);
          }}
        >
          + Add Task
        </button>
      </div>

      <div className="card border-0 shadow-sm p-4 mb-4">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h6 className="fw-bold mb-0">Event Progress</h6>
          <span className="fw-bold">{progress}%</span>
        </div>

        <div className="progress" style={{ height: "10px" }}>
          <div
            className="progress-bar"
            role="progressbar"
            style={{ width: `${progress}%` }}
            aria-valuenow={progress}
            aria-valuemin="0"
            aria-valuemax="100"
          />
        </div>

        <small className="text-muted mt-2">
          {completedTasks} of {totalTasks} tasks completed
        </small>
      </div>

      {showForm && (
        <div className="card border-0 shadow-sm p-4 mb-4">
          <h5 className="fw-bold mb-3">
            {editingTask ? "Edit Task" : "Create New Task"}
          </h5>

          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Task Title</label>
              <input
                type="text"
                name="title"
                className="form-control"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                className="form-control"
                rows="3"
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Due Date</label>
              <input
                type="date"
                name="due_date"
                className="form-control"
                value={formData.due_date}
                onChange={handleChange}
              />
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Priority</label>
                <select
                  name="priority"
                  className="form-select"
                  value={formData.priority}
                  onChange={handleChange}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Status</label>
                <select
                  name="status"
                  className="form-select"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="d-flex gap-2 mt-3">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : editingTask
                    ? "Update Task"
                    : "Create Task"}
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="alert alert-info">
          No tasks have been added to this event yet.
        </div>
      ) : (
        <div className="row g-4">
          {[
            { key: "todo", label: "To Do" },
            { key: "in_progress", label: "In Progress" },
            { key: "completed", label: "Completed" },
          ].map((group) => {
            const groupedTasks = tasks.filter(
              (task) => task.status === group.key,
            );

            return (
              <div className="col-md-4" key={group.key}>
                <div className="card border-0 shadow-sm p-3 h-100">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold mb-0">{group.label}</h5>
                    <span className="badge bg-secondary">
                      {groupedTasks.length}
                    </span>
                  </div>

                  {groupedTasks.length === 0 ? (
                    <p className="text-muted small">No tasks here yet.</p>
                  ) : (
                    groupedTasks.map((task) => (
                      <div className="card border mb-3 p-3" key={task.id}>
                        <h6 className="fw-bold">{task.title}</h6>

                        <p className="text-secondary small">
                          {task.description}
                        </p>

                        <p className="small mb-1">
                          <strong>Due:</strong>{" "}
                          {task.due_date || "Not specified"}
                        </p>

                        <p className="small mb-3">
                          <strong>Priority:</strong> {task.priority}
                        </p>

                        <div className="d-flex gap-2 flex-wrap">
                          <button
                            className="btn btn-sm btn-outline-success"
                            onClick={() => onStatusChange(task)}
                          >
                            Update Status
                          </button>

                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => setEditingTask(task)}
                          >
                            Edit
                          </button>

                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => onDelete(task.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Tasks;
