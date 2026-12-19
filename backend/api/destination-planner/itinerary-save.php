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

requireFields($data, ["booking_id", "itinerary"]);

$bookingId = filter_var($data["booking_id"], FILTER_VALIDATE_INT);
$itinerary = $data["itinerary"];

if (!$bookingId || $bookingId <= 0 || !is_array($itinerary)) {
    errorResponse("Invalid booking or itinerary data.", 422);
}

if (count($itinerary) > 500) {
    errorResponse("Too many itinerary items.", 422);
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
        "DELETE FROM itinerary
         WHERE booking_id = ?"
    );

    $deleteStmt->execute([$bookingId]);

    $insertStmt = $pdo->prepare(
        "INSERT INTO itinerary
            (booking_id, title, description, activity_date, activity_time)
         VALUES (?, ?, ?, ?, ?)"
    );

    foreach ($itinerary as $item) {
        if (!is_array($item)) {
            throw new InvalidArgumentException("Invalid itinerary item.");
        }

        $title = trim((string) ($item["activity"] ?? ""));
        $description = trim((string) ($item["description"] ?? ""));
        $date = $item["date"] ?? null;
        $time = $item["time"] ?? null;

        if ($title === "" || mb_strlen($title) > 255) {
            throw new InvalidArgumentException("Itinerary activity title is invalid.");
        }

        if ($description !== "" && mb_strlen($description) > 65535) {
            throw new InvalidArgumentException("Itinerary description is too long.");
        }

        if ($date !== null && $date !== "") {
            $parsedDate = DateTime::createFromFormat("!Y-m-d", $date);

            if (!$parsedDate || $parsedDate->format("Y-m-d") !== $date) {
                throw new InvalidArgumentException("Invalid itinerary date.");
            }
        } else {
            $date = null;
        }

        if ($time !== null && $time !== "") {
            $parsedTime = DateTime::createFromFormat("!H:i", $time);

            if (!$parsedTime || $parsedTime->format("H:i") !== $time) {
                throw new InvalidArgumentException("Invalid itinerary time.");
            }

            $time .= ":00";
        } else {
            $time = null;
        }

        $insertStmt->execute([
            $bookingId,
            $title,
            $description !== "" ? $description : null,
            $date,
            $time
        ]);
    }

    $pdo->commit();

    successResponse("Destination itinerary saved successfully.", [
        "total" => count($itinerary)
    ]);

} catch (Throwable $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    if ($error instanceof InvalidArgumentException) {
        errorResponse($error->getMessage(), 422);
    }

    errorResponse("Unable to save destination itinerary.", 500);
}