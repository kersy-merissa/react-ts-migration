import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { submitBooking } from "../../api/bookingApi";

export const bookingSubmitted = createAsyncThunk(
  "booking/submitted",
  async (_, { getState, rejectWithValue }) => {
    try {
      const { itinerary, booking } = getState();
      if (!itinerary?.activities?.length) {
        return rejectWithValue("Cannot submit an empty itinerary.");
      }
      if (!booking?.traveller?.email) {
        return rejectWithValue("Traveller details are incomplete.");
      }
      return await submitBooking({
        traveller: booking.traveller,
        activities: itinerary.activities,
      });
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "An unexpected error occurred."
      );
    }
  }
);

const initialState = {
  step: 1, // 1: Traveller details, 2: Review, 3: Confirm
  traveller: { fullName: "", email: "", phone: "" },
  status: "idle", // idle | submitting | succeeded | failed
  error: null,
  confirmation: null,
};

const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    travellerDetailsSaved(state, action) {
      state.traveller = action.payload;
      state.step = 2;
    },
    checkoutStepChanged(state, action) {
      state.step = action.payload;
    },
    bookingReset(state) {
      state.step = 1;
      state.status = "idle";
      state.error = null;
      state.confirmation = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bookingSubmitted.pending, (state) => {
        state.status = "submitting";
        state.error = null;
      })
      .addCase(bookingSubmitted.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.confirmation = action.payload;
        state.step = 3;
      })
      .addCase(bookingSubmitted.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Booking failed.";
      })
      .addCase("session/ended", () => initialState);
  },
});

export const { travellerDetailsSaved, checkoutStepChanged, bookingReset } = bookingSlice.actions;

export const selectBooking = (state) => state.booking;

export default bookingSlice.reducer;