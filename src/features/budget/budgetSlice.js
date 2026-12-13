import { createSlice, createSelector } from "@reduxjs/toolkit";
import { selectAllActivities } from "../itinerary/itinerarySlice";

const initialState = {
  totalBudgetRwf: 250000,
};

const budgetSlice = createSlice({
  name: "budget",
  initialState,
  reducers: {
    budgetUpdated(state, action) {
      state.totalBudgetRwf = Math.max(0, Number(action.payload) || 0);
    },
  },
});

export const { budgetUpdated } = budgetSlice.actions;

export const selectTotalBudget = (state) => state.budget.totalBudgetRwf;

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