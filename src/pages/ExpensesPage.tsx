
import { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hook";
import { deleteExpense } from "../features/expenses/expenseSlice";
import { calculateBalances } from "../utils/balance";
import { formatMoney } from "../utils/money";

const categories = [
  "All",
  "Food",
  "Travel",
  "Stay",
  "Activities",
  "Other"
];

function ExpensesPage() {
  const dispatch = useAppDispatch();
  const location = useLocation();

  const { members, expenses } = useAppSelector(state => state);

  const [filter, setFilter] = useState("All");
  const [successMessage, setSuccessMessage] = useState<string | null>(
    location.state?.success ?? null
  );

  // Hide the success message after 7 seconds.
  useEffect(() => {
    if (!successMessage) return;

    const timer = window.setTimeout(() => {
      setSuccessMessage(null);
    }, 7000);

    return () => window.clearTimeout(timer);
  }, [successMessage]);

  const balances = calculateBalances(members, expenses);

  const filteredExpenses = expenses
    .filter(
      expense =>
        filter === "All" || expense.category === filter
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  const total = filteredExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  function getSplitLabel(expense: (typeof expenses)[number]) {
    if (expense.split.type === "equal") {
      return `Equally, ${expense.split.memberIds.length} people`;
    }

    if (expense.split.type === "exact") {
      return `Exact, ${Object.keys(expense.split.shares).length} people`;
    }

    return `Percentage, ${Object.keys(expense.split.shares).length} people`;
  }

  function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (confirmed) {
      dispatch(deleteExpense(id));
    }
  }

  return (
    <main className="page-container">

      {successMessage && (
        <p role="status" className="success-message">
          {successMessage}
        </p>
      )}

      <div className="page-heading">
        <div>
          <h1>Trip Expenses</h1>
          <p>Manage and track your group expenses.</p>
        </div>

        <Link className="primary-button" to="/expenses/new">
          + Add Expense
        </Link>
      </div>

      <h2>Member Balances</h2>

      <div className="balance-grid">
        {members.map(member => {
          const balance = balances[member.id] ?? 0;

          return (
            <div className="balance-card" key={member.id}>
              <h3>{member.name}</h3>

              <p
                className={
                  balance > 0
                    ? "positive"
                    : balance < 0
                      ? "negative"
                      : ""
                }
              >
                {balance > 0
                  ? "Gets back"
                  : balance < 0
                    ? "Owes"
                    : "Settled up"}
              </p>

              <h2>{formatMoney(Math.abs(balance))}</h2>
            </div>
          );
        })}
      </div>

      <div className="expense-section">

        <div className="section-heading">
          <h2>All Expenses</h2>

          <div className="category-filter">
            <label htmlFor="category-select">
              Filter by Category
            </label>

            <select
              id="category-select"
              aria-label="Filter expenses by category"
              value={filter}
              onChange={event => setFilter(event.target.value)}
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="total">
          Total: {formatMoney(total)}
        </p>

        {filteredExpenses.length === 0 ? (
          <p className="empty-state">
            {expenses.length === 0
              ? "No expenses yet. Add your first expense!"
              : "No expenses found in this category."}
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Paid By</th>
                  <th>Amount</th>
                  <th>Split</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredExpenses.map(expense => (
                  <tr key={expense.id}>
                    <td>{expense.date}</td>
                    <td>{expense.description}</td>
                    <td>{expense.category}</td>

                    <td>
                      {members.find(
                        member => member.id === expense.paidBy
                      )?.name ?? "Unknown"}
                    </td>

                    <td>{formatMoney(expense.amount)}</td>
                    <td>{getSplitLabel(expense)}</td>

                    <td>
                      <button
                        className="delete-button"
                        onClick={() => handleDelete(expense.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

export default ExpensesPage;
