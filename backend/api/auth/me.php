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
    "SELECT
        id,
        name,
        email,
        phone,
        profile_image,
        banner_image,
        bio,
        home_city,
        preferred_transport,
        language,
        created_at
     FROM users
     WHERE id = ?
     LIMIT 1"
);

$stmt->execute([$userId]);

$user = $stmt->fetch();

if (!$user) {
    $_SESSION = [];
    session_destroy();

    errorResponse("User account not found.", 404);
}

successResponse("User session is active.", $user);

?>