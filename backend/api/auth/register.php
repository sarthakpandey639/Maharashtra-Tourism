<?php

require_once __DIR__ . "/../../config/config.php";
require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../helpers/response.php";
require_once __DIR__ . "/../../helpers/input.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    errorResponse("Method not allowed.", 405);
}

$data = getJsonInput();

requireFields($data, ["name", "email", "password"]);

$name = cleanString($data["name"]);
$email = strtolower(cleanString($data["email"]));
$password = (string) $data["password"];

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    errorResponse("Please enter a valid email address.", 422);
}

if (strlen($password) < 8) {
    errorResponse("Password must be at least 8 characters.", 422);
}

if (strlen($name) > 150) {
    errorResponse("Name must not exceed 150 characters.", 422);
}

if (strlen($email) > 190) {
    errorResponse("Email address is too long.", 422);
}

try {
    $check = $pdo->prepare(
        "SELECT id FROM users WHERE email = ? LIMIT 1"
    );
    $check->execute([$email]);

    if ($check->fetch()) {
        errorResponse("An account with this email already exists.", 409);
    }

    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    $stmt = $pdo->prepare(
        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)"
    );

    $stmt->execute([
        $name,
        $email,
        $hashedPassword
    ]);

    $userId = (int) $pdo->lastInsertId();

    session_regenerate_id(true);

    $_SESSION["user_id"] = $userId;
    $_SESSION["user_email"] = $email;
    $_SESSION["user_name"] = $name;

    successResponse("Account created successfully.", [
        "id" => $userId,
        "name" => $name,
        "email" => $email
    ]);

} catch (PDOException $e) {
    errorResponse("Unable to create account. Please try again.", 500);
}