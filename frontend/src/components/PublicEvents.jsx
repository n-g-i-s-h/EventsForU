import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

function PublicEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { id } = useParams();

  // Registration form states
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);

  const [registrationData, setRegistrationData] = useState({
    full_name: "",
    email: "",
    phone: "",
  });

  const [registrationMessage, setRegistrationMessage] = useState("");
  const [registrationError, setRegistrationError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Ticket selection states
  const [ticketTypes, setTicketTypes] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState("");
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [ticketLoading, setTicketLoading] = useState(false);
  const [ticketError, setTicketError] = useState("");

  const [pendingPurchase, setPendingPurchase] = useState(null);
  const [initiatingPayment, setInitiatingPayment] = useState(false);

  // Fetch public events or individual event details
  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      setError("");

      try {
        if (id) {
          const response = await axios.get(
            `http://127.0.0.1:8000/api/events/public/${id}/`,
          );

          setEvents([response.data]);
        } else {
          const response = await axios.get(
            "http://127.0.0.1:8000/api/events/public/",
          );

          setEvents(
            Array.isArray(response.data)
              ? response.data
              : response.data.results || [],
          );
        }
      } catch (err) {
        console.error("Error fetching events:", err);
        setError("Unable to load events.");
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [id]);

  // Fetch available ticket types for the selected event
  useEffect(() => {
    if (!id) {
      setTicketTypes([]);
      setSelectedTicket("");
      return;
    }

    const fetchTicketTypes = async () => {
      setTicketLoading(true);
      setTicketError("");

      try {
        const response = await axios.get(
          `http://127.0.0.1:8000/api/tickets/public/${id}/`,
        );

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.results || [];

        setTicketTypes(data);

        if (data.length > 0) {
          setSelectedTicket(String(data[0].id));
        } else {
          setSelectedTicket("");
        }
      } catch (err) {
        console.error("Error fetching ticket types:", err);
        setTicketError("Unable to load available tickets.");
        setTicketTypes([]);
      } finally {
        setTicketLoading(false);
      }
    };

    fetchTicketTypes();
  }, [id]);

  // Handle guest registration

  const handleRegistration = async (e) => {
    e.preventDefault();

    if (!selectedTicket) {
      setRegistrationError("Please select a ticket.");
      return;
    }

    setSubmitting(true);
    setRegistrationMessage("");
    setRegistrationError("");

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/tickets/purchase/",
        {
          full_name: registrationData.full_name,
          email: registrationData.email,
          phone: registrationData.phone,
          ticket_type: Number(selectedTicket),
          quantity: Number(ticketQuantity),
        },
      );

      setRegistrationMessage(
        `Registration successful! Your purchase total is KES ${Number(
          response.data.total_amount,
        ).toLocaleString()}. Payment is pending.`,
      );

      setPendingPurchase({
        ...response.data,
        phone_number: registrationData.phone,
      });

      setRegistrationData({
        full_name: "",
        email: "",
        phone: "",
      });

      setTicketQuantity(1);
      setShowRegistrationForm(false);
    } catch (err) {
      console.error("Ticket purchase error:", err);

      setRegistrationError(
        err.response?.data
          ? JSON.stringify(err.response.data)
          : "Ticket purchase failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  //Mpesa Payment
  const handleMpesaPayment = async () => {
    if (!pendingPurchase) {
      setRegistrationError("No pending purchase found.");
      return;
    }

    const purchaseId =
      pendingPurchase.id ??
      pendingPurchase.purchase_id ??
      pendingPurchase.ticket_purchase_id;

    if (!purchaseId) {
      setRegistrationError("Could not identify your ticket purchase.");
      return;
    }

    setInitiatingPayment(true);
    setRegistrationError("");
    setRegistrationMessage("");

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/payments/mpesa/stk-push/",
        {
          purchase_id: purchaseId,
          phone_number: pendingPurchase.phone_number,
        },
      );

      setRegistrationMessage(
        response.data.customer_message ||
          "M-Pesa payment request sent. Check your phone.",
      );
    } catch (err) {
      console.error("M-Pesa payment error:", err);

      setRegistrationError(
        err.response?.data
          ? JSON.stringify(err.response.data)
          : "Could not initiate M-Pesa payment. Please try again.",
      );
    } finally {
      setInitiatingPayment(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="container py-5">
        {id ? "Loading event details..." : "Loading events..."}
      </div>
    );
  }

  // Display individual event details
  if (id && events.length > 0) {
    const event = events[0];

    return (
      <div className="container py-5">
        <button
          className="btn btn-outline-secondary mb-4"
          onClick={() => navigate("/events")}
        >
          Back to Events
        </button>

        <div className="card border-0 shadow-sm p-4">
          <h2 className="fw-bold mb-3">{event.title}</h2>

          <p className="text-muted">
            {event.description || "No description available."}
          </p>

          <hr />

          <p>
            <strong>Date:</strong> {event.date}
          </p>

          <p>
            <strong>Start Time:</strong> {event.start_time}
          </p>

          <p>
            <strong>End Time:</strong> {event.end_time}
          </p>

          <p>
            <strong>Location:</strong> {event.location}
          </p>

          <p>
            <strong>Registration:</strong>{" "}
            {event.registration_open ? "Open" : "Closed"}
          </p>

          {event.capacity !== null && (
            <p>
              <strong>Capacity:</strong> {event.capacity} guests
            </p>
          )}

          {event.registration_deadline && (
            <p>
              <strong>Registration Deadline:</strong>{" "}
              {new Date(event.registration_deadline).toLocaleString()}
            </p>
          )}

          <button
            className="btn btn-primary mt-3"
            disabled={!event.registration_open}
            onClick={() => {
              setShowRegistrationForm(!showRegistrationForm);
              setRegistrationError("");
              setRegistrationMessage("");
            }}
          >
            {event.registration_open
              ? "Register for Event"
              : "Registration Closed"}
          </button>

          {registrationMessage && (
            <div className="alert alert-success mt-3">
              {registrationMessage}
            </div>
          )}

          {pendingPurchase && (
            <button
              type="button"
              className="btn btn-success mt-3"
              onClick={handleMpesaPayment}
              disabled={initiatingPayment}
            >
              {initiatingPayment ? "Sending Request..." : "Pay Now with M-Pesa"}
            </button>
          )}

          {showRegistrationForm && (
            <form onSubmit={handleRegistration} className="mt-4">
              <h4 className="fw-bold mb-3">Guest Registration</h4>
              {/* Ticket Selection */}
              <div className="mb-3">
                <label className="form-label fw-semibold">Select Ticket</label>

                {ticketLoading ? (
                  <p className="text-muted">Loading available tickets...</p>
                ) : ticketError ? (
                  <div className="alert alert-danger">{ticketError}</div>
                ) : ticketTypes.length === 0 ? (
                  <div className="alert alert-warning">
                    No tickets are currently available for this event.
                  </div>
                ) : (
                  <select
                    className="form-select"
                    value={selectedTicket}
                    onChange={(e) => setSelectedTicket(e.target.value)}
                    required
                  >
                    {ticketTypes.map((ticket) => (
                      <option
                        key={ticket.id}
                        value={ticket.id}
                        disabled={ticket.remaining_tickets <= 0}
                      >
                        {ticket.name} - KES {ticket.price} (
                        {ticket.remaining_tickets} remaining)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Ticket Quantity */}
              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Number of Tickets
                </label>

                <input
                  type="number"
                  className="form-control"
                  min="1"
                  max={
                    ticketTypes.find(
                      (ticket) => String(ticket.id) === selectedTicket,
                    )?.remaining_tickets || 1
                  }
                  value={ticketQuantity}
                  onChange={(e) => setTicketQuantity(Number(e.target.value))}
                  required
                />
              </div>

              {/* Total Amount */}
              {selectedTicket && (
                <div className="alert alert-success">
                  <strong>Total Amount: </strong>
                  KES{" "}
                  {(
                    Number(
                      ticketTypes.find(
                        (ticket) => String(ticket.id) === selectedTicket,
                      )?.price || 0,
                    ) * ticketQuantity
                  ).toLocaleString()}
                </div>
              )}

              <div className="mb-3">
                <label className="form-label">Full Name</label>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter your full name"
                  value={registrationData.full_name}
                  onChange={(e) =>
                    setRegistrationData({
                      ...registrationData,
                      full_name: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Email Address</label>

                <input
                  type="email"
                  className="form-control"
                  placeholder="Enter your email address"
                  value={registrationData.email}
                  onChange={(e) =>
                    setRegistrationData({
                      ...registrationData,
                      email: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Phone Number</label>

                <input
                  type="tel"
                  className="form-control"
                  placeholder="Enter your phone number"
                  value={registrationData.phone}
                  onChange={(e) =>
                    setRegistrationData({
                      ...registrationData,
                      phone: e.target.value,
                    })
                  }
                  required
                />
              </div>

              {registrationError && (
                <div className="alert alert-danger">{registrationError}</div>
              )}

              <button
                type="submit"
                className="btn btn-success"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Complete Registration"}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Event not found
  if (id && events.length === 0) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error || "Event not found."}</div>

        <button
          className="btn btn-outline-primary"
          onClick={() => navigate("/events")}
        >
          Back to Events
        </button>
      </div>
    );
  }

  // Display public events
  // Display public events
  return (
    <section className="bg-body-tertiary min-vh-100">
      <div className="container py-5">
        {/* Navigation */}
        <div className="d-flex justify-content-start mb-4">
          <button
            className="btn btn-outline-success"
            onClick={() => navigate("/")}
          >
            <i className="bi bi-house-door me-2"></i>
            Home
          </button>
        </div>
        {/* Page Heading */}
        <div className="text-center mb-5">
          <span className="badge rounded-pill bg-success-subtle text-success px-3 py-2 mb-3">
            EVENTS FOR EVERY OCCASION
          </span>

          <h1 className="display-5 fw-bold mb-3">Discover Events</h1>

          <p
            className="lead text-secondary mx-auto"
            style={{ maxWidth: "650px" }}
          >
            Explore upcoming events, connect with people and find experiences
            worth being part of.
          </p>
        </div>

        {/* Error Message */}
        {error && <div className="alert alert-danger">{error}</div>}

        {/* Empty State */}
        {!error && events.length === 0 && (
          <div className="text-center bg-white rounded-4 shadow-sm p-5">
            <h4 className="fw-bold mb-3">No events available yet</h4>

            <p className="text-secondary mb-0">
              Check back later to discover exciting upcoming events.
            </p>
          </div>
        )}

        {/* Events Grid */}
        <div className="row g-4">
          {events.map((event) => (
            <div className="col-sm-6 col-lg-4" key={event.id}>
              <div className="card h-100 border-0 border-top border-4 border-success rounded-4 shadow-sm">
                <div className="card-body p-4 d-flex flex-column">
                  {/* Registration Status */}
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span
                      className={`badge rounded-pill px-3 py-2 ${
                        event.registration_open
                          ? "bg-success-subtle text-success"
                          : "bg-secondary-subtle text-secondary"
                      }`}
                    >
                      {event.registration_open
                        ? "Registration Open"
                        : "Registration Closed"}
                    </span>
                  </div>

                  {/* Event Information */}
                  <h4 className="fw-bold mb-3">{event.title}</h4>

                  <p className="text-secondary mb-4">
                    {event.description || "No description available."}
                  </p>

                  <div className="mt-auto">
                    <hr className="text-secondary opacity-25" />

                    <div className="mb-2">
                      <span className="fw-semibold">Date:</span>{" "}
                      <span className="text-secondary">{event.date}</span>
                    </div>

                    <div className="mb-3">
                      <span className="fw-semibold">Location:</span>{" "}
                      <span className="text-secondary">
                        {event.location || "Location to be announced"}
                      </span>
                    </div>

                    <button
                      className="btn btn-outline-success w-100"
                      onClick={() => navigate(`/events/${event.id}`)}
                    >
                      View Event Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PublicEvents;
