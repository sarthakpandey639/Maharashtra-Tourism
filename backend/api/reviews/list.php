<?php

require_once __DIR__ . "/../../config/config.php";
require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../helpers/response.php";
require_once __DIR__ . "/../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    errorResponse("Method not allowed.", 405);
}

$targetType = trim($_GET["target_type"] ?? "");
$targetSlug = trim($_GET["target_slug"] ?? "");

if (!in_array($targetType, ["destination", "experience"], true)) {
    errorResponse("Invalid review target type.", 422);
}

if ($targetSlug === "" || strlen($targetSlug) > 190) {
    errorResponse("Invalid review target.", 422);
}

$userId = currentUserId();

$stmt = $pdo->prepare("
    SELECT
        r.id,
        r.user_id,
        r.target_type,
        r.target_slug,
        r.rating,
        r.review_text,
        r.visit_month,
        r.travelled_with,
        r.created_at,
        r.updated_at,
        u.name AS user_name,
        u.profile_image AS user_avatar,

        (
            SELECT COUNT(*)
            FROM review_votes rv
            WHERE rv.review_id = r.id
        ) AS helpful_count,

        (
            SELECT COUNT(*)
            FROM review_votes rv
            WHERE rv.review_id = r.id
              AND rv.user_id = ?
        ) AS has_voted

    FROM reviews r
    INNER JOIN users u ON u.id = r.user_id

    WHERE r.target_type = ?
      AND r.target_slug = ?

    ORDER BY r.created_at DESC
");

$stmt->execute([
    $userId ?? 0,
    $targetType,
    $targetSlug
]);

$reviews = [];

foreach ($stmt->fetchAll() as $review) {
    $reviews[] = [
        "id" => (string) $review["id"],
        "userId" => (string) $review["user_id"],
        "targetType" => $review["target_type"],
        "targetSlug" => $review["target_slug"],
        "userName" => $review["user_name"],
        "userAvatar" => $review["user_avatar"] ?? "",
        "rating" => (int) $review["rating"],
        "text" => $review["review_text"] ?? "",
        "visitMonth" => $review["visit_month"],
        "travelledWith" => $review["travelled_with"],
        "createdAt" => $review["created_at"],
        "updatedAt" => $review["updated_at"],
        "helpfulCount" => (int) $review["helpful_count"],
        "hasVoted" => (bool) $review["has_voted"]
    ];
}

successResponse("Reviews loaded successfully.", [
    "reviews" => $reviews,
    "total" => count($reviews)
]);

?>