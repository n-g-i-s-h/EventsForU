
import { useEffect, useState } from "react";
import axios from "axios";

function TicketManagement({ events = [] }) {
  const [tickets, setTickets] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    quantity_available: "",
    is_active: true,
  });

  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem("access_token");

      const response = await axios.get(
        "http://127.0.0.1:8000/api/tickets/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response.data;
      const allTickets = Array.isArray(data)
        ? data
        : data.results || [];

      setTickets(
        allTickets.filter(
          (ticket) => String(ticket.event) === String(selectedEvent)
        )
      );
    } catch (err) {
      console.error("Error fetching tickets:", err);
      setError("Unable to load tickets.");
    }
  };

  useEffect(() => {
    if (selectedEvent) {
      fetchTickets();
    } else {
      setTickets([]);
    }
  }, [selectedEvent]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const token = localStorage.getItem("access_token");

      await axios.post(
        "http://127.0.0.1:8000/api/tickets/",
        {
          ...formData,
          event: selectedEvent,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage("Ticket type created successfully!");

      setFormData({
        name: "",
        description: "",
        price: "",
        quantity_available: "",
        is_active: true,
      });

      fetchTickets();
    } catch (err) {
      console.error("Error creating ticket:", err);
      setError(
        err.response?.data
          ? JSON.stringify(err.response.data)
          : "Unable to create ticket type."
      );
    }
  };

  return (
    <div className="container-fluid">
      <h3 className="fw-bold mb-2">Ticket Management</h3>
      <p className="text-muted mb-4">
        Create and manage ticket categories for your events.
      </p>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <label className="form-label fw-semibold">
            Select Event
          </label>

          <select
            className="form-select"
            value={selectedEvent}
            onChange={(e) => {
              setSelectedEvent(e.target.value);
              setMessage("");
              setError("");
            }}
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

      {selectedEvent && (
        <>
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <h5 className="fw-bold mb-3">Create Ticket Type</h5>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Ticket Name</label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    placeholder="e.g. Regular, VIP, Early Bird"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    name="description"
                    className="form-control"
                    value={formData.description}
                    onChange={handleChange}
                  />
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      Price (KES)
                    </label>
                    <input
                      type="number"
                      name="price"
                      className="form-control"
                      min="0"
                      step="0.01"
                      value={formData.price}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      Available Quantity
                    </label>
                    <input
                      type="number"
                      name="quantity_available"
                      className="form-control"
                      min="1"
                      value={formData.quantity_available}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-check mb-3">
                  <input
                    type="checkbox"
                    name="is_active"
                    className="form-check-input"
                    id="ticketActive"
                    checked={formData.is_active}
                    onChange={handleChange}
                  />
                  <label
                    className="form-check-label"
                    htmlFor="ticketActive"
                  >
                    Active ticket
                  </label>
                </div>

                <button type="submit" className="btn btn-success">
                  Create Ticket Type
                </button>
              </form>

              {message && (
                <div className="alert alert-success mt-3">
                  {message}
                </div>
              )}

              {error && (
                <div className="alert alert-danger mt-3">
                  {error}
                </div>
              )}
            </div>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="fw-bold mb-3">Available Ticket Types</h5>

              {tickets.length === 0 ? (
                <p className="text-muted">
                  No ticket types created for this event yet.
                </p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Available</th>
                        <th>Sold</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {tickets.map((ticket) => (
                        <tr key={ticket.id}>
                          <td className="fw-semibold">{ticket.name}</td>
                          <td>KES {ticket.price}</td>
                          <td>{ticket.remaining_tickets}</td>
                          <td>{ticket.quantity_sold}</td>
                          <td>
                            <span
                              className={`badge ${
                                ticket.is_active
                                  ? "bg-success"
                                  : "bg-secondary"
                              }`}
                            >
                              {ticket.is_active ? "Active" : "Inactive"}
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
        </>
      )}
    </div>
  );
}

export default TicketManagement;
