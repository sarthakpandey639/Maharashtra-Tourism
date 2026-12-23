import { API_ROOT } from "./apiConfig";

export async function createHotelBooking(payload) {
  const res = await fetch(`${API_ROOT}/hotel-bookings/create.php`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await res.json();
  if (!res.ok || !result.success) {
    throw new Error(result.message || "Unable to book hotel.");
  }
  return result.data;
}

export async function getUserHotelBookings() {
  const res = await fetch(`${API_ROOT}/hotel-bookings/list.php`, {
    method: "GET",
    credentials: "include",
  });
  const result = await res.json();
  if (!res.ok || !result.success) {
    throw new Error(result.message || "Unable to load hotel bookings.");
  }
  return result.data?.bookings || [];
}

export async function getHotelBookingByRef(ref) {
  const res = await fetch(
    `${API_ROOT}/hotel-bookings/get.php?ref=${encodeURIComponent(ref)}`,
    { method: "GET", credentials: "include" }
  );
  const result = await res.json();
  if (!res.ok || !result.success) {
    throw new Error(result.message || "Hotel booking not found.");
  }
  return result.data?.booking || null;
}
