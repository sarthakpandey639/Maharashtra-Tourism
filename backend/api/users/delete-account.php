<?php

require_once __DIR__ . "/../../config/config.php";
require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../helpers/response.php";
require_once __DIR__ . "/../../helpers/input.php";
require_once __DIR__ . "/../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    errorResponse("Only POST requests are allowed.", 405);
}

$userId = requireAuth();

$data = getJsonInput();
requireFields($data, ["current_password"]);

$currentPassword = (string) $data["current_password"];

// Fetch user details.
$stmt = $pdo->prepare(
    "SELECT password, profile_image FROM users WHERE id = ? LIMIT 1"
);
$stmt->execute([$userId]);
$user = $stmt->fetch();

if (!$user || !password_verify($currentPassword, $user["password"])) {
    errorResponse("Current password is incorrect.", 401);
}

$profileImage = $user["profile_image"] ?? null;

try {

    $pdo->beginTransaction();

    // Get all booking IDs belonging to this user.
    $stmt = $pdo->prepare(
        "SELECT id FROM bookings WHERE user_id = ?"
    );
    $stmt->execute([$userId]);

    $bookingIds = array_map(
        "intval",
        $stmt->fetchAll(PDO::FETCH_COLUMN)
    );

    // Get all review IDs belonging to this user.
    $stmt = $pdo->prepare(
        "SELECT id FROM reviews WHERE user_id = ?"
    );
    $stmt->execute([$userId]);

    $reviewIds = array_map(
        "intval",
        $stmt->fetchAll(PDO::FETCH_COLUMN)
    );

    // Delete votes cast by this user and votes on their reviews.
    if (!empty($reviewIds)) {
        $placeholders = implode(",", array_fill(0, count($reviewIds), "?"));

        $stmt = $pdo->prepare(
            "DELETE FROM review_votes
             WHERE user_id = ?
             OR review_id IN ($placeholders)"
        );

        $stmt->execute(array_merge([$userId], $reviewIds));
    } else {
        $stmt = $pdo->prepare(
            "DELETE FROM review_votes WHERE user_id = ?"
        );
        $stmt->execute([$userId]);
    }

    // Delete the user's reviews.
    $stmt = $pdo->prepare(
        "DELETE FROM reviews WHERE user_id = ?"
    );
    $stmt->execute([$userId]);

    // Delete booking-related records.
    if (!empty($bookingIds)) {

        $placeholders = implode(",", array_fill(0, count($bookingIds), "?"));

        $bookingTables = [
            "booking_stops",
            "travel_notes",
            "checklist_items",
            "itinerary",
            "expenses"
        ];

        foreach ($bookingTables as $table) {

            $stmt = $pdo->prepare(
                "DELETE FROM `$table`
                 WHERE booking_id IN ($placeholders)"
            );

            $stmt->execute($bookingIds);
        }
    }

    // Delete any remaining records linked directly to the user.
    $directTables = [
        "travel_notes",
        "checklist_items",
        "favorites",
        "personal_notes",
        "user_preferences",
        "user_travel_planner"
    ];

    foreach ($directTables as $table) {

        $stmt = $pdo->prepare(
            "DELETE FROM `$table` WHERE user_id = ?"
        );

        $stmt->execute([$userId]);
    }

    // Get saved trip plan IDs.
    $stmt = $pdo->prepare(
        "SELECT id FROM saved_trip_plans WHERE user_id = ?"
    );
    $stmt->execute([$userId]);

    $tripPlanIds = array_map(
        "intval",
        $stmt->fetchAll(PDO::FETCH_COLUMN)
    );

    // Delete saved trip stops.
    if (!empty($tripPlanIds)) {

        $placeholders = implode(",", array_fill(0, count($tripPlanIds), "?"));

        $stmt = $pdo->prepare(
            "DELETE FROM saved_trip_stops
             WHERE trip_plan_id IN ($placeholders)"
        );

        $stmt->execute($tripPlanIds);
    }

    // Delete saved trip plans.
    $stmt = $pdo->prepare(
        "DELETE FROM saved_trip_plans WHERE user_id = ?"
    );
    $stmt->execute([$userId]);

    // Delete bookings.
    $stmt = $pdo->prepare(
        "DELETE FROM bookings WHERE user_id = ?"
    );
    $stmt->execute([$userId]);

    // Finally, delete the user.
    $stmt = $pdo->prepare(
        "DELETE FROM users WHERE id = ?"
    );
    $stmt->execute([$userId]);

    if ($stmt->rowCount() !== 1) {
        throw new Exception("Unable to delete user account.");
    }

    // Commit all database changes.
    $pdo->commit();

    // Remove only this user's uploaded profile image.
    if (
        is_string($profileImage) &&
        preg_match(
            '#^/vizitorz-api/uploads/profiles/user_' .
            preg_quote((string) $userId, '#') .
            '_[a-f0-9]+\.([a-z]+)$#i',
            $profileImage
        )
    ) {
        $uploadDirectory = realpath(
            __DIR__ . "/../../uploads/profiles"
        );

        $filePath = $uploadDirectory
            ? realpath($uploadDirectory . "/" . basename($profileImage))
            : false;

        if (
            $filePath !== false &&
            dirname($filePath) === $uploadDirectory &&
            is_file($filePath)
        ) {
            unlink($filePath);
        }
    }

    // Destroy the login session.
    $_SESSION = [];

    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();

        setcookie(
            session_name(),
            "",
            time() - 42000,
            $params["path"],
            $params["domain"],
            $params["secure"],
            $params["httponly"]
        );
    }

    session_destroy();

    successResponse("Your account and associated data have been permanently deleted.");

} catch (Throwable $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    errorResponse(
        "Account deletion failed. No database changes were committed.",
        500
    );
}

?>