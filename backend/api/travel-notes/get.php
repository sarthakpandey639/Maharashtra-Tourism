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

$stmt = $pdo->prepare(
    "SELECT
        b.id AS booking_id,
        tn.id AS note_id,
        tn.title,
        tn.content,
        tn.created_at,
        tn.updated_at
     FROM bookings b
     LEFT JOIN travel_notes tn
        ON tn.booking_id = b.id
        AND tn.user_id = b.user_id
     WHERE b.id = ?
       AND b.user_id = ?
     LIMIT 1"
);

$stmt->execute([$bookingId, $userId]);

$result = $stmt->fetch();

if (!$result) {
    errorResponse("Booking not found.", 404);
}

$note = null;

if ($result["note_id"] !== null) {
    $note = [
        "id" => (int) $result["note_id"],
        "bookingId" => (int) $result["booking_id"],
        "title" => $result["title"],
        "content" => $result["content"] ?? "",
        "createdAt" => $result["created_at"],
        "updatedAt" => $result["updated_at"]
    ];
}

successResponse("Travel note loaded successfully.", [
    "note" => $note
]);