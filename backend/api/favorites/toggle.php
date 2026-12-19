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

requireFields($data, ["destination_slug"]);

$slug = trim($data["destination_slug"]);

if (strlen($slug) > 190) {
    errorResponse("Destination slug is too long.", 422);
}

try {
    $pdo->beginTransaction();

    $check = $pdo->prepare(
        "SELECT id
         FROM favorites
         WHERE user_id = ? AND destination_slug = ?
         LIMIT 1"
    );

    $check->execute([$userId, $slug]);

    $existing = $check->fetch();

    if ($existing) {
        $delete = $pdo->prepare(
            "DELETE FROM favorites
             WHERE user_id = ? AND destination_slug = ?"
        );

        $delete->execute([$userId, $slug]);

        $isFavorite = false;
        $message = "Destination removed from favorites.";
    } else {
        $insert = $pdo->prepare(
            "INSERT INTO favorites (user_id, destination_slug)
             VALUES (?, ?)"
        );

        $insert->execute([$userId, $slug]);

        $isFavorite = true;
        $message = "Destination added to favorites.";
    }

    $pdo->commit();

    successResponse($message, [
        "destination_slug" => $slug,
        "is_favorite" => $isFavorite
    ]);

} catch (Exception $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    errorResponse("Unable to update favorites.", 500);
}

?>