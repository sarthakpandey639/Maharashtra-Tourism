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

requireFields($data, [
    "target_type",
    "target_slug",
    "rating",
    "review_text",
    "visit_month",
    "travelled_with"
]);

$targetType = trim($data["target_type"]);
$targetSlug = trim($data["target_slug"]);
$rating = filter_var($data["rating"], FILTER_VALIDATE_INT);
$reviewText = trim($data["review_text"]);
$visitMonth = trim($data["visit_month"]);
$travelledWith = trim($data["travelled_with"]);

if (!in_array($targetType, ["destination", "experience"], true)) {
    errorResponse("Invalid review target.", 422);
}

if ($targetSlug === "" || strlen($targetSlug) > 190) {
    errorResponse("Invalid destination or experience.", 422);
}

if ($rating === false || $rating < 1 || $rating > 5) {
    errorResponse("Rating must be between 1 and 5.", 422);
}

if (strlen($reviewText) < 20 || strlen($reviewText) > 600) {
    errorResponse("Review must contain 20 to 600 characters.", 422);
}

if (!preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $visitMonth)) {
    errorResponse("Invalid visit month.", 422);
}

if ($visitMonth > date("Y-m")) {
    errorResponse("Visit month cannot be in the future.", 422);
}

$allowedOptions = ["Solo", "Family", "Friends", "Couple"];

if (!in_array($travelledWith, $allowedOptions, true)) {
    errorResponse("Invalid travel companion selection.", 422);
}

try {
    $stmt = $pdo->prepare("
        INSERT INTO reviews (
            user_id,
            destination_slug,
            target_type,
            target_slug,
            rating,
            review_text,
            visit_month,
            travelled_with
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)

        ON DUPLICATE KEY UPDATE
            destination_slug = VALUES(destination_slug),
            rating = VALUES(rating),
            review_text = VALUES(review_text),
            visit_month = VALUES(visit_month),
            travelled_with = VALUES(travelled_with),
            updated_at = CURRENT_TIMESTAMP
    ");

    $stmt->execute([
        $userId,
        $targetSlug,
        $targetType,
        $targetSlug,
        $rating,
        $reviewText,
        $visitMonth,
        $travelledWith
    ]);

    $findStmt = $pdo->prepare("
        SELECT id
        FROM reviews
        WHERE user_id = ?
          AND target_type = ?
          AND target_slug = ?
        LIMIT 1
    ");

    $findStmt->execute([
        $userId,
        $targetType,
        $targetSlug
    ]);

    $savedReview = $findStmt->fetch();

    successResponse("Review saved successfully.", [
        "id" => (string) $savedReview["id"],
        "targetType" => $targetType,
        "targetSlug" => $targetSlug,
        "rating" => $rating,
        "text" => $reviewText,
        "visitMonth" => $visitMonth,
        "travelledWith" => $travelledWith
    ]);

} catch (PDOException $e) {
    errorResponse("Unable to save review. Please try again.", 500);
}

?>