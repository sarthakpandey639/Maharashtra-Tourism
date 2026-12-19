<?php

require_once __DIR__ . "/../../../config/config.php";
require_once __DIR__ . "/../../../config/database.php";
require_once __DIR__ . "/../../../helpers/response.php";
require_once __DIR__ . "/../../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    errorResponse("Method not allowed.", 405);
}

$userId = requireAuth();

$stmt = $pdo->prepare(
    "SELECT id, title, content, created_at, updated_at
     FROM personal_notes
     WHERE user_id = ?
     ORDER BY updated_at DESC"
);

$stmt->execute([$userId]);

$notes = $stmt->fetchAll();

successResponse("Personal notes loaded successfully.", [
    "notes" => $notes,
    "total" => count($notes)
]);