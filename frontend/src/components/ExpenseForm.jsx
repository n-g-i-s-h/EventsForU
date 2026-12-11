
import { useState } from "react";
import axios from "axios";

function ExpenseForm({
  budgets = [],
  events = [],
  expenses = [],
  onExpenseCreated,
  onExpenseUpdated,
  onExpenseDeleted,
  onCancel,
}) {
  const [selectedBudget, setSelectedBudget] = useState("");
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseDescription, setExpenseDescription] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("other");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState("");

  const [editingExpense, setEditingExpense] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");

  const resetForm = () => {
    setSelectedBudget("");
    setExpenseTitle("");
    setExpenseDescription("");
    setExpenseCategory("other");
    setExpenseAmount("");
    setExpenseDate("");
    setEditingExpense(null);
    setError("");
  };

  // Populate form when editing an expense
  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setSelectedBudget(String(expense.budget));
    setExpenseTitle(expense.title);
    setExpenseDescription(expense.description || "");
    setExpenseCategory(expense.category);
    setExpenseAmount(expense.amount);
    setExpenseDate(expense.expense_date);
    setError("");
  };

  // Create or update an expense
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setSaving(true);

      const expenseData = {
        budget: Number(selectedBudget),
        title: expenseTitle,
        description: expenseDescription,
        category: expenseCategory,
        amount: expenseAmount,
        expense_date: expenseDate,
      };

      let response;

      if (editingExpense) {
        response = await axios.patch(
          `http://127.0.0.1:8000/api/finance/expenses/${editingExpense.id}/`,
          expenseData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        await onExpenseUpdated(response.data);
      } else {
        response = await axios.post(
          "http://127.0.0.1:8000/api/finance/expenses/",
          expenseData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        await onExpenseCreated(response.data);
      }

      resetForm();
      onCancel();

    } catch (err) {
      console.error("Error saving expense:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to save expense. Please check your entries."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete an expense
  const handleDelete = async (expenseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await axios.delete(
        `http://127.0.0.1:8000/api/finance/expenses/${expenseId}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await onExpenseDeleted(expenseId);

      if (editingExpense?.id === expenseId) {
        resetForm();
      }

    } catch (err) {
      console.error("Error deleting expense:", err);
      setError("Unable to delete expense. Please try again.");
    }
  };

  const formatCurrency = (amount, currency = "KES") => {
    return `${currency} ${Number(amount).toLocaleString("en-KE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  return (
    <div className="card border-0 shadow-sm mb-4">
      <div className="card-body p-4">

        <h5 className="fw-bold mb-3">Expense Management</h5>

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {/* Existing Expenses */}
        <h6 className="fw-bold mb-3">Recorded Expenses</h6>

        {expenses.length === 0 ? (
          <p className="text-muted">
            No expenses have been recorded yet.
          </p>
        ) : (
          <div className="table-responsive mb-4">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Expense</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {expenses.map((expense) => {
                  const budget = budgets.find(
                    (item) => item.id === expense.budget
                  );

                  return (
                    <tr key={expense.id}>
                      <td>
                        <strong>{expense.title}</strong>
                      </td>

                      <td>{expense.category}</td>

                      <td>
                        {formatCurrency(
                          expense.amount,
                          budget?.currency || "KES"
                        )}
                      </td>

                      <td>{expense.expense_date}</td>

                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => handleEdit(expense)}
                        >
                          Edit
                        </button>

                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(expense.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <hr className="my-4" />

        {/* Create / Edit Expense Form */}
        <h6 className="fw-bold mb-3">
          {editingExpense ? "Edit Expense" : "Record New Expense"}
        </h6>

        <form onSubmit={handleSubmit}>

          <div className="mb-3">
            <label className="form-label">Select Event Budget</label>

            <select
              className="form-select"
              value={selectedBudget}
              onChange={(e) => setSelectedBudget(e.target.value)}
              required
            >
              <option value="">Choose an event budget</option>

              {budgets.map((budget) => {
                const event = events.find(
                  (item) => item.id === budget.event
                );

                return (
                  <option key={budget.id} value={budget.id}>
                    {event?.title || `Event #${budget.event}`}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Expense Title</label>

            <input
              type="text"
              className="form-control"
              value={expenseTitle}
              onChange={(e) => setExpenseTitle(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Description</label>

            <textarea
              className="form-control"
              rows="3"
              value={expenseDescription}
              onChange={(e) => setExpenseDescription(e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Expense Category</label>

            <select
              className="form-select"
              value={expenseCategory}
              onChange={(e) => setExpenseCategory(e.target.value)}
              required
            >
              <option value="venue">Venue</option>
              <option value="catering">Catering</option>
              <option value="transport">Transport</option>
              <option value="decoration">Decoration</option>
              <option value="equipment">Equipment</option>
              <option value="marketing">Marketing</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Amount (KES)</label>

            <input
              type="number"
              className="form-control"
              min="0.01"
              step="0.01"
              value={expenseAmount}
              onChange={(e) => setExpenseAmount(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Expense Date</label>

            <input
              type="date"
              className="form-control"
              value={expenseDate}
              onChange={(e) => setExpenseDate(e.target.value)}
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
            disabled={saving || budgets.length === 0}
          >
            {saving
              ? "Saving..."
              : editingExpense
                ? "Update Expense"
                : "Save Expense"}
          </button>

          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => {
              resetForm();
              onCancel();
            }}
            disabled={saving}
          >
            Cancel
          </button>

        </form>
      </div>
    </div>
  );
}

export default ExpenseForm;
