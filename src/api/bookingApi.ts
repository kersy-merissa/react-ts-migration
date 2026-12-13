import type { Confirmation } from "../types";

type Receipt = Pick<Confirmation, "reference" | "timestamp">;

// Generic: whatever you send comes back with a reference and a timestamp
export async function submitBooking<T extends object>(payload: T): Promise<Receipt & T> {
  if (!payload || typeof payload !== "object") {
    throw new TypeError("Invalid payload provided for booking submission.");
  }

  const delay = Math.floor(500 + Math.random() * 1000);
  await new Promise((resolve) => setTimeout(resolve, delay));

  if (Math.random() < 0.2) {
    throw new Error("The booking service is currently busy. Please try again.");
  }

  const randomRef = Math.random().toString(36).substring(2, 8).toUpperCase();
  return {
    reference: `RWX-${randomRef}`,
    timestamp: new Date().toISOString(),
    ...payload,
  };
}
