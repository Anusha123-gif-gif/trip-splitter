
import type { Expense, Member } from "../types";
import { calculateShares } from "./split";

export function calculateBalances(
  members: Member[],
  expenses: Expense[]
): Record<string, number> {

  const balances: Record<string, number> = {};

  members.forEach(member => {
    balances[member.id] = 0;
  });

  expenses.forEach(expense => {

    // Add money to the person who paid
    balances[expense.paidBy] =
      (balances[expense.paidBy] ?? 0) + expense.amount;

    // Calculate everyone's share
    const shares = calculateShares(
      expense.amount,
      expense.split
    );

    // Subtract each member's share
    Object.entries(shares).forEach(([memberId, share]) => {
      balances[memberId] =
        (balances[memberId] ?? 0) - share;
    });
  });

  return balances;
}
