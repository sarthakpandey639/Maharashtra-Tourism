export const BOOKINGS_KEY = "vizitorz_bookings";

export function getAllBookings() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(BOOKINGS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function getUserBookings(userEmail) {
  if (!userEmail) return [];

  const normalizedEmail = userEmail.trim().toLowerCase();

  return getAllBookings().filter(
    (booking) =>
      String(booking.userEmail || "").trim().toLowerCase() ===
      normalizedEmail
  );
}

export function saveBooking(newBooking) {
  const existing = getAllBookings();
  const updated = [newBooking, ...existing];
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(updated));
  return updated;
}

export function cancelBookingById(bookingId, reason = "") {
  const updated = getAllBookings().map((b) =>
    b.id === bookingId
      ? {
          ...b,
          status: "cancelled",
          cancelledAt: new Date().toISOString(),
          cancelReason: reason.trim(),
        }
      : b
  );
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteCancelledUserBooking(userEmail, bookingId){
  if(!userEmail || bookingId == null) return false;
  const normalizedEmail = userEmail.trim().toLowerCase();
  const bookings = getAllBookings();

  const bookingIndex = bookings.findIndex(
    (booking) =>
      String(booking.id) === String(bookingId) &&
    String(booking.userEmail || "").trim().toLowerCase() ===
    normalizedEmail && String(booking.status || "").toLowerCase() === "cancelled"
  );


  if(bookingIndex === -1) return false;

  bookings.splice(bookingIndex,1);

  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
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
    return b.travelDate === travelDate && existingTime === normalizedTime;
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