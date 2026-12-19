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

$checklist = $data["checklist"] ?? [];
$itinerary = $data["itinerary"] ?? [];
$expenses = $data["expenses"] ?? [];

if (
    !is_array($checklist) ||
    !is_array($itinerary) ||
    !is_array($expenses)
) {
    errorResponse("Invalid planner data format.", 422);
}

if (
    count($checklist) > 500 ||
    count($itinerary) > 500 ||
    count($expenses) > 500
) {
    errorResponse("Planner contains too many items.", 422);
}

$plannerData = [
    "checklist" => $checklist,
    "itinerary" => $itinerary,
    "expenses" => $expenses
];

$jsonData = json_encode(
    $plannerData,
    JSON_UNESCAPED_UNICODE
);

if ($jsonData === false) {
    errorResponse("Unable to process planner data.", 422);
}

$stmt = $pdo->prepare(
    "INSERT INTO user_travel_planner (user_id, planner_data)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE
     planner_data = VALUES(planner_data)"
);

$stmt->execute([$userId, $jsonData]);

successResponse("Planner saved successfully.", $plannerData);