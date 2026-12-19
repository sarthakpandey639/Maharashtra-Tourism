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

requireFields($data, ["booking_id", "expenses"]);

$bookingId = filter_var($data["booking_id"], FILTER_VALIDATE_INT);
$expenses = $data["expenses"];

if (!$bookingId || $bookingId <= 0 || !is_array($expenses)) {
    errorResponse("Invalid booking or expenses data.", 422);
}

if (count($expenses) > 500) {
    errorResponse("Too many expense items.", 422);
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
        "DELETE FROM expenses
         WHERE booking_id = ?"
    );

    $deleteStmt->execute([$bookingId]);

    $insertStmt = $pdo->prepare(
        "INSERT INTO expenses
            (booking_id, category, description, amount, expense_date)
         VALUES (?, ?, ?, ?, ?)"
    );

    foreach ($expenses as $item) {
        if (!is_array($item)) {
            throw new InvalidArgumentException("Invalid expense item.");
        }

        $category = trim((string) ($item["category"] ?? "General"));
        $description = trim((string) ($item["name"] ?? ""));
        $amount = $item["amount"] ?? null;
        $date = $item["date"] ?? null;

        if ($category === "" || mb_strlen($category) > 100) {
            throw new InvalidArgumentException("Invalid expense category.");
        }

        if ($description !== "" && mb_strlen($description) > 255) {
            throw new InvalidArgumentException("Expense description is too long.");
        }

        if (!is_numeric($amount) || !is_finite((float) $amount) || (float) $amount <= 0) {
            throw new InvalidArgumentException("Expense amount must be greater than zero.");
        }

        if ((float) $amount > 9999999999.99) {
            throw new InvalidArgumentException("Expense amount is too large.");
        }

        if ($date !== null && $date !== "") {
            $parsedDate = DateTime::createFromFormat("!Y-m-d", $date);

            if (!$parsedDate || $parsedDate->format("Y-m-d") !== $date) {
                throw new InvalidArgumentException("Invalid expense date.");
            }
        } else {
            $date = null;
        }

        $insertStmt->execute([
            $bookingId,
            $category,
            $description !== "" ? $description : null,
            number_format((float) $amount, 2, ".", ""),
            $date
        ]);
    }

    $pdo->commit();

    successResponse("Destination expenses saved successfully.", [
        "total" => count($expenses)
    ]);

} catch (Throwable $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    if ($error instanceof InvalidArgumentException) {
        errorResponse($error->getMessage(), 422);
    }

    errorResponse("Unable to save destination expenses.", 500);
}