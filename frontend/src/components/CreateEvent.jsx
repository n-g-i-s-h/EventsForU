import { useEffect, useState } from "react";
import axios from "axios";

function CreateEvent({
  onEventCreated,
  onEventUpdated,
  onCancel,
  editingEvent,
}) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    start_time: "",
    end_time: "",
    location: "",
    is_public: false,
    registration_open: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load existing event details when editing
  useEffect(() => {
    if (editingEvent) {
      setFormData({
        title: editingEvent.title || "",
        description: editingEvent.description || "",
        date: editingEvent.date || "",
        start_time: editingEvent.start_time || "",
        end_time: editingEvent.end_time || "",
        location: editingEvent.location || "",
        is_public: editingEvent.is_public ?? false,
        registration_open: editingEvent.registration_open ?? true,
      });
    } else {
      setFormData({
        title: "",
        description: "",
        date: "",
        start_time: "",
        end_time: "",
        location: "",
        is_public: false,
        registration_open: true,
      });
    }

    setError("");
  }, [editingEvent]);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Submit event
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    const token = localStorage.getItem("access_token");

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      let response;

      if (editingEvent) {
        // Update existing event
        response = await axios.patch(
          `http://127.0.0.1:8000/api/events/${editingEvent.id}/`,
          formData,
          config,
        );

        onEventUpdated(response.data);
      } else {
        // Create new event
        response = await axios.post(
          "http://127.0.0.1:8000/api/events/",
          formData,
          config,
        );

        onEventCreated(response.data);
      }
    } catch (err) {
      console.error(err);

      if (err.response?.data) {
        const messages = Object.entries(err.response.data)
          .map(([field, errors]) => `${field}: ${errors}`)
          .join(" | ");

        setError(messages);
      } else {
        setError("Unable to save event. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm p-4">
      <h3 className="fw-bold mb-4">
        {editingEvent ? "Edit Event" : "Create a New Event"}
      </h3>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Event Title</label>
          <input
            type="text"
            name="title"
            className="form-control"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter event title"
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
            placeholder="Describe your event"
          />
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Event Date</label>
            <input
              type="date"
              name="date"
              className="form-control"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">Location</label>
            <input
              type="text"
              name="location"
              className="form-control"
              value={formData.location}
              onChange={handleChange}
              placeholder="Enter event location"
              required
            />
          </div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Start Time</label>
            <input
              type="time"
              name="start_time"
              className="form-control"
              value={formData.start_time}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">End Time</label>
            <input
              type="time"
              name="end_time"
              className="form-control"
              value={formData.end_time}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {/* Event Visibility */}
        <div className="mb-3">
          <label className="form-label fw-semibold">Event Visibility</label>

          <select
            name="is_public"
            className="form-select"
            value={String(formData.is_public)}
            onChange={(e) =>
              setFormData({
                ...formData,
                is_public: e.target.value === "true",
              })
            }
          >
            <option value="false">Private - Only accessible internally</option>
            <option value="true">Public - Discoverable by everyone</option>
          </select>

          <small className="text-muted">
            Public events can appear in the EventsForU public events listing.
          </small>
        </div>

        {/* Registration Status */}
        <div className="mb-4">
          <label className="form-label fw-semibold">Guest Registration</label>

          <select
            name="registration_open"
            className="form-select"
            value={String(formData.registration_open)}
            onChange={(e) =>
              setFormData({
                ...formData,
                registration_open: e.target.value === "true",
              })
            }
          >
            <option value="true">Open - Guests can register</option>
            <option value="false">Closed - Registration is disabled</option>
          </select>

          <small className="text-muted">
            You can change this setting later when registration closes.
          </small>
        </div>

        <div className="d-flex gap-2 mt-3">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading
              ? "Saving..."
              : editingEvent
                ? "Save Changes"
                : "Create Event"}
          </button>

          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateEvent;
