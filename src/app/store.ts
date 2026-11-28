
import { configureStore } from "@reduxjs/toolkit";
import expenseReducer from "../features/expenses/expenseSlice";
import type { AppState } from "../types";
import sampleData from "../data/sample-data.json";

const STORAGE_KEY = "trip-splitter-data";

function loadState(): AppState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed: unknown = JSON.parse(saved);

      if (
        typeof parsed === "object" &&
        parsed !== null &&
        "members" in parsed &&
        "expenses" in parsed &&
        Array.isArray(parsed.members) &&
        Array.isArray(parsed.expenses)
      ) {
        return parsed as AppState;
      }
    }
  } catch {
    console.warn("Could not load saved data. Using sample data.");
  }

  return sampleData as AppState;
}

export const store = configureStore({
  reducer: expenseReducer,
  preloadedState: loadState()
});

store.subscribe(() => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(store.getState())
    );
  } catch {
    console.error("Could not save data to localStorage.");
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
