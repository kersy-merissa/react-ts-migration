import { createSlice, createSelector, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import { bookingSubmitted } from "../booking/bookingSlice";
import { sessionEnded } from "../../app/actions";
import type { Activity, ItineraryState, NewActivity, RootState } from "../../types";

const initialState: ItineraryState = {
  days: ["Day 1", "Day 2", "Day 3"],
  activities: [],
};

const itinerarySlice = createSlice({
  name: "itinerary",
  initialState,
  reducers: {
    activityAdded: {
      reducer(state, action: PayloadAction<Activity>) {
        state.activities.push(action.payload);
      },
      prepare({ destinationId, title, costRwf, dayId = "Day 1" }: NewActivity) {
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
    activityRemoved(state, action: PayloadAction<string>) {
      state.activities = state.activities.filter((a) => a.id !== action.payload);
    },
    activityNoteUpdated(state, action: PayloadAction<Pick<Activity, "id" | "note">>) {
      const { id, note } = action.payload;
      const found = state.activities.find((a) => a.id === id);
      if (found) found.note = note;
    },
    activityMovedToDay(state, action: PayloadAction<{ id: string; targetDayId: string }>) {
      const { id, targetDayId } = action.payload;
      const found = state.activities.find((a) => a.id === id);
      if (found) found.dayId = targetDayId;
    },
    activityReordered(state, action: PayloadAction<{ id: string; direction: "up" | "down" }>) {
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
      .addCase(sessionEnded, () => initialState);
  },
});

export const {
  activityAdded,
  activityRemoved,
  activityNoteUpdated,
  activityMovedToDay,
  activityReordered,
} = itinerarySlice.actions;

type WithItinerary = Pick<RootState, "itinerary">;

export const selectAllActivities = (state: WithItinerary) => state.itinerary.activities;
export const selectDays = (state: WithItinerary) => state.itinerary.days;

export const selectActivitiesForDay = createSelector(
  [selectAllActivities, (_state: WithItinerary, dayId: string) => dayId],
  (activities, dayId) => activities.filter((a) => a.dayId === dayId)
);

export default itinerarySlice.reducer;
