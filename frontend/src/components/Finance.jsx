
import { useEffect, useState } from "react";
import axios from "axios";

function Finance({ events = [] }) {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState("");
  const [plannedAmount, setPlannedAmount] = useState("");
  const [saving, setSaving] = useState(false);

  const token = localStorage.getItem("access_token");

  // Fetch existing budgets
  useEffect(() => {
    const fetchBudgets = async () => {
      try {
        const response = await axios.get(
          "http://127.0.0.1:8000/api/finance/budgets/",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setBudgets(response.data);
        setError("");
      } catch (err) {
        console.error("Error fetching budgets:", err);
        setError("Unable to load financial information.");
      } finally {
        setLoading(false);
      }
    };

    fetchBudgets();
  }, [token]);

  // Format currency
  const formatCurrency = (amount, currency = "KES") => {
    return `${currency} ${Number(amount).toLocaleString("en-KE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // Create a new event budget
  const handleCreateBudget = async (e) => {
    e.preventDefault();

    if (!selectedEvent || !plannedAmount) {
      alert("Please select an event and enter a budget amount.");
      return;
    }

    try {
      setSaving(true);

      const response = await axios.post(
        "http://127.0.0.1:8000/api/finance/budgets/",
        {
          event: Number(selectedEvent),
          planned_amount: plannedAmount,
          currency: "KES",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setBudgets((previousBudgets) => [
        response.data,
        ...previousBudgets,
      ]);

      setSelectedEvent("");
      setPlannedAmount("");
      setShowBudgetForm(false);

      alert("Event budget created successfully!");
    } catch (err) {
      console.error("Error creating budget:", err);

      alert(
        err.response?.data?.detail ||
        "Unable to create budget. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Loading state
  if (loading) {
    return <p>Loading financial information...</p>;
  }

  // Error state
  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div className="container-fluid py-3">

      {/* Header */}
      <div className="mb-4">
        <h3 className="fw-bold">Event Finance</h3>

        <p className="text-muted">
          Manage event budgets, expenses and financial performance.
        </p>

        {/* Create Budget Button */}
        <div className="mb-4">
          <button
            className="btn"
            style={{
              backgroundColor: "#A67C52",
              color: "#FFFFFF",
            }}
            onClick={() => setShowBudgetForm(!showBudgetForm)}
          >
            + Create Event Budget
          </button>
        </div>

        {/* Create Budget Form */}
        {showBudgetForm && (
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">

              <h5 className="fw-bold mb-3">
                Create Event Budget
              </h5>

              <form onSubmit={handleCreateBudget}>

                <div className="mb-3">
                  <label className="form-label">
                    Select Event
                  </label>

                  <select
                    className="form-select"
                    value={selectedEvent}
                    onChange={(e) => setSelectedEvent(e.target.value)}
                    required
                  >
                    <option value="">Choose an event</option>

                    {events.length === 0 && (
                      <option value="" disabled>
                        No events available. Create an event first.
                      </option>
                    )}

                    {events
                      .filter((event) =>
                        !budgets.some(
                          (budget) => budget.event === event.id
                        )
                      )
                      .map((event) => (
                        <option key={event.id} value={event.id}>
                          {event.title}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    Planned Budget (KES)
                  </label>

                  <input
                    type="number"
                    className="form-control"
                    min="0.01"
                    step="0.01"
                    value={plannedAmount}
                    onChange={(e) => setPlannedAmount(e.target.value)}
                    placeholder="e.g. 150000"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn me-2"
                  style={{
                    backgroundColor: "#A67C52",
                    color: "#FFFFFF",
                  }}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Budget"}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowBudgetForm(false)}
                >
                  Cancel
                </button>

              </form>
            </div>
          </div>
        )}
      </div>

      {/* Budget Overview */}
      {budgets.length === 0 ? (
        <div className="alert alert-info">
          No budgets have been created yet.
        </div>
      ) : (
        <div className="row g-4">

          {budgets.map((budget) => {
            const spent = Number(budget.total_expenses);
            const planned = Number(budget.planned_amount);
            const remaining = Number(budget.remaining_budget);

            const percentage =
              planned > 0 ? (spent / planned) * 100 : 0;

            const event = events.find(
              (item) => item.id === budget.event
            );

            return (
              <div className="col-12 col-lg-6" key={budget.id}>
                <div className="card border-0 shadow-sm h-100">
                  <div className="card-body p-4">

                    <h5 className="fw-bold mb-1">
                      {event?.title || `Event #${budget.event}`}
                    </h5>

                    <p className="text-muted small">
                      Financial overview
                    </p>

                    {/* Financial Figures */}
                    <div className="row g-3 mb-4">

                      <div className="col-6">
                        <small className="text-muted">
                          Planned Budget
                        </small>

                        <h6 className="fw-bold mt-1">
                          {formatCurrency(planned, budget.currency)}
                        </h6>
                      </div>

                      <div className="col-6">
                        <small className="text-muted">
                          Total Expenses
                        </small>

                        <h6 className="fw-bold mt-1">
                          {formatCurrency(spent, budget.currency)}
                        </h6>
                      </div>

                      <div className="col-6">
                        <small className="text-muted">
                          Remaining Budget
                        </small>

                        <h6 className="fw-bold mt-1 text-success">
                          {formatCurrency(remaining, budget.currency)}
                        </h6>
                      </div>

                      <div className="col-6">
                        <small className="text-muted">
                          Expenses Recorded
                        </small>

                        <h6 className="fw-bold mt-1">
                          {budget.expense_count}
                        </h6>
                      </div>

                    </div>

                    {/* Budget Utilisation */}
                    <div className="d-flex justify-content-between mb-2">

                      <small className="text-muted">
                        Budget utilisation
                      </small>

                      <small className="fw-bold">
                        {percentage.toFixed(1)}%
                      </small>

                    </div>

                    <div className="progress" style={{ height: "9px" }}>
                      <div
                        className="progress-bar"
                        role="progressbar"
                        style={{
                          width: `${Math.min(percentage, 100)}%`,
                          backgroundColor: "#A67C52",
                        }}
                        aria-valuenow={percentage}
                        aria-valuemin="0"
                        aria-valuemax="100"
                      />
                    </div>

                  </div>
                </div>
              </div>
            );
          })}

        </div>
      )}

    </div>
  );
}

export default Finance;
