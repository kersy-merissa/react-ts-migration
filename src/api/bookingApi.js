export async function submitBooking(payload) {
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
