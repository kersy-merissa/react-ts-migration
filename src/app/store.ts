import { configureStore } from "@reduxjs/toolkit";
import itineraryReducer from "../features/itinerary/itinerarySlice";
import budgetReducer from "../features/budget/budgetSlice";
import bookingReducer from "../features/booking/bookingSlice";

const STORAGE_KEY = "rwanda_explorer_state_v1";

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    return {
      itinerary: parsed.itinerary,
      budget: parsed.budget,
    };
  } catch {
    return undefined;
  }
}

export const store = configureStore({
  reducer: {
    itinerary: itineraryReducer,
    budget: budgetReducer,
    booking: bookingReducer,
  },
  preloadedState: loadPersistedState(),
});
export type AppDispatch = typeof store.dispatch;

let throttleTimer: ReturnType<typeof setTimeout> | null = null;
store.subscribe(() => {
  if (throttleTimer) return;
  throttleTimer = setTimeout(() => {
    const state = store.getState();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        itinerary: state.itinerary,
        budget: state.budget,
      })
    );
    throttleTimer = null;
  }, 500);
});