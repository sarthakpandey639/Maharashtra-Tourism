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

requireFields($data, ["current_password", "new_password"]);

$currentPassword = (string) $data["current_password"];
$newPassword = (string) $data["new_password"];

if (strlen($newPassword) < 8) {
    errorResponse("New password must be at least 8 characters long.", 422);
}

if ($currentPassword === $newPassword) {
    errorResponse("New password must be different from the current password.", 422);
}

// Get current password
$stmt = $pdo->prepare(
    "SELECT password FROM users WHERE id = ? LIMIT 1"
);

$stmt->execute([$userId]);
$user = $stmt->fetch();

if (!$user || !password_verify($currentPassword, $user["password"])) {
    errorResponse("Current password is incorrect.", 401);
}

// Hash the new password
$newPasswordHash = password_hash($newPassword, PASSWORD_DEFAULT);

// Update password in MySQL
$update = $pdo->prepare(
    "UPDATE users SET password = ? WHERE id = ?"
);

$update->execute([$newPasswordHash, $userId]);

successResponse("Password changed successfully.");