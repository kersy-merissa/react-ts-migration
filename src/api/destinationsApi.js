export async function fetchDestinations() {
  const response = await fetch("/data/destinations.json");
  if (!response.ok) {
    throw new Error("Failed to load destinations from server.");
  }
  return response.json();
}
