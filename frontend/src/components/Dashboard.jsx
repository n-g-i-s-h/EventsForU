import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import Events from "./Events";
import CreateEvent from "./CreateEvent";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [collapsed, setCollapsed] = useState(false);
  const [activeMenu, setActiveMenu] = useState("Dashboard");

  const [editingEvent, setEditingEvent] = useState(null);

  // Fetch user profile and events
  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem("access_token");

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [profileResponse, eventsResponse] = await Promise.all([
          axios.get("http://127.0.0.1:8000/api/accounts/profile/", { headers }),

          axios.get("http://127.0.0.1:8000/api/events/", { headers }),
        ]);

        setUser(profileResponse.data);
        setEvents(eventsResponse.data);
      } catch (err) {
        console.error(err);

        if (err.response?.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          navigate("/login");
        } else {
          setError("Unable to load your dashboard. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    navigate("/login");
  };

  // Handle newly created events
  const handleEventCreated = (newEvent) => {
    setEvents((previousEvents) => [newEvent, ...previousEvents]);

    setActiveMenu("My Events");
  };

  // Handle editing an event
  const handleEditEvent = (event) => {
    setEditingEvent(event);
    setActiveMenu("Create Event");
  };

  // Handle deleting an event
  const handleDeleteEvent = async (eventId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this event?",
    );

    if (!confirmDelete) {
      return;
    }

    const token = localStorage.getItem("access_token");

    try {
      await axios.delete(`http://127.0.0.1:8000/api/events/${eventId}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Remove the deleted event from the dashboard
      setEvents((previousEvents) =>
        previousEvents.filter((event) => event.id !== eventId),
      );

      alert("Event deleted successfully.");
    } catch (err) {
      console.error(err);
      alert("Unable to delete event. Please try again.");
    }
  };

  // Calculate upcoming events
  const today = new Date().toISOString().split("T")[0];

  const upcomingEvents = events.filter((event) => {
    return event.status === "upcoming" && event.date >= today;
  });

  // Get the three most recent events
  const recentEvents = events.slice(0, 3);

  // Sidebar navigation styles
  const getNavStyle = (menu) => ({
    color: activeMenu === menu ? "#FFFFFF" : "#514638",
    backgroundColor: activeMenu === menu ? "#A67C52" : "transparent",
    textDecoration: "none",
    borderRadius: "8px",
    padding: "10px 12px",
    transition: "all 0.2s ease",
    display: "flex",
    alignItems: "center",
  });

  if (loading) {
    return <div className="text-center py-5">Loading your dashboard...</div>;
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="d-flex min-vh-100 bg-light">
      {/* LEFT SIDEBAR */}
      <aside
        className="p-3 d-flex flex-column"
        style={{
          backgroundColor: "#F3EBDD",
          color: "#514638",
          width: collapsed ? "80px" : "260px",
          minHeight: "100vh",
          transition: "width 0.3s ease",
          flexShrink: 0,
        }}
      >
        {/* LOGO AND COLLAPSE BUTTON */}
        <div className="d-flex justify-content-between align-items-center mb-5">
          {!collapsed && (
            <h4 className="fw-bold mb-0">
              Events<span style={{ color: "#A67C52" }}>ForU</span>
            </h4>
          )}

          <button
            className="btn btn-sm"
            style={{
              color: "#514638",
              border: "1px solid #C8B99F",
            }}
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? "→" : "←"}
          </button>
        </div>

        {/* SIDEBAR NAVIGATION */}
        <nav className="nav flex-column gap-2">
          {/* DASHBOARD */}
          <a
            href="#"
            className={`nav-link sidebar-nav-link ${activeMenu === "Dashboard" ? "active" : ""}`}
            style={getNavStyle("Dashboard")}
            onClick={(e) => {
              e.preventDefault();
              setActiveMenu("Dashboard");
            }}
          >
            <i className="lni lni-grid-alt me-2"></i>
            {!collapsed && "Dashboard"}
          </a>

          {/* CREATE EVENT */}
          <a
            href="#"
            className={`nav-link sidebar-nav-link ${activeMenu === "Create Event" ? "active" : ""}`}
            style={getNavStyle("Create Event")}
            onClick={(e) => {
              e.preventDefault();
              setActiveMenu("Create Event");
            }}
          >
            <i className="lni lni-plus me-2"></i>
            {!collapsed && "Create Event"}
          </a>

          {/* MY EVENTS */}
          <a
            href="#"
            className={`nav-link sidebar-nav-link ${activeMenu === "My Events" ? "active" : ""}`}
            style={getNavStyle("My Events")}
            onClick={(e) => {
              e.preventDefault();
              setActiveMenu("My Events");
            }}
          >
            <i className="lni lni-calendar me-2"></i>
            {!collapsed && "My Events"}
          </a>

          {/* TASKS */}
          <a
            href="#"
            className={`nav-link sidebar-nav-link ${activeMenu === "Tasks" ? "active" : ""}`}
            style={getNavStyle("Tasks")}
            onClick={(e) => {
              e.preventDefault();
              setActiveMenu("Tasks");
            }}
          >
            <i className="lni lni-list me-2"></i>
            {!collapsed && "Tasks"}
          </a>

          {/* TEAM */}
          <a
            href="#"
            className={`nav-link sidebar-nav-link ${activeMenu === "Team" ? "active" : ""}`}
            style={getNavStyle("Team")}
            onClick={(e) => {
              e.preventDefault();
              setActiveMenu("Team");
            }}
          >
            <i className="lni lni-users me-2"></i>
            {!collapsed && "Team"}
          </a>

          {/* SETTINGS */}
          <a
            href="#"
            className={`nav-link sidebar-nav-link ${activeMenu === "Settings" ? "active" : ""}`}
            style={getNavStyle("Settings")}
            onClick={(e) => {
              e.preventDefault();
              setActiveMenu("Settings");
            }}
          >
            <i className="lni lni-cog me-2"></i>
            {!collapsed && "Settings"}
          </a>
        </nav>

        {/* MY ACCOUNT SECTION */}
        <div
          className="mt-auto pt-3"
          style={{ borderTop: "1px solid #D8CBB5" }}
        >
          {!collapsed && (
            <>
              <h6 className="fw-bold mb-3">My Account</h6>

              <div className="mb-2">
                <strong>{user?.username}</strong>
              </div>

              <p
                className="small mb-3"
                style={{
                  color: "#8A7965",
                  wordBreak: "break-word",
                }}
              >
                {user?.email}
              </p>
            </>
          )}

          <button
            className="btn btn-sm w-100"
            style={{
              color: "#8B4545",
              border: "1px solid #C98D8D",
            }}
            onClick={handleLogout}
          >
            {collapsed ? "↪" : "Logout"}
          </button>
        </div>
      </aside>

      {/* MAIN DASHBOARD CONTENT */}
      <main className="flex-grow-1 p-4">
        {/* DASHBOARD OVERVIEW */}
        {activeMenu === "Dashboard" && (
          <>
            <h2 className="fw-bold mb-2">
              Welcome, {user?.first_name || user?.username || "User"}!
            </h2>

            <p className="text-secondary mb-4">
              Welcome to your EventsForU workspace. Let's get your events
              organised.
            </p>

            {/* SUMMARY CARDS */}
            <div className="row g-4 mb-5">
              <div className="col-md-4">
                <div className="card border-0 shadow-sm p-4 h-100">
                  <h6 className="text-secondary">My Events</h6>
                  <h2 className="fw-bold">{events.length}</h2>
                  <p className="mb-0 text-secondary">Total events created</p>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card border-0 shadow-sm p-4 h-100">
                  <h6 className="text-secondary">My Tasks</h6>
                  <h2 className="fw-bold">0</h2>
                  <p className="mb-0 text-secondary">Tasks assigned</p>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card border-0 shadow-sm p-4 h-100">
                  <h6 className="text-secondary">Upcoming Events</h6>
                  <h2 className="fw-bold">{upcomingEvents.length}</h2>
                  <p className="mb-0 text-secondary">Events coming up</p>
                </div>
              </div>
            </div>

            {/* RECENT EVENTS */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="fw-bold mb-0">Recent Events</h4>

              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setActiveMenu("My Events")}
              >
                View All
              </button>
            </div>

            <Events
              events={recentEvents}
              compact
              onDelete={handleDeleteEvent}
              onEdit={handleEditEvent}
            />
          </>
        )}

        {/* MY EVENTS */}
        {activeMenu === "My Events" && (
          <>
            <h2 className="fw-bold mb-4">My Events</h2>
            <Events
              events={events}
              onDelete={handleDeleteEvent}
              onEdit={handleEditEvent}
            />
          </>
        )}

        {/* CREATE EVENT */}
        {activeMenu === "Create Event" && (
          <CreateEvent
            onEventCreated={handleEventCreated}
            editingEvent={editingEvent}
            onEventUpdated={(updatedEvent) => {
              setEvents((previousEvents) =>
                previousEvents.map((event) =>
                  event.id === updatedEvent.id ? updatedEvent : event,
                ),
              );

              setEditingEvent(null);
              setActiveMenu("My Events");
            }}
            onCancel={() => 
              {setActiveMenu("Dashboard"); setEditingEvent(null);}}
          />
        )}

        {/* TASKS */}
        {activeMenu === "Tasks" && (
          <div>
            <h2 className="fw-bold mb-3">My Tasks</h2>
            <p className="text-secondary">Your event tasks will appear here.</p>
          </div>
        )}

        {/* TEAM */}
        {activeMenu === "Team" && (
          <div>
            <h2 className="fw-bold mb-3">My Team</h2>
            <p className="text-secondary">
              Manage your event collaborators here.
            </p>
          </div>
        )}

        {/* SETTINGS */}
        {activeMenu === "Settings" && (
          <div>
            <h2 className="fw-bold mb-3">Settings</h2>
            <p className="text-secondary">
              Manage your account and application preferences here.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
