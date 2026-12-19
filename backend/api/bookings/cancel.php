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

requireFields($data, ["booking_id"]);

$bookingId = trim((string) $data["booking_id"]);
$reason = trim((string) ($data["reason"] ?? ""));

if (strlen($reason) > 500) {
    errorResponse("Cancellation reason is too long.", 422);
}

$stmt = $pdo->prepare(
    "UPDATE bookings
     SET status = 'cancelled',
         cancelled_at = NOW(),
         cancellation_reason = ?
     WHERE booking_reference = ?
       AND user_id = ?
       AND status != 'cancelled'"
);

$stmt->execute([
    $reason,
    $bookingId,
    $userId
]);

if ($stmt->rowCount() === 0) {
    errorResponse(
        "Booking not found or already cancelled.",
        404
    );
}

successResponse("Booking cancelled successfully.", [
    "booking_id" => $bookingId,
    "status" => "cancelled",
    "cancelled_at" => date("Y-m-d H:i:s"),
    "cancellation_reason" => $reason
]);
?>