import { useEffect, useState } from "react";
import axios from "axios";

function Team({ events = [] }) {
  const [selectedEventId, setSelectedEventId] = useState("");
  const [members, setMembers] = useState([]);

  const [userId, setUserId] = useState("");
  const [role, setRole] = useState("member");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("access_token");

  // Select the first event when events become available.
  useEffect(() => {
    if (events.length > 0 && !selectedEventId) {
      setSelectedEventId(String(events[0].id));
    }
  }, [events, selectedEventId]);

  // Fetch team members whenever the selected event changes.
  useEffect(() => {
    if (!selectedEventId) {
      setMembers([]);
      return;
    }

    const fetchMembers = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await axios.get(
          `http://127.0.0.1:8000/api/events/${selectedEventId}/team/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setMembers(response.data);
      } catch (err) {
        setError("Unable to load team members.");
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, [selectedEventId, token]);

  // Add a team member.
  const handleAddMember = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.post(
        `http://127.0.0.1:8000/api/events/${selectedEventId}/team/`,
        {
          user: Number(userId),
          role: role,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setMembers((previous) => [...previous, response.data]);

      setUserId("");
      setRole("member");

      setSuccess("Team member added successfully!");
    } catch (err) {
      const message = err.response?.data;

      if (typeof message === "string") {
        setError(message);
      } else if (message?.user) {
        setError(
          Array.isArray(message.user)
            ? message.user[0]
            : "Please enter a valid registered user ID.",
        );
      } else {
        setError("Unable to add team member. Check the user ID.");
      }
    } finally {
      setSaving(false);
    }
  };

  // Remove a team member.
  const handleRemoveMember = async (memberId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this team member?",
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await axios.delete(`http://127.0.0.1:8000/api/events/team/${memberId}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMembers((previous) =>
        previous.filter((member) => member.id !== memberId),
      );

      setSuccess("Team member removed successfully!");
    } catch (err) {
      setError("Unable to remove team member.");
    }
  };

  if (events.length === 0) {
    return (
      <div className="alert alert-info">
        Create an event before managing its team.
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">Event Team</h4>
          <p className="text-secondary mb-0">
            Manage the people working on your events.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {success && <div className="alert alert-success">{success}</div>}

      {/* Event selector */}
      <div className="card border-0 shadow-sm p-4 mb-4">
        <label className="form-label fw-semibold">Select Event</label>

        <select
          className="form-select"
          value={selectedEventId}
          onChange={(e) => {
            setSelectedEventId(e.target.value);
            setSuccess("");
            setError("");
          }}
        >
          {events.map((event) => (
            <option key={event.id} value={event.id}>
              {event.title}
            </option>
          ))}
        </select>
      </div>

      {/* Add team member */}
      <div className="card border-0 shadow-sm p-4 mb-4">
        <h5 className="fw-bold mb-3">Add Team Member</h5>

        <form onSubmit={handleAddMember}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Registered User ID</label>

              <input
                type="number"
                className="form-control"
                placeholder="Enter user ID"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                min="1"
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Assign Role</label>

              <select
                className="form-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="member">Team Member</option>
                <option value="co-organizer">Co-organiser</option>
              </select>
            </div>

            <div className="col-12">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving || !selectedEventId}
              >
                {saving ? "Adding..." : "+ Add Member"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Team members list */}
      <div className="card border-0 shadow-sm p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-0">Event Team</h5>

          <span className="badge bg-secondary">{members.length} Members</span>
        </div>

        {loading ? (
          <p className="text-secondary">Loading team members...</p>
        ) : members.length === 0 ? (
          <div className="alert alert-info mb-0">
            No team members have been added to this event yet.
          </div>
        ) : (
          <div className="table-responsive">
            <div
              className="d-flex align-items-center justify-content-between p-3 mb-3 rounded"
              style={{ backgroundColor: "#F3EBDD" }}
            >
              <div>
                <h6 className="fw-bold mb-1">Event Owner</h6>
                <p className="text-secondary small mb-0">
                  You are the organiser of this event.
                </p>
              </div>

              <span className="badge bg-primary">Organiser</span>
            </div>
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {members.map((member) => (
                  <tr key={member.id}>
                    <td className="fw-semibold">{member.username}</td>

                    <td>{member.email}</td>

                    <td>
                      <span className="badge bg-secondary">
                        {member.role === "co-organizer"
                          ? "Co-organiser"
                          : "Team Member"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleRemoveMember(member.id)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Team;
