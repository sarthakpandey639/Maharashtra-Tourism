<?php

require_once __DIR__ . "/../../../config/config.php";
require_once __DIR__ . "/../../../config/database.php";
require_once __DIR__ . "/../../../helpers/response.php";
require_once __DIR__ . "/../../../helpers/input.php";
require_once __DIR__ . "/../../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    errorResponse("Method not allowed.", 405);
}

$userId = requireAuth();

$data = getJsonInput();

requireFields($data, ["title", "content"]);

$title = cleanString($data["title"]);
$content = cleanString($data["content"]);

if (mb_strlen($title) > 255) {
    errorResponse("Note title cannot exceed 255 characters.", 422);
}

if (mb_strlen($content) > 50000) {
    errorResponse("Note content is too long.", 422);
}

$stmt = $pdo->prepare(
    "INSERT INTO personal_notes (user_id, title, content)
     VALUES (?, ?, ?)"
);

$stmt->execute([$userId, $title, $content]);

$noteId = (int) $pdo->lastInsertId();

successResponse("Personal note created successfully.", [
    "id" => $noteId,
    "title" => $title,
    "content" => $content
]);