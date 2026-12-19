const API_ROOT = "http://localhost/vizitorz-api/api";

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_ROOT}/${endpoint}`, {
    credentials: "include",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result.data;
}

// GENERAL PLANNER

export async function getGeneralPlanner() {
  return apiRequest("planner/get.php");
}

export async function saveGeneralPlanner(plannerData) {
  return apiRequest("planner/save.php", {
    method: "POST",
    body: JSON.stringify(plannerData),
  });
}

// GENERAL PERSONAL NOTES

export async function getPersonalNotes() {
  const result = await apiRequest("planner/notes/list.php");
  return result.notes || [];
}

export async function createPersonalNote(note) {
  return apiRequest("planner/notes/create.php", {
    method: "POST",
    body: JSON.stringify(note),
  });
}

export async function updatePersonalNote(note) {
  return apiRequest("planner/notes/update.php", {
    method: "PUT",
    body: JSON.stringify(note),
  });
}

export async function deletePersonalNote(id) {
  return apiRequest("planner/notes/delete.php", {
    method: "DELETE",
    body: JSON.stringify({ id }),
  });
}

// BOOKING-SPECIFIC TRAVEL NOTES

export async function getBookingTravelNote(bookingId) {
  return apiRequest(
    `travel-notes/get.php?booking_id=${encodeURIComponent(bookingId)}`
  );
}

export async function saveBookingTravelNote(note) {
  return apiRequest("travel-notes/save.php", {
    method: "POST",
    body: JSON.stringify(note),
  });
}

// BOOKING-SPECIFIC DESTINATION PLANNER

export async function getDestinationPlanner(bookingId) {
  return apiRequest(
    `destination-planner/get.php?booking_id=${encodeURIComponent(bookingId)}`
  );
}

export async function saveDestinationChecklist(bookingId, checklist) {
  return apiRequest("destination-planner/checklist-save.php", {
    method: "POST",
    body: JSON.stringify({
      booking_id: bookingId,
      checklist,
    }),
  });
}

export async function saveDestinationItinerary(bookingId, itinerary) {
  return apiRequest("destination-planner/itinerary-save.php", {
    method: "POST",
    body: JSON.stringify({
      booking_id: bookingId,
      itinerary,
    }),
  });
}

export async function saveDestinationExpenses(bookingId, expenses) {
  return apiRequest("destination-planner/expenses-save.php", {
    method: "POST",
    body: JSON.stringify({
      booking_id: bookingId,
      expenses,
    }),
  });
}