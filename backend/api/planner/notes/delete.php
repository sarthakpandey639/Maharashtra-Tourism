<?php

require_once __DIR__ . "/../../../config/config.php";
require_once __DIR__ . "/../../../config/database.php";
require_once __DIR__ . "/../../../helpers/response.php";
require_once __DIR__ . "/../../../helpers/input.php";
require_once __DIR__ . "/../../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "DELETE") {
    errorResponse("Method not allowed.", 405);
}

$userId = requireAuth();

$data = getJsonInput();

requireFields($data, ["id"]);

$noteId = filter_var($data["id"], FILTER_VALIDATE_INT);

if (!$noteId || $noteId <= 0) {
    errorResponse("Invalid note ID.", 422);
}

$stmt = $pdo->prepare(
    "DELETE FROM personal_notes
     WHERE id = ? AND user_id = ?"
);

$stmt->execute([$noteId, $userId]);

if ($stmt->rowCount() === 0) {
    errorResponse("Personal note not found.", 404);
}

successResponse("Personal note deleted successfully.");