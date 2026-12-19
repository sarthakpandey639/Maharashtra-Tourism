<?php

require_once __DIR__ . "/../../config/config.php";
require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../helpers/response.php";
require_once __DIR__ . "/../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    errorResponse("Method not allowed.", 405);
}

$userId = requireAuth();

$stmt = $pdo->prepare("
    SELECT
        r.id,
        r.target_type,
        r.target_slug,
        r.rating,
        r.review_text,
        r.visit_month,
        r.travelled_with,
        r.created_at,
        r.updated_at,
        (
            SELECT COUNT(*)
            FROM review_votes rv
            WHERE rv.review_id = r.id
        ) AS helpful_count

    FROM reviews r

    WHERE r.user_id = ?

    ORDER BY r.created_at DESC
");

$stmt->execute([$userId]);

$reviews = [];

foreach ($stmt->fetchAll() as $review) {
    $reviews[] = [
        "id" => (string) $review["id"],
        "targetType" => $review["target_type"],
        "targetSlug" => $review["target_slug"],
        "rating" => (int) $review["rating"],
        "text" => $review["review_text"] ?? "",
        "visitMonth" => $review["visit_month"],
        "travelledWith" => $review["travelled_with"],
        "createdAt" => $review["created_at"],
        "updatedAt" => $review["updated_at"],
        "helpfulCount" => (int) $review["helpful_count"]
    ];
}

successResponse("Your reviews loaded successfully.", [
    "reviews" => $reviews,
    "total" => count($reviews)
]);

?>