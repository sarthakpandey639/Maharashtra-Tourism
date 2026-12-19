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

requireFields($data, ["booking_id", "checklist"]);

$bookingId = filter_var($data["booking_id"], FILTER_VALIDATE_INT);
$checklist = $data["checklist"];

if (!$bookingId || $bookingId <= 0 || !is_array($checklist)) {
    errorResponse("Invalid booking or checklist data.", 422);
}

if (count($checklist) > 500) {
    errorResponse("Too many checklist items.", 422);
}

$bookingStmt = $pdo->prepare(
    "SELECT id FROM bookings
     WHERE id = ? AND user_id = ?
     LIMIT 1"
);

$bookingStmt->execute([$bookingId, $userId]);

if (!$bookingStmt->fetch()) {
    errorResponse("Booking not found.", 404);
}

try {
    $pdo->beginTransaction();

    $deleteStmt = $pdo->prepare(
        "DELETE FROM checklist_items
         WHERE booking_id = ? AND user_id = ?"
    );

    $deleteStmt->execute([$bookingId, $userId]);

    $insertStmt = $pdo->prepare(
        "INSERT INTO checklist_items
            (booking_id, user_id, item_text, is_completed, sort_order)
         VALUES (?, ?, ?, ?, ?)"
    );

    foreach ($checklist as $index => $item) {
        if (!is_array($item)) {
            throw new InvalidArgumentException("Invalid checklist item.");
        }

        $text = trim((string) ($item["text"] ?? ""));

        if ($text === "" || mb_strlen($text) > 500) {
            throw new InvalidArgumentException("Checklist item text is invalid.");
        }

        $done = !empty($item["done"]) ? 1 : 0;

        $insertStmt->execute([
            $bookingId,
            $userId,
            $text,
            $done,
            $index
        ]);
    }

    $pdo->commit();

    successResponse("Destination checklist saved successfully.", [
        "total" => count($checklist)
    ]);

} catch (Throwable $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    if ($error instanceof InvalidArgumentException) {
        errorResponse($error->getMessage(), 422);
    }

    errorResponse("Unable to save destination checklist.", 500);
}