
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AppState, Expense } from "../../types";
import sampleData from "../../data/sample-data.json";

// Sample JSON is trusted static data following our AppState structure.
const initialState = sampleData as AppState;

const expenseSlice = createSlice({
  name: "expenses",
  initialState,
  reducers: {
    addExpense: (state, action: PayloadAction<Expense>) => {
      state.expenses.push(action.payload);
    },

    deleteExpense: (state, action: PayloadAction<string>) => {
      state.expenses = state.expenses.filter(
        expense => expense.id !== action.payload
      );
    },

    setExpenses: (state, action: PayloadAction<Expense[]>) => {
      state.expenses = action.payload;
    }
  }
});

export const { addExpense, deleteExpense, setExpenses } =
  expenseSlice.actions;

export default expenseSlice.reducer;
