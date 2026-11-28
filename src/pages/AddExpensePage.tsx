
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hook";
import { addExpense } from "../features/expenses/expenseSlice";
import { rupeesToPaise } from "../utils/money";
import {
  validateExpense,
  type ExpenseFormValues,
  type FormErrors,
  type SplitType
} from "../utils/validation";
import type { Category, Split } from "../types";

const categories: Category[] = [
  "Food", "Travel", "Stay", "Activities", "Other"
];

function localToday(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function AddExpensePage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const members = useAppSelector(state => state.members);

  const [form, setForm] = useState<ExpenseFormValues>({
    description: "",
    amount: "",
    paidBy: "",
    date: localToday(),
    category: "",
    splitType: "equal",
    selectedMembers: members.map(member => member.id),
    exactShares: {},
    percentShares: {}
  });

  const [errors, setErrors] = useState<FormErrors>({});

  function updateField<K extends keyof ExpenseFormValues>(
    field: K,
    value: ExpenseFormValues[K]
  ) {
    setForm(previous => ({ ...previous, [field]: value }));
  }

  function toggleMember(id: string) {
    const selected = form.selectedMembers.includes(id);

    updateField(
      "selectedMembers",
      selected
        ? form.selectedMembers.filter(memberId => memberId !== id)
        : [...form.selectedMembers, id]
    );
  }

  function updateShare(
    type: "exact" | "percent",
    id: string,
    value: string
  ) {
    const field = type === "exact" ? "exactShares" : "percentShares";

    updateField(field, {
      ...form[field],
      [id]: value
    });
  }

  function handleSave(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const memberIds = members.map(member => member.id);
    const validationErrors = validateExpense(form, memberIds, localToday());

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const amount = rupeesToPaise(form.amount);
    let split: Split;

    if (form.splitType === "equal") {
      split = {
        type: "equal",
        memberIds: form.selectedMembers
      };
    } else if (form.splitType === "exact") {
      const shares: Record<string, number> = {};

      members.forEach(member => {
        const value = rupeesToPaise(form.exactShares[member.id] ?? "0");
        if (value > 0) shares[member.id] = value;
      });

      split = { type: "exact", shares };
    } else {
      const shares: Record<string, number> = {};

      members.forEach(member => {
        const value = Number(form.percentShares[member.id] ?? "0");
        if (value > 0) shares[member.id] = value;
      });

      split = { type: "percent", shares };
    }

    dispatch(addExpense({
      id: crypto.randomUUID(),
      description: form.description.trim(),
      amount,
      paidBy: form.paidBy,
      date: form.date,
      category: form.category as Category,
      split
    }));

    navigate("/", {
      state: { success: "Expense added successfully!" }
    });
  }

  return (
    <main className="page-container">
      <h1>Add New Expense</h1>
      <p>Enter the details of your group expense.</p>

      <form className="expense-form" onSubmit={handleSave} noValidate>
        <div className="form-field">
          <label htmlFor="description">Description</label>
          <input
            id="description"
            value={form.description}
            onChange={event => updateField("description", event.target.value)}
            placeholder="e.g. Dinner at beach"
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description && <p className="field-error">{errors.description}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="amount">Amount (₹)</label>
          <input
            id="amount"
            type="number"
            step="0.01"
            value={form.amount}
            onChange={event => updateField("amount", event.target.value)}
            placeholder="0.00"
            aria-invalid={Boolean(errors.amount)}
          />
          {errors.amount && <p className="field-error">{errors.amount}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="paidBy">Paid by</label>
          <select
            id="paidBy"
            value={form.paidBy}
            onChange={event => updateField("paidBy", event.target.value)}
            aria-invalid={Boolean(errors.paidBy)}
          >
            <option value="">Select member</option>
            {members.map(member => (
              <option key={member.id} value={member.id}>{member.name}</option>
            ))}
          </select>
          {errors.paidBy && <p className="field-error">{errors.paidBy}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            max={localToday()}
            value={form.date}
            onChange={event => updateField("date", event.target.value)}
            aria-invalid={Boolean(errors.date)}
          />
          {errors.date && <p className="field-error">{errors.date}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            value={form.category}
            onChange={event => updateField("category", event.target.value)}
            aria-invalid={Boolean(errors.category)}
          >
            <option value="">Select category</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          {errors.category && <p className="field-error">{errors.category}</p>}
        </div>

        <fieldset className="split-fieldset">
          <legend>Split type</legend>

          <div className="split-options">
            {([
              ["equal", "Equally"],
              ["exact", "Exact amounts"],
              ["percent", "Percentages"]
            ] as const).map(([value, label]) => (
              <label key={value} className="radio-label">
                <input
                  type="radio"
                  name="splitType"
                  value={value}
                  checked={form.splitType === value}
                  onChange={() => updateField("splitType", value as SplitType)}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="split-members">
          <h3>
            {form.splitType === "equal"
              ? "Select members to split between"
              : form.splitType === "exact"
                ? "Enter exact amounts (₹)"
                : "Enter percentages (%)"}
          </h3>

          {members.map(member => (
            <div className="member-split-row" key={member.id}>
              {form.splitType === "equal" ? (
                <label>
                  <input
                    type="checkbox"
                    checked={form.selectedMembers.includes(member.id)}
                    onChange={() => toggleMember(member.id)}
                  />
                  {member.name}
                </label>
              ) : (
                <>
                  <label htmlFor={`share-${member.id}`}>{member.name}</label>
                  <div>
                    <input
                      id={`share-${member.id}`}
                      type="number"
                      min="0"
                      max={form.splitType === "percent" ? "100" : undefined}
                      step="0.01"
                      placeholder="0"
                      value={
                        form.splitType === "exact"
                          ? form.exactShares[member.id] ?? ""
                          : form.percentShares[member.id] ?? ""
                      }
                      onChange={event =>
                        updateShare(form.splitType === "exact" ? "exact" : "percent",
                          member.id, event.target.value)
                      }
                    />
                    {errors[`${form.splitType}-${member.id}`] && (
                      <p className="field-error">
                        {errors[`${form.splitType}-${member.id}`]}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}

          {errors.split && <p className="field-error">{errors.split}</p>}
        </div>

        <div className="form-actions">
          <button type="button" className="cancel-button" onClick={() => navigate("/")}>
            Cancel
          </button>
          <button type="submit" className="primary-button">
            Save Expense
          </button>
        </div>
      </form>
    </main>
  );
}

export default AddExpensePage;
