import { describe, it, expect } from "vitest";
import itineraryReducer, {
  activityAdded,
  activityRemoved,
  activityReordered,
  activityMovedToDay,
  activityNoteUpdated,
  selectActivitiesForDay,
} from "../features/itinerary/itinerarySlice";
import {
  selectTotalSpent,
  selectRemainingBudget,
  selectIsOverBudget,
} from "../features/budget/budgetSlice";
import { bookingSubmitted } from "../features/booking/bookingSlice";
import type { Activity, ItineraryState } from "../types";

// Utility type: give only the fields a test cares about
function makeActivity(fields: Partial<Activity>): Activity {
  return {
    id: "1",
    destinationId: "1",
    title: "A",
    costRwf: 0,
    dayId: "Day 1",
    note: "",
    createdAt: "",
    ...fields,
  };
}

describe("Rwanda Explorer Trips - Redux Reducers & Selectors", () => {
  it("1. itinerary reducer does not mutate previous state", () => {
    const prev: ItineraryState = { days: ["Day 1"], activities: [] };
    Object.freeze(prev.activities);
    Object.freeze(prev);
    const next = itineraryReducer(
      prev,
      activityAdded({ destinationId: "RWA", title: "Kigali Tour", costRwf: 50000 })
    );
    expect(next).not.toBe(prev);
    expect(prev.activities).toHaveLength(0);
    expect(next.activities).toHaveLength(1);
  });

  it("2. activityAdded generates unique IDs via prepare callback", () => {
    const a1 = activityAdded({ destinationId: "RWA", title: "Nyungwe", costRwf: 60000 });
    const a2 = activityAdded({ destinationId: "RWA", title: "Akagera", costRwf: 90000 });
    expect(a1.payload.id).toBeTruthy();
    expect(a1.payload.id).not.toBe(a2.payload.id);
  });

  it("3. activityReordered swaps items within the same day", () => {
    let state = itineraryReducer(
      undefined,
      activityAdded({ destinationId: "1", title: "First", costRwf: 10000, dayId: "Day 1" })
    );
    state = itineraryReducer(
      state,
      activityAdded({ destinationId: "2", title: "Second", costRwf: 20000, dayId: "Day 1" })
    );
    const secondId = state.activities[1].id;
    state = itineraryReducer(state, activityReordered({ id: secondId, direction: "up" }));
    expect(state.activities[0].title).toBe("Second");
  });

  it("4. activityMovedToDay moves an activity to another day", () => {
    let state = itineraryReducer(
      undefined,
      activityAdded({ destinationId: "1", title: "Rubavu", costRwf: 30000, dayId: "Day 1" })
    );
    const id = state.activities[0].id;
    state = itineraryReducer(state, activityMovedToDay({ id, targetDayId: "Day 3" }));
    expect(state.activities[0].dayId).toBe("Day 3");
  });

  it("5. activityNoteUpdated and activityRemoved update and delete items", () => {
    let state = itineraryReducer(
      undefined,
      activityAdded({ destinationId: "1", title: "Huye", costRwf: 25000 })
    );
    const id = state.activities[0].id;
    state = itineraryReducer(state, activityNoteUpdated({ id, note: "Visit Ethnographic Museum" }));
    expect(state.activities[0].note).toBe("Visit Ethnographic Museum");

    state = itineraryReducer(state, activityRemoved(id));
    expect(state.activities).toHaveLength(0);
  });

  it("6. selectIsOverBudget returns true when spent exceeds totalBudget", () => {
    const state = {
      budget: { totalBudgetRwf: 100000 },
      itinerary: {
        days: ["Day 1"],
        activities: [
          makeActivity({ id: "1", costRwf: 70000 }),
          makeActivity({ id: "2", costRwf: 50000 }),
        ],
      },
    };
    expect(selectTotalSpent(state)).toBe(120000);
    expect(selectRemainingBudget(state)).toBe(-20000);
    expect(selectIsOverBudget(state)).toBe(true);
  });

  it("7. selectActivitiesForDay returns only activities for requested day", () => {
    const state = {
      itinerary: {
        days: ["Day 1", "Day 2"],
        activities: [
          makeActivity({ id: "1", title: "A" }),
          makeActivity({ id: "2", title: "B", dayId: "Day 2" }),
        ],
      },
    };
    expect(selectActivitiesForDay(state, "Day 2")).toHaveLength(1);
  });

  it("8. extraReducers clear itinerary on bookingSubmitted.fulfilled and session/ended", () => {
    const initial = itineraryReducer(
      undefined,
      activityAdded({ destinationId: "1", title: "Musanze", costRwf: 80000 })
    );
    const afterBooking = itineraryReducer(initial, { type: bookingSubmitted.fulfilled.type });
    expect(afterBooking.activities).toHaveLength(0);

    const afterLogout = itineraryReducer(initial, { type: "session/ended" });
    expect(afterLogout.activities).toHaveLength(0);
  });
});
