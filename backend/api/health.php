<?php

require_once __DIR__ . "/../config/config.php";

require_once __DIR__ . "/../config/database.php";

try {

    $stmt = $pdo->query(
        "SELECT DATABASE() AS database_name"
    );

    $database = $stmt->fetch();

    echo json_encode([
        "success" => true,
        "message" => "Vizitorz Backend Connected Successfully",
        "backend" => "PHP",
        "database" => $database["database_name"],
        "status" => "Connected"
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Database connection failed"
    ]);
}