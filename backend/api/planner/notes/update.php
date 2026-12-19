<?php

require_once __DIR__ . "/../../../config/config.php";
require_once __DIR__ . "/../../../config/database.php";
require_once __DIR__ . "/../../../helpers/response.php";
require_once __DIR__ . "/../../../helpers/input.php";
require_once __DIR__ . "/../../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "PUT") {
    errorResponse("Method not allowed.", 405);
}

$userId = requireAuth();

$data = getJsonInput();

requireFields($data, ["id", "title", "content"]);

$noteId = filter_var($data["id"], FILTER_VALIDATE_INT);
$title = cleanString($data["title"]);
$content = cleanString($data["content"]);

if (!$noteId || $noteId <= 0) {
    errorResponse("Invalid note ID.", 422);
}

if ($title === "") {
    errorResponse("Note title cannot be empty.", 422);
}

if (mb_strlen($title) > 255) {
    errorResponse("Note title cannot exceed 255 characters.", 422);
}

if (mb_strlen($content) > 50000) {
    errorResponse("Note content is too long.", 422);
}

$stmt = $pdo->prepare(
    "UPDATE personal_notes
     SET title = ?, content = ?
     WHERE id = ? AND user_id = ?"
);

$stmt->execute([
    $title,
    $content,
    $noteId,
    $userId
]);

if ($stmt->rowCount() === 0) {
    $check = $pdo->prepare(
        "SELECT id FROM personal_notes
         WHERE id = ? AND user_id = ?
         LIMIT 1"
    );

    $check->execute([$noteId, $userId]);

    if (!$check->fetch()) {
        errorResponse("Personal note not found.", 404);
    }
}

successResponse("Personal note updated successfully.", [
    "id" => $noteId,
    "title" => $title,
    "content" => $content
]);