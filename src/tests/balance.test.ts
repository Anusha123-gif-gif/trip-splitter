
import { describe, it, expect } from "vitest";
import { calculateBalances } from "../utils/balance";
import type { Member, Expense } from "../types";

describe("Balance calculation", () => {
  it("calculates member balances correctly", () => {
    const members: Member[] = [
      { id: "m1", name: "Aarav" },
      { id: "m2", name: "Diya" }
    ];

    const expenses: Expense[] = [
      {
        id: "e1",
        description: "Dinner",
        amount: 10000,
        paidBy: "m1",
        date: "2026-03-12",
        category: "Food",
        split: {
          type: "equal",
          memberIds: ["m1", "m2"]
        }
      }
    ];

    const result = calculateBalances(members, expenses);

    expect(result.m1).toBe(5000);
    expect(result.m2).toBe(-5000);

    expect(Object.values(result).reduce(
      (sum, value) => sum + value, 0
    )).toBe(0);
  });
});
