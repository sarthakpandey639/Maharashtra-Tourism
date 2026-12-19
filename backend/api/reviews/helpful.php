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

requireFields($data, ["review_id"]);

$reviewId = filter_var($data["review_id"], FILTER_VALIDATE_INT);

if (!$reviewId || $reviewId < 1) {
    errorResponse("Invalid review ID.", 422);
}

try {
    $pdo->beginTransaction();

    $reviewStmt = $pdo->prepare("
        SELECT user_id
        FROM reviews
        WHERE id = ?
        FOR UPDATE
    ");

    $reviewStmt->execute([$reviewId]);
    $review = $reviewStmt->fetch();

    if (!$review) {
        $pdo->rollBack();
        errorResponse("Review not found.", 404);
    }

    if ((int) $review["user_id"] === $userId) {
        $pdo->rollBack();
        errorResponse("You cannot vote on your own review.", 422);
    }

    $voteStmt = $pdo->prepare("
        SELECT id
        FROM review_votes
        WHERE review_id = ?
          AND user_id = ?
        LIMIT 1
    ");

    $voteStmt->execute([$reviewId, $userId]);
    $existingVote = $voteStmt->fetch();

    if ($existingVote) {
        $deleteStmt = $pdo->prepare("
            DELETE FROM review_votes
            WHERE review_id = ?
              AND user_id = ?
        ");

        $deleteStmt->execute([$reviewId, $userId]);
        $voted = false;

    } else {
        $insertStmt = $pdo->prepare("
            INSERT INTO review_votes (review_id, user_id)
            VALUES (?, ?)
        ");

        $insertStmt->execute([$reviewId, $userId]);
        $voted = true;
    }

    $countStmt = $pdo->prepare("
        SELECT COUNT(*)
        FROM review_votes
        WHERE review_id = ?
    ");

    $countStmt->execute([$reviewId]);
    $helpfulCount = (int) $countStmt->fetchColumn();

    $pdo->commit();

    successResponse("Helpful vote updated successfully.", [
        "reviewId" => (string) $reviewId,
        "hasVoted" => $voted,
        "helpfulCount" => $helpfulCount
    ]);

} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    errorResponse("Unable to update helpful vote. Please try again.", 500);
}

?>