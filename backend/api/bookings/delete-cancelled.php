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

$bookingReference = trim((string) $data["booking_id"]);

try {
    $pdo->beginTransaction();

    $check = $pdo->prepare(
        "SELECT id
         FROM bookings
         WHERE booking_reference = ?
           AND user_id = ?
           AND status = 'cancelled'
         LIMIT 1"
    );

    $check->execute([$bookingReference, $userId]);
    $booking = $check->fetch();

    if (!$booking) {
        $pdo->rollBack();
        errorResponse("Cancelled booking not found.", 404);
    }

    $deleteStops = $pdo->prepare(
        "DELETE FROM booking_stops WHERE booking_id = ?"
    );
    $deleteStops->execute([$booking["id"]]);

    $deleteBooking = $pdo->prepare(
        "DELETE FROM bookings
         WHERE id = ?
           AND user_id = ?
           AND status = 'cancelled'"
    );

    $deleteBooking->execute([$booking["id"], $userId]);

    $pdo->commit();

    successResponse("Cancelled booking deleted successfully.", [
        "booking_id" => $bookingReference
    ]);

} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    errorResponse("Unable to delete cancelled booking.", 500);
}
?>