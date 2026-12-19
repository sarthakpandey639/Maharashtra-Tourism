<?php

require_once __DIR__ . "/../../config/config.php";
require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../helpers/response.php";
require_once __DIR__ . "/../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    errorResponse("Method not allowed.", 405);
}

$userId = requireAuth();

$bookingId = filter_input(INPUT_GET, "booking_id", FILTER_VALIDATE_INT);

if (!$bookingId || $bookingId <= 0) {
    errorResponse("Valid booking ID is required.", 422);
}

// Verify booking ownership.
$bookingStmt = $pdo->prepare(
    "SELECT id FROM bookings
     WHERE id = ? AND user_id = ?
     LIMIT 1"
);

$bookingStmt->execute([$bookingId, $userId]);

if (!$bookingStmt->fetch()) {
    errorResponse("Booking not found.", 404);
}

// Load checklist.
$checklistStmt = $pdo->prepare(
    "SELECT id, item_text, is_completed, sort_order
     FROM checklist_items
     WHERE booking_id = ? AND user_id = ?
     ORDER BY sort_order ASC, id ASC"
);

$checklistStmt->execute([$bookingId, $userId]);

$checklist = array_map(function ($item) {
    return [
        "id" => (int) $item["id"],
        "text" => $item["item_text"],
        "done" => (bool) $item["is_completed"]
    ];
}, $checklistStmt->fetchAll());

// Load itinerary.
$itineraryStmt = $pdo->prepare(
    "SELECT id, title, description, activity_date, activity_time
     FROM itinerary
     WHERE booking_id = ?
     ORDER BY activity_date ASC, activity_time ASC, id ASC"
);

$itineraryStmt->execute([$bookingId]);

$itinerary = array_map(function ($item) {
    return [
        "id" => (int) $item["id"],
        "activity" => $item["title"],
        "description" => $item["description"],
        "date" => $item["activity_date"],
        "time" => $item["activity_time"]
    ];
}, $itineraryStmt->fetchAll());

// Load expenses.
$expensesStmt = $pdo->prepare(
    "SELECT id, category, description, amount, expense_date
     FROM expenses
     WHERE booking_id = ?
     ORDER BY expense_date DESC, id DESC"
);

$expensesStmt->execute([$bookingId]);

$expenses = array_map(function ($item) {
    return [
        "id" => (int) $item["id"],
        "name" => $item["description"] ?: $item["category"],
        "category" => $item["category"],
        "amount" => (float) $item["amount"],
        "date" => $item["expense_date"]
    ];
}, $expensesStmt->fetchAll());

successResponse("Destination planner loaded successfully.", [
    "checklist" => $checklist,
    "itinerary" => $itinerary,
    "expenses" => $expenses
]);