<?php

require_once __DIR__ . "/../../config/config.php";
require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../helpers/response.php";
require_once __DIR__ . "/../../helpers/input.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    errorResponse("Method not allowed.", 405);
}

$data = getJsonInput();

requireFields($data, ["email", "password"]);

$email = strtolower(cleanString($data["email"]));
$password = (string) $data["password"];

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    errorResponse("Please enter a valid email address.", 422);
}

$stmt = $pdo->prepare(
    "SELECT id, name, email, password FROM users WHERE email = ? LIMIT 1"
);

$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user["password"])) {
    errorResponse("Incorrect email or password.", 401);
}

session_regenerate_id(true);

$_SESSION["user_id"] = (int) $user["id"];
$_SESSION["user_email"] = $user["email"];
$_SESSION["user_name"] = $user["name"];

successResponse("Login successful.", [
    "id" => (int) $user["id"],
    "name" => $user["name"],
    "email" => $user["email"]
]);