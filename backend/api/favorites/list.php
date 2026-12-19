<?php

require_once __DIR__ . "/../../config/config.php";
require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../helpers/response.php";
require_once __DIR__ . "/../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    errorResponse("Method not allowed.", 405);
}

$userId = requireAuth();

$stmt = $pdo->prepare(
    "SELECT destination_slug
     FROM favorites
     WHERE user_id = ?
     ORDER BY created_at DESC"
);

$stmt->execute([$userId]);

$favorites = $stmt->fetchAll();

$bookmarks = array_column($favorites, "destination_slug");

successResponse("Favorites retrieved successfully.", [
    "bookmarks" => $bookmarks,
    "total" => count($bookmarks)
]);

?>