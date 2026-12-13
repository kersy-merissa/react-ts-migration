import { useState, type SubmitEvent } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  selectBooking,
  travellerDetailsSaved,
  checkoutStepChanged,
  bookingSubmitted,
  bookingReset,
} from "./bookingSlice";
import { selectAllActivities } from "../itinerary/itinerarySlice";
import { selectTotalSpent } from "../budget/budgetSlice";
import { usePreferences } from "../../context/PreferencesContext";

export default function CheckoutSection() {
  const dispatch = useAppDispatch();
  const booking = useAppSelector(selectBooking);
  const activities = useAppSelector(selectAllActivities);
  const totalSpent = useAppSelector(selectTotalSpent);
  const { formatMoney } = usePreferences();

  const [fullName, setFullName] = useState(booking.traveller.fullName);
  const [email, setEmail] = useState(booking.traveller.email);
  const [phone, setPhone] = useState(booking.traveller.phone);

  const handleStep1Submit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    dispatch(travellerDetailsSaved({ fullName, email, phone }));
  };

  return (
    <section
      aria-labelledby="checkout-heading"
      className="rounded-lg border p-4 bg-white dark:bg-slate-800 dark:border-slate-700 space-y-4"
    >
      <h2 id="checkout-heading" className="text-xl font-bold">
        4. Checkout & Booking (Step {booking.step} of 3)
      </h2>

      <div aria-live="polite" className="text-sm font-medium">
        {booking.status === "submitting" && (
          <p className="text-amber-600">Submitting your booking request...</p>
        )}
        {booking.status === "failed" && (
          <p className="text-red-600">Booking failed: {booking.error}</p>
        )}
      </div>

      {booking.step === 1 && (
        <form onSubmit={handleStep1Submit} className="space-y-3 max-w-md">
          <div>
            <label htmlFor="traveller-name" className="block text-sm font-medium mb-1">
              Full Name
            </label>
            <input
              id="traveller-name"
              required
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm dark:bg-slate-700 dark:border-slate-600"
            />
          </div>

          <div>
            <label htmlFor="traveller-email" className="block text-sm font-medium mb-1">
              Email Address
            </label>
            <input
              id="traveller-email"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm dark:bg-slate-700 dark:border-slate-600"
            />
          </div>

          <div>
            <label htmlFor="traveller-phone" className="block text-sm font-medium mb-1">
              Phone Number
            </label>
            <input
              id="traveller-phone"
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded border px-3 py-2 text-sm dark:bg-slate-700 dark:border-slate-600"
            />
          </div>

          <button
            type="submit"
            className="rounded bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Continue to Review →
          </button>
        </form>
      )}

      {booking.step === 2 && (
        <div className="space-y-3">
          <div className="rounded bg-slate-100 p-3 text-sm dark:bg-slate-700 space-y-1">
            <p>
              <strong>Traveller:</strong> {booking.traveller.fullName} ({booking.traveller.email})
            </p>
            <p>
              <strong>Planned Activities:</strong> {activities.length}
            </p>
            <p>
              <strong>Total Cost:</strong> {formatMoney(totalSpent)}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => dispatch(checkoutStepChanged(1))}
              className="rounded border px-4 py-2 text-sm"
            >
              ← Back
            </button>
            <button
              type="button"
              disabled={booking.status === "submitting"}
              onClick={() => dispatch(bookingSubmitted())}
              className="rounded bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {booking.status === "submitting"
                ? "Processing..."
                : booking.status === "failed"
                  ? "Retry booking"
                  : "Confirm & Pay"}
            </button>
          </div>
        </div>
      )}

      {booking.step === 3 && booking.confirmation && (
        <div className="rounded bg-emerald-50 border border-emerald-400 p-4 text-emerald-900 space-y-2">
          <p className="font-bold text-base">Booking Confirmed!</p>
          <p className="text-sm">
            Reference ID: <span className="font-mono font-bold">{booking.confirmation.reference}</span>
          </p>
          <p className="text-xs">Your itinerary has been cleared for your next trip.</p>
          <button
            type="button"
            onClick={() => dispatch(bookingReset())}
            className="rounded bg-emerald-700 px-3 py-1.5 text-xs text-white"
          >
            Plan Another Trip
          </button>
        </div>
      )}
    </section>
  );
}
