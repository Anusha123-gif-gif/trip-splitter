
import type { Category } from "../types";

export type SplitType = "equal" | "exact" | "percent";

export interface ExpenseFormValues {
  description: string;
  amount: string;
  paidBy: string;
  date: string;
  category: string;
  splitType: SplitType;
  selectedMembers: string[];
  exactShares: Record<string, string>;
  percentShares: Record<string, string>;
}

export type FormErrors = Record<string, string>;

const categories: Category[] = [
  "Food", "Travel", "Stay", "Activities", "Other"
];

function decimalValue(value: string, maxDecimals: number): number | null {
  const pattern = new RegExp(`^\\d+(?:\\.\\d{1,${maxDecimals}})?$`);

  if (!pattern.test(value.trim())) return null;

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function validateExpense(
  form: ExpenseFormValues,
  memberIds: string[],
  today: string
): FormErrors {
  const errors: FormErrors = {};

  const description = form.description.trim();

  if (!description) {
    errors.description = "Description is required";
  } else if (description.length > 60) {
    errors.description = "Maximum 60 characters allowed";
  }

  const amount = decimalValue(form.amount, 2);

  if (!form.amount.trim()) {
    errors.amount = "Amount is required";
  } else if (Number(form.amount) <= 0) {
    errors.amount = "Amount must be more than ₹0";
  } else if (amount === null) {
    errors.amount = "Enter a valid amount with at most 2 decimals";
  } else if (amount > 1000000) {
    errors.amount = "Amount cannot exceed ₹10,00,000";
  }

  if (!memberIds.includes(form.paidBy)) {
    errors.paidBy = "Please select who paid";
  }

  if (!form.date) {
    errors.date = "Date is required";
  } else if (
    !/^\d{4}-\d{2}-\d{2}$/.test(form.date) ||
    Number.isNaN(Date.parse(`${form.date}T00:00:00`))
  ) {
    errors.date = "Enter a valid date";
  } else if (form.date > today) {
    errors.date = "Date cannot be in the future";
  }

  if (!categories.some(category => category === form.category)) {
    errors.category = "Please select a category";
  }

  if (form.splitType === "equal") {
    if (
      form.selectedMembers.length === 0 ||
      form.selectedMembers.some(id => !memberIds.includes(id))
    ) {
      errors.split = "Select at least one valid member";
    }
  }

  if (form.splitType === "exact") {
    let totalPaise = 0;

    for (const id of memberIds) {
      const raw = form.exactShares[id] ?? "";
      const value = raw.trim() === "" ? 0 : decimalValue(raw, 2);

      if (value === null || value < 0) {
        errors[`exact-${id}`] = "Enter a valid amount (0 or more, max 2 decimals)";
      } else {
        totalPaise += Math.round(value * 100);
      }
    }

    if (Object.keys(errors).every(key => !key.startsWith("exact-")) && amount !== null) {
      const difference = Math.round(amount * 100) - totalPaise;

      if (difference !== 0) {
        errors.split = difference > 0
          ? `₹${(difference / 100).toFixed(2)} left to assign`
          : `₹${(Math.abs(difference) / 100).toFixed(2)} over the expense amount`;
      }
    }
  }

  if (form.splitType === "percent") {
    let totalHundredths = 0;

    for (const id of memberIds) {
      const raw = form.percentShares[id] ?? "";
      const value = raw.trim() === "" ? 0 : decimalValue(raw, 2);

      if (value === null || value < 0 || value > 100) {
        errors[`percent-${id}`] = "Enter a percentage between 0 and 100 (max 2 decimals)";
      } else {
        totalHundredths += Math.round(value * 100);
      }
    }

    if (
      Object.keys(errors).every(key => !key.startsWith("percent-")) &&
      totalHundredths !== 10000
    ) {
      errors.split = "Percentages must add up to exactly 100%";
    }
  }

  return errors;
}
