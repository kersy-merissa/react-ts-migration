export interface Destination {
  id: string;
  name: string;
  region: string;
  type: string;
  costRwf: number;
  flag?: string;
}

export interface Activity {
  id: string;
  destinationId: string;
  title: string;
  costRwf: number;
  dayId: string;
  note: string;
  createdAt: string;
}

// Utility type: only the fields needed to create an activity
export type NewActivity = Pick<Activity, "destinationId" | "title" | "costRwf"> &
  Partial<Pick<Activity, "dayId">>;

export interface Traveller {
  fullName: string;
  email: string;
  phone: string;
}

export interface BookingRequest {
  traveller: Traveller;
  activities: Activity[];
}

export interface Confirmation extends BookingRequest {
  reference: string;
  timestamp: string;
}

export type CheckoutStep = 1 | 2 | 3;
export type BookingStatus = "idle" | "submitting" | "succeeded" | "failed";

export interface ItineraryState {
  days: string[];
  activities: Activity[];
}

export interface BudgetState {
  totalBudgetRwf: number;
}

export interface BookingState {
  step: CheckoutStep;
  traveller: Traveller;
  status: BookingStatus;
  error: string | null;
  confirmation: Confirmation | null;
}

export interface RootState {
  itinerary: ItineraryState;
  budget: BudgetState;
  booking: BookingState;
}

export interface User {
  name: string;
  email: string;
}

export type Theme = "light" | "dark";
export type Currency = "RWF" | "USD";

export interface Preferences {
  theme: Theme;
  currency: Currency;
}
