
import { describe, it, expect } from "vitest";
import { calculateShares } from "../utils/split";

describe("Expense splitting", () => {
  it("splits ₹100 equally among 3 members without losing a paisa", () => {
    const result = calculateShares(10000, {
      type: "equal",
      memberIds: ["m1", "m2", "m3"]
    });

    expect(result).toEqual({
      m1: 3334,
      m2: 3333,
      m3: 3333
    });
  });

  it("calculates exact amounts correctly", () => {
    const result = calculateShares(10000, {
      type: "exact",
      shares: {
        m1: 5000,
        m2: 5000
      }
    });

    expect(result.m1 + result.m2).toBe(10000);
  });

  it("calculates percentage splits correctly", () => {
    const result = calculateShares(10000, {
      type: "percent",
      shares: {
        m1: 50,
        m2: 50
      }
    });

    expect(result.m1 + result.m2).toBe(10000);
  });
});
