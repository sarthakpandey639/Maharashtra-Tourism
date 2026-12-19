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
    "SELECT planner_data
     FROM user_travel_planner
     WHERE user_id = ?
     LIMIT 1"
);

$stmt->execute([$userId]);

$planner = $stmt->fetch();

if (!$planner) {
    successResponse("Planner loaded successfully.", null);
}

$plannerData = json_decode($planner["planner_data"], true);

if (!is_array($plannerData)) {
    $plannerData = [];
}

successResponse("Planner loaded successfully.", $plannerData);