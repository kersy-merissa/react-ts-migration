import { createSlice, createSelector, type PayloadAction } from "@reduxjs/toolkit";
import { selectAllActivities } from "../itinerary/itinerarySlice";
import type { BudgetState, RootState } from "../../types";

const initialState: BudgetState = {
  totalBudgetRwf: 250000,
};

const budgetSlice = createSlice({
  name: "budget",
  initialState,
  reducers: {
    // The input field sends a string; tests and code may send a number
    budgetUpdated(state, action: PayloadAction<string | number>) {
      state.totalBudgetRwf = Math.max(0, Number(action.payload) || 0);
    },
  },
});

export const { budgetUpdated } = budgetSlice.actions;

export const selectTotalBudget = (state: Pick<RootState, "budget">) => state.budget.totalBudgetRwf;

export const selectTotalSpent = createSelector([selectAllActivities], (activities) =>
  activities.reduce((sum, item) => sum + item.costRwf, 0)
);

export const selectRemainingBudget = createSelector(
  [selectTotalBudget, selectTotalSpent],
  (total, spent) => total - spent
);

export const selectIsOverBudget = createSelector(
  [selectTotalBudget, selectTotalSpent],
  (total, spent) => spent > total
);

export default budgetSlice.reducer;
