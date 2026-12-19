const API_ROOT = "http://localhost/vizitorz-api/api";

export const BOOKINGS_KEY = "vizitorz_bookings";

export async function getAllBookings() {
  const response = await fetch(`${API_ROOT}/bookings/list.php`, {
    method: "GET",
    credentials: "include",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to load bookings.");
  }

  return result.data.bookings || [];
}

export async function getUserBookings() {
  return getAllBookings();
}

export async function saveBooking(newBooking) {
  const response = await fetch(`${API_ROOT}/bookings/create.php`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(newBooking),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to create booking.");
  }

  return {
    ...newBooking,
    id: result.data.bookingReference,
    databaseId: result.data.databaseId,
    status: result.data.status,
  };
}

export async function cancelBookingById(bookingId, reason = "") {
  const response = await fetch(`${API_ROOT}/bookings/cancel.php`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      booking_id: bookingId,
      reason,
    }),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to cancel booking.");
  }

  return result.data;
}

export async function deleteCancelledUserBooking(userEmail, bookingId) {
  if (!bookingId) return false;

  const response = await fetch(
    `${API_ROOT}/bookings/delete-cancelled.php`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        booking_id: bookingId,
      }),
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to delete booking.");
  }

  return true;
}

export function findConflictingBookings(
  bookings = [],
  { travelDate, travelTime = "07:00", excludeId = null } = {}
) {
  if (!travelDate || !Array.isArray(bookings)) return [];

  const normalizedTime = travelTime || "07:00";

  return bookings.filter((b) => {
    if (b.status === "cancelled") return false;
    if (excludeId && b.id === excludeId) return false;

    const existingTime = b.travelTime || "07:00";

    return (
      b.travelDate === travelDate &&
      existingTime === normalizedTime
    );
  });
}

export const findConflictBookings = findConflictingBookings;

export function getConflictMap(bookings = []) {
  const active = bookings.filter((b) => b.status !== "cancelled");
  const conflictMap = new Map();

  for (const trip of active) {
    const conflicts = findConflictingBookings(active, {
      travelDate: trip.travelDate,
      travelTime: trip.travelTime || "07:00",
      excludeId: trip.id,
    });

    if (conflicts.length > 0) {
      conflictMap.set(trip.id, conflicts);
    }
  }

  return conflictMap;
}