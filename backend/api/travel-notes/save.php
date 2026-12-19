<?php

require_once __DIR__ . "/../../config/config.php";
require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../helpers/response.php";
require_once __DIR__ . "/../../helpers/input.php";
require_once __DIR__ . "/../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    errorResponse("Method not allowed.", 405);
}

$userId = requireAuth();

$data = getJsonInput();

requireFields($data, ["booking_id", "title", "content"]);

$bookingId = filter_var(
    $data["booking_id"],
    FILTER_VALIDATE_INT
);

$title = cleanString($data["title"]);
$content = (string) $data["content"];

if (!$bookingId || $bookingId <= 0) {
    errorResponse("Invalid booking ID.", 422);
}

if ($title === "" || mb_strlen($title) > 255) {
    errorResponse("Title is required and cannot exceed 255 characters.", 422);
}

if (mb_strlen($content) > 100000) {
    errorResponse("Travel note content is too long.", 422);
}

// Verify that this booking belongs to the logged-in user.
$bookingStmt = $pdo->prepare(
    "SELECT id
     FROM bookings
     WHERE id = ? AND user_id = ?
     LIMIT 1"
);

$bookingStmt->execute([$bookingId, $userId]);

if (!$bookingStmt->fetch()) {
    errorResponse("Booking not found.", 404);
}

// Insert a new note or update the existing note for this booking.
$stmt = $pdo->prepare(
    "INSERT INTO travel_notes
        (user_id, booking_id, title, content)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
        title = VALUES(title),
        content = VALUES(content)"
);

$stmt->execute([
    $userId,
    $bookingId,
    $title,
    $content
]);

successResponse("Travel note saved successfully.", [
    "bookingId" => $bookingId,
    "title" => $title,
    "content" => $content
]);