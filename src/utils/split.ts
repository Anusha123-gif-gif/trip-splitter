
import type { Split } from "../types";

export function calculateShares(
  amount: number,
  split: Split
): Record<string, number> {

  // Equal split
  if (split.type === "equal") {
    const members = split.memberIds;
    const base = Math.floor(amount / members.length);
    const remainder = amount % members.length;

    const result: Record<string, number> = {};

    members.forEach((id, index) => {
      result[id] = base + (index < remainder ? 1 : 0);
    });

    return result;
  }

  // Exact split
  if (split.type === "exact") {
    return { ...split.shares };
  }

  // Percentage split
  const entries = Object.entries(split.shares);

  const shares = entries.map(([id, percentage], index) => {
    const exact = amount * percentage / 100;

    return {
      id,
      index,
      value: Math.floor(exact),
      remainder: exact - Math.floor(exact)
    };
  });

  const assigned = shares.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const remaining = amount - assigned;

  const sorted = [...shares].sort(
    (a, b) => b.remainder - a.remainder || a.index - b.index
  );

  for (let i = 0; i < remaining; i++) {
    sorted[i].value++;
  }

  const result: Record<string, number> = {};

  shares.forEach(item => {
    result[item.id] = item.value;
  });

  return result;
}
