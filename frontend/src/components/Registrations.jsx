
import { useEffect, useState } from "react";
import axios from "axios";

function Registrations({ events = [] }) {
  const [selectedEvent, setSelectedEvent] = useState("");
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedEvent) {
      setRegistrations([]);
      return;
    }

    const fetchRegistrations = async () => {
      setLoading(true);
      setError("");

      try {
        const token = localStorage.getItem("access_token");

        const response = await axios.get(
          `http://127.0.0.1:8000/api/registrations/events/${selectedEvent}/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = response.data;
        setRegistrations(
          Array.isArray(data) ? data : data.results || []
        );
      } catch (err) {
        console.error("Error fetching registrations:", err);
        setError("Unable to load guest registrations.");
      } finally {
        setLoading(false);
      }
    };

    fetchRegistrations();
  }, [selectedEvent]);

  return (
    <div className="container-fluid">

      <div className="mb-4">
        <h3 className="fw-bold">Guest Management</h3>
        <p className="text-muted">
          View and monitor guests registered for your events.
        </p>
      </div>

      {/* Event Selection */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <label className="form-label fw-semibold">
            Select Event
          </label>

          <select
            className="form-select"
            value={selectedEvent}
            onChange={(e) => setSelectedEvent(e.target.value)}
          >
            <option value="">Choose an event</option>

            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!selectedEvent && (
        <div className="alert alert-info">
          Select an event to view its registered guests.
        </div>
      )}

      {loading && (
        <p className="text-muted">Loading registrations...</p>
      )}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {/* Guest List */}
      {selectedEvent && !loading && !error && (
        <div className="card border-0 shadow-sm">
          <div className="card-body">

            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold mb-0">
                Registered Guests
              </h5>

              <span className="badge bg-success">
                {registrations.length} Guests
              </span>
            </div>

            {registrations.length === 0 ? (
              <p className="text-muted">
                No guests have registered for this event yet.
              </p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle">

                  <thead className="table-light">
                    <tr>
                      <th>Guest Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Registration Date</th>
                      <th>Registration Status</th>
                      <th>Payment Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {registrations.map((registration) => (
                      <tr key={registration.id}>
                        <td className="fw-semibold">
                          {registration.full_name}
                        </td>

                        <td>{registration.email}</td>

                        <td>{registration.phone}</td>

                        <td>
                          {new Date(
                            registration.registered_at
                          ).toLocaleDateString()}
                        </td>

                        <td>
                          <span className={`badge ${
                            registration.registration_status === "registered"
                              ? "bg-success-subtle text-success"
                              : "bg-secondary-subtle text-secondary"
                          }`}>
                            {registration.registration_status}
                          </span>
                        </td>

                        <td>
                          <span className={`badge ${
                            registration.payment_status === "paid"
                              ? "bg-success"
                              : registration.payment_status === "failed"
                              ? "bg-danger"
                              : "bg-warning text-dark"
                          }`}>
                            {registration.payment_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

export default Registrations;
