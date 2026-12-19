<?php

require_once __DIR__ . "/../../config/config.php";
require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../helpers/response.php";
require_once __DIR__ . "/../../helpers/input.php";
require_once __DIR__ . "/../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "DELETE") {
    errorResponse("Method not allowed.", 405);
}

$userId = requireAuth();
$data = getJsonInput();

requireFields($data, ["id"]);

$reviewId = filter_var($data["id"], FILTER_VALIDATE_INT);

if (!$reviewId || $reviewId < 1) {
    errorResponse("Invalid review ID.", 422);
}

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare("
        SELECT id
        FROM reviews
        WHERE id = ? AND user_id = ?
        LIMIT 1
    ");

    $stmt->execute([$reviewId, $userId]);

    if (!$stmt->fetch()) {
        $pdo->rollBack();
        errorResponse("Review not found or you cannot delete it.", 404);
    }

    $voteStmt = $pdo->prepare("
        DELETE FROM review_votes
        WHERE review_id = ?
    ");

    $voteStmt->execute([$reviewId]);

    $deleteStmt = $pdo->prepare("
        DELETE FROM reviews
        WHERE id = ? AND user_id = ?
    ");

    $deleteStmt->execute([$reviewId, $userId]);

    $pdo->commit();

    successResponse("Review deleted successfully.");

} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    errorResponse("Unable to delete review. Please try again.", 500);
}

?>
