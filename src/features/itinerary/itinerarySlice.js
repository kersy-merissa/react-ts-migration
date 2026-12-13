import { createSlice, createSelector, nanoid } from "@reduxjs/toolkit";
import { bookingSubmitted } from "../booking/bookingSlice";

const initialState = {
  days: ["Day 1", "Day 2", "Day 3"],
  activities: [],
};

const itinerarySlice = createSlice({
  name: "itinerary",
  initialState,
  reducers: {
    activityAdded: {
      reducer(state, action) {
        state.activities.push(action.payload);
      },
      prepare({ destinationId, title, costRwf, dayId = "Day 1" }) {
        return {
          payload: {
            id: nanoid(),
            destinationId,
            title,
            costRwf: Number(costRwf) || 0,
            dayId,
            note: "",
            createdAt: new Date().toISOString(),
          },
        };
      },
    },
    activityRemoved(state, action) {
      state.activities = state.activities.filter((a) => a.id !== action.payload);
    },
    activityNoteUpdated(state, action) {
      const { id, note } = action.payload;
      const found = state.activities.find((a) => a.id === id);
      if (found) found.note = note;
    },
    activityMovedToDay(state, action) {
      const { id, targetDayId } = action.payload;
      const found = state.activities.find((a) => a.id === id);
      if (found) found.dayId = targetDayId;
    },
    activityReordered(state, action) {
      const { id, direction } = action.payload;
      const current = state.activities.find((a) => a.id === id);
      if (!current) return;

      const dayList = state.activities.filter((a) => a.dayId === current.dayId);
      const idx = dayList.findIndex((a) => a.id === id);
      const swapIdx = direction === "up" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= dayList.length) return;

      const other = dayList[swapIdx];
      const globalA = state.activities.findIndex((a) => a.id === current.id);
      const globalB = state.activities.findIndex((a) => a.id === other.id);

      [state.activities[globalA], state.activities[globalB]] = [
        state.activities[globalB],
        state.activities[globalA],
      ];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bookingSubmitted.fulfilled, (state) => {
        state.activities = [];
      })
      .addCase("session/ended", () => initialState);
  },
});

export const {
  activityAdded,
  activityRemoved,
  activityNoteUpdated,
  activityMovedToDay,
  activityReordered,
} = itinerarySlice.actions;

export const selectAllActivities = (state) => state.itinerary.activities;
export const selectDays = (state) => state.itinerary.days;

export const selectActivitiesForDay = createSelector(
  [selectAllActivities, (_state, dayId) => dayId],
  (activities, dayId) => activities.filter((a) => a.dayId === dayId)
);

export default itinerarySlice.reducer;