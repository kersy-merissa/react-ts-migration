import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { submitBooking } from "../../api/bookingApi";
import { sessionEnded } from "../../app/actions";
import type { BookingState, CheckoutStep, Confirmation, RootState, Traveller } from "../../types";

export const bookingSubmitted = createAsyncThunk<
  Confirmation,
  void,
  { state: RootState; rejectValue: string }
>("booking/submitted", async (_, { getState, rejectWithValue }) => {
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
});

const initialState: BookingState = {
  step: 1, // 1: Traveller details, 2: Review, 3: Confirm
  traveller: { fullName: "", email: "", phone: "" },
  status: "idle",
  error: null,
  confirmation: null,
};

const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    travellerDetailsSaved(state, action: PayloadAction<Traveller>) {
      state.traveller = action.payload;
      state.step = 2;
    },
    checkoutStepChanged(state, action: PayloadAction<CheckoutStep>) {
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
      .addCase(sessionEnded, () => initialState);
  },
});

export const { travellerDetailsSaved, checkoutStepChanged, bookingReset } = bookingSlice.actions;

export const selectBooking = (state: Pick<RootState, "booking">) => state.booking;

export default bookingSlice.reducer;
