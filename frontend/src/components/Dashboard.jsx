
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import Events from "./Events";
import CreateEvent from "./CreateEvent";
import Tasks from "./Tasks";
import Team from "./Team";
import Finance from "./Finance";
import Vendors from "./Vendors";
import Registrations from "./Registrations";
import TicketManagement from "./TicketManagement";

function Dashboard() {
  const navigate = useNavigate();

  // Colour palette
  const colors = {
    green: "#254D32",
    beige: "#E8DDCA",
    brown: "#806548",
    cream: "#F8F6F0",
    charcoal: "#3D3933",
    white: "#FFFFFF",
    border: "#D9CDBA",
    muted: "#81796E",
  };

  // State
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [tasks, setTasks] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [collapsed, setCollapsed] = useState(false);
  const [activeMenu, setActiveMenu] = useState("Dashboard");

  const [editingEvent, setEditingEvent] = useState(null);
  const [selectedTaskEvent, setSelectedTaskEvent] = useState("");

  // Authentication headers
  const getAuthHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("access_token")}`,
  });

  // Fetch user profile, events and tasks
  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [profileResponse, eventsResponse] = await Promise.all([
          axios.get("http://127.0.0.1:8000/api/accounts/profile/", {
            headers,
          }),
          axios.get("http://127.0.0.1:8000/api/events/", {
            headers,
          }),
        ]);

        const fetchedEvents = eventsResponse.data;

        setUser(profileResponse.data);
        setEvents(fetchedEvents);

        // Automatically select the first event
        if (fetchedEvents.length > 0) {
          setSelectedTaskEvent(String(fetchedEvents[0].id));
        }

        // Fetch tasks for every event
        const taskResponses = await Promise.allSettled(
          fetchedEvents.map((event) =>
            axios.get(`http://127.0.0.1:8000/api/events/${event.id}/tasks/`, {
              headers,
            }),
          ),
        );

        // Organise tasks by event ID
        const tasksByEvent = {};

        fetchedEvents.forEach((event, index) => {
          const result = taskResponses[index];

          tasksByEvent[event.id] =
            result.status === "fulfilled" ? result.value.data : [];
        });

        setTasks(tasksByEvent);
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

    setTasks((previousTasks) => ({
      ...previousTasks,
      [newEvent.id]: [],
    }));

    setSelectedTaskEvent(String(newEvent.id));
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

    try {
      await axios.delete(`http://127.0.0.1:8000/api/events/${eventId}/`, {
        headers: getAuthHeaders(),
      });

      setEvents((previousEvents) =>
        previousEvents.filter((event) => event.id !== eventId),
      );

      // Remove tasks belonging to the deleted event
      setTasks((previousTasks) => {
        const updatedTasks = { ...previousTasks };
        delete updatedTasks[eventId];
        return updatedTasks;
      });

      // Select another event if the deleted event was selected
      if (String(eventId) === selectedTaskEvent) {
        const remainingEvents = events.filter((event) => event.id !== eventId);

        setSelectedTaskEvent(
          remainingEvents.length > 0 ? String(remainingEvents[0].id) : "",
        );
      }

      alert("Event deleted successfully.");
    } catch (err) {
      console.error(err);
      alert("Unable to delete event. Please try again.");
    }
  };

  // Handle updating an event
  const handleEventUpdated = (updatedEvent) => {
    setEvents((previousEvents) =>
      previousEvents.map((event) =>
        event.id === updatedEvent.id ? updatedEvent : event,
      ),
    );

    setEditingEvent(null);
    setActiveMenu("My Events");
  };

  // Create a task
  const handleTaskCreated = async (taskData) => {
    const eventId = Number(selectedTaskEvent);

    const response = await axios.post(
      `http://127.0.0.1:8000/api/events/${eventId}/tasks/`,
      taskData,
      { headers: getAuthHeaders() },
    );

    setTasks((previousTasks) => ({
      ...previousTasks,
      [eventId]: [response.data, ...(previousTasks[eventId] || [])],
    }));
  };

  // Edit a task
  const handleTaskEdit = async (task, taskData) => {
    const response = await axios.patch(
      `http://127.0.0.1:8000/api/events/tasks/${task.id}/`,
      taskData,
      { headers: getAuthHeaders() },
    );

    const eventId = Number(selectedTaskEvent);

    setTasks((previousTasks) => ({
      ...previousTasks,
      [eventId]: (previousTasks[eventId] || []).map((existingTask) =>
        existingTask.id === task.id ? response.data : existingTask,
      ),
    }));
  };

  // Delete a task
  const handleTaskDelete = async (taskId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await axios.delete(`http://127.0.0.1:8000/api/events/tasks/${taskId}/`, {
        headers: getAuthHeaders(),
      });

      const eventId = Number(selectedTaskEvent);

      setTasks((previousTasks) => ({
        ...previousTasks,
        [eventId]: (previousTasks[eventId] || []).filter(
          (task) => task.id !== taskId,
        ),
      }));

      alert("Task deleted successfully.");
    } catch (err) {
      console.error(err);
      alert("Unable to delete task. Please try again.");
    }
  };

  // Update task status
  const handleTaskStatusChange = async (task) => {
    const nextStatus =
      task.status === "todo"
        ? "in_progress"
        : task.status === "in_progress"
          ? "completed"
          : "todo";

    try {
      const response = await axios.patch(
        `http://127.0.0.1:8000/api/events/tasks/${task.id}/`,
        { status: nextStatus },
        { headers: getAuthHeaders() },
      );

      const eventId = Number(selectedTaskEvent);

      setTasks((previousTasks) => ({
        ...previousTasks,
        [eventId]: (previousTasks[eventId] || []).map((existingTask) =>
          existingTask.id === task.id ? response.data : existingTask,
        ),
      }));
    } catch (err) {
      console.error(err);
      alert("Unable to update task status. Please try again.");
    }
  };

  // Calculate upcoming events
  const today = new Date().toISOString().split("T")[0];

  const upcomingEvents = events.filter((event) => {
    return event.status === "upcoming" && event.date >= today;
  });

  // Get the three most recent events
  const recentEvents = events.slice(0, 3);

  // Calculate total tasks across all events
  const totalTasks = Object.values(tasks).reduce(
    (total, eventTasks) => total + eventTasks.length,
    0,
  );

  // Sidebar navigation styles
  const getNavStyle = (menu) => ({
    color: activeMenu === menu ? colors.white : colors.charcoal,
    backgroundColor:
      activeMenu === menu ? colors.green : "transparent",
    textDecoration: "none",
    borderRadius: "8px",
    padding: "10px 12px",
    transition: "all 0.2s ease",
    display: "flex",
    alignItems: "center",
  });

  // Reusable summary card styles
  const summaryCardStyle = {
    backgroundColor: colors.white,
    border: `1px solid ${colors.border}`,
    borderRadius: "12px",
    boxShadow: "0 3px 12px rgba(61, 57, 51, 0.05)",
  };

  // Loading state
  if (loading) {
    return (
      <div
        className="text-center py-5 min-vh-100"
        style={{ backgroundColor: colors.cream, color: colors.green }}
      >
        <div
          className="spinner-border mb-3"
          role="status"
          style={{ color: colors.green }}
        ></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div
        className="container-fluid py-5 min-vh-100"
        style={{ backgroundColor: colors.cream }}
      >
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div
      className="d-flex min-vh-100"
      style={{
        backgroundColor: colors.cream,
        color: colors.charcoal,
      }}
    >
      {/* LEFT SIDEBAR */}
      <aside
        className="p-3 d-flex flex-column"
        style={{
          backgroundColor: colors.beige,
          color: colors.charcoal,
          width: collapsed ? "80px" : "260px",
          minHeight: "100vh",
          transition: "width 0.3s ease",
          flexShrink: 0,
        }}
      >
        {/* LOGO AND COLLAPSE BUTTON */}
        <div className="d-flex justify-content-between align-items-center mb-5">
          {!collapsed && (
            <h4 className="fw-bold mb-0" style={{ color: colors.green }}>
              Events<span style={{ color: colors.brown }}>ForU</span>
            </h4>
          )}

          <button
            className="btn btn-sm"
            style={{
              color: colors.green,
              border: `1px solid ${colors.brown}`,
              backgroundColor: "transparent",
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
            className={`nav-link sidebar-nav-link ${
              activeMenu === "Dashboard" ? "active" : ""
            }`}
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
            className={`nav-link sidebar-nav-link ${
              activeMenu === "Create Event" ? "active" : ""
            }`}
            style={getNavStyle("Create Event")}
            onClick={(e) => {
              e.preventDefault();
              setEditingEvent(null);
              setActiveMenu("Create Event");
            }}
          >
            <i className="lni lni-plus me-2"></i>
            {!collapsed && "Create Event"}
          </a>

          {/* MY EVENTS */}
          <a
            href="#"
            className={`nav-link sidebar-nav-link ${
              activeMenu === "My Events" ? "active" : ""
            }`}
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
            className={`nav-link sidebar-nav-link ${
              activeMenu === "Tasks" ? "active" : ""
            }`}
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
            className={`nav-link sidebar-nav-link ${
              activeMenu === "Team" ? "active" : ""
            }`}
            style={getNavStyle("Team")}
            onClick={(e) => {
              e.preventDefault();
              setActiveMenu("Team");
            }}
          >
            <i className="lni lni-users me-2"></i>
            {!collapsed && "Team"}
          </a>

          {/* FINANCE */}
          <a
            href="#"
            className={`nav-link sidebar-nav-link ${
              activeMenu === "Finance" ? "active" : ""
            }`}
            style={getNavStyle("Finance")}
            onClick={(e) => {
              e.preventDefault();
              setActiveMenu("Finance");
            }}
          >
            <i className="lni lni-wallet me-2"></i>
            {!collapsed && "Finance"}
          </a>

          {/* VENDORS */}
          <a
            href="#"
            className={`nav-link sidebar-nav-link ${
              activeMenu === "Vendors" ? "active" : ""
            }`}
            style={getNavStyle("Vendors")}
            onClick={(e) => {
              e.preventDefault();
              setActiveMenu("Vendors");
            }}
          >
            <i className="lni lni-briefcase me-2"></i>
            {!collapsed && "Vendors"}
          </a>

          {/* GUEST MANAGEMENT */}
          <a
            href="#"
            className={`nav-link sidebar-nav-link ${
              activeMenu === "Registrations" ? "active" : ""
            }`}
            style={getNavStyle("Registrations")}
            onClick={(e) => {
              e.preventDefault();
              setActiveMenu("Registrations");
            }}
          >
            <i className="lni lni-users me-2"></i>
            {!collapsed && "Guest Management"}
          </a>

          {/* TICKET MANAGEMENT */}
          <a
            href="#"
            className={`nav-link sidebar-nav-link ${
              activeMenu === "TicketManagement" ? "active" : ""
            }`}
            style={getNavStyle("TicketManagement")}
            onClick={(e) => {
              e.preventDefault();
              setActiveMenu("TicketManagement");
            }}
          >
            <i className="lni lni-ticket me-2"></i>
            {!collapsed && "Ticket Management"}
          </a>

          {/* SETTINGS */}
          <a
            href="#"
            className={`nav-link sidebar-nav-link ${
              activeMenu === "Settings" ? "active" : ""
            }`}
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
          style={{ borderTop: `1px solid ${colors.border}` }}
        >
          {!collapsed && (
            <>
              <h6 className="fw-bold mb-3" style={{ color: colors.green }}>
                My Account
              </h6>

              <div className="mb-2">
                <strong>{user?.username}</strong>
              </div>

              <p
                className="small mb-3"
                style={{
                  color: colors.muted,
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
              backgroundColor: "transparent",
            }}
            onClick={handleLogout}
          >
            {collapsed ? "↪" : "Logout"}
          </button>
        </div>
      </aside>

      {/* MAIN DASHBOARD CONTENT */}
      <main
        className="flex-grow-1 p-4"
        style={{ backgroundColor: colors.cream }}
      >
        {/* DASHBOARD OVERVIEW */}
        {activeMenu === "Dashboard" && (
          <>
            <h2 className="fw-bold mb-2" style={{ color: colors.green }}>
              Welcome, {user?.first_name || user?.username || "User"}!
            </h2>

            <p className="mb-4" style={{ color: colors.muted }}>
              Welcome to your EventsForU workspace. Let's get your events
              organised.
            </p>

            {/* SUMMARY CARDS */}
            <div className="row g-4 mb-5">
              <div className="col-md-4">
                <div
                  className="card p-4 h-100"
                  style={summaryCardStyle}
                >
                  <h6 className="mb-2" style={{ color: colors.brown }}>
                    My Events
                  </h6>
                  <h2 className="fw-bold" style={{ color: colors.green }}>
                    {events.length}
                  </h2>
                  <p className="mb-0" style={{ color: colors.muted }}>
                    Total events created
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div
                  className="card p-4 h-100"
                  style={summaryCardStyle}
                >
                  <h6 className="mb-2" style={{ color: colors.brown }}>
                    My Tasks
                  </h6>
                  <h2 className="fw-bold" style={{ color: colors.green }}>
                    {totalTasks}
                  </h2>
                  <p className="mb-0" style={{ color: colors.muted }}>
                    Tasks across your events
                  </p>
                </div>
              </div>

              <div className="col-md-4">
                <div
                  className="card p-4 h-100"
                  style={summaryCardStyle}
                >
                  <h6 className="mb-2" style={{ color: colors.brown }}>
                    Upcoming Events
                  </h6>
                  <h2 className="fw-bold" style={{ color: colors.green }}>
                    {upcomingEvents.length}
                  </h2>
                  <p className="mb-0" style={{ color: colors.muted }}>
                    Events coming up
                  </p>
                </div>
              </div>
            </div>

            {/* RECENT EVENTS */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="fw-bold mb-0" style={{ color: colors.green }}>
                Recent Events
              </h4>

              <button
                className="btn btn-sm"
                style={{
                  color: colors.green,
                  border: `1px solid ${colors.green}`,
                  backgroundColor: "transparent",
                }}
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
            <h2 className="fw-bold mb-4" style={{ color: colors.green }}>
              My Events
            </h2>

            <Events
              events={events}
              onDelete={handleDeleteEvent}
              onEdit={handleEditEvent}
            />
          </>
        )}

        {/* CREATE OR EDIT EVENT */}
        {activeMenu === "Create Event" && (
          <CreateEvent
            onEventCreated={handleEventCreated}
            editingEvent={editingEvent}
            onEventUpdated={handleEventUpdated}
            onCancel={() => {
              setActiveMenu("Dashboard");
              setEditingEvent(null);
            }}
          />
        )}

        {/* TASKS */}
        {activeMenu === "Tasks" && (
          <div>
            <h2 className="fw-bold mb-3" style={{ color: colors.green }}>
              My Tasks
            </h2>

            <p className="mb-4" style={{ color: colors.muted }}>
              Organise and track the tasks for your events.
            </p>

            {events.length === 0 ? (
              <div
                className="alert"
                style={{
                  backgroundColor: colors.beige,
                  color: colors.charcoal,
                  border: `1px solid ${colors.border}`,
                }}
              >
                You need to create an event before adding tasks.
              </div>
            ) : (
              <>
                {/* EVENT SELECTOR */}
                <div className="mb-4">
                  <label
                    htmlFor="taskEvent"
                    className="form-label fw-semibold"
                    style={{ color: colors.green }}
                  >
                    Select Event
                  </label>

                  <select
                    id="taskEvent"
                    className="form-select"
                    style={{
                      borderColor: colors.border,
                      backgroundColor: colors.white,
                      color: colors.charcoal,
                    }}
                    value={selectedTaskEvent}
                    onChange={(e) => setSelectedTaskEvent(e.target.value)}
                  >
                    {events.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* TASK COMPONENT */}
                <Tasks
                  tasks={tasks[selectedTaskEvent] || []}
                  onTaskCreated={handleTaskCreated}
                  onEdit={handleTaskEdit}
                  onDelete={handleTaskDelete}
                  onStatusChange={handleTaskStatusChange}
                />
              </>
            )}
          </div>
        )}

        {/* TEAM */}
        {activeMenu === "Team" && <Team events={events} />}

        {/* FINANCE */}
        {activeMenu === "Finance" && <Finance events={events} />}

        {/* VENDORS */}
        {activeMenu === "Vendors" && <Vendors events={events} />}

        {/* GUEST MANAGEMENT */}
        {activeMenu === "Registrations" && (
          <Registrations events={events} />
        )}

        {/* TICKET MANAGEMENT */}
        {activeMenu === "TicketManagement" && (
          <TicketManagement events={events} />
        )}

        {/* SETTINGS */}
        {activeMenu === "Settings" && (
          <div>
            <h2 className="fw-bold mb-3" style={{ color: colors.green }}>
              Settings
            </h2>

            <p style={{ color: colors.muted }}>
              Manage your account and application preferences here.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
