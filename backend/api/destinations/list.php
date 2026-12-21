<?php

require_once __DIR__ . "/../../config/config.php";
require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../helpers/response.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    errorResponse("Method not allowed.", 405);
}

try {

    $stmt = $pdo->query("
        SELECT
            id,
            slug,
            name,
            district,
            category,
            description,
            image,
            latitude,
            longitude,
            location_status,
            location_source
        FROM destinations
        ORDER BY name ASC
    ");

    $destinations = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($destinations as &$destination) {
        $destination["latitude"] =
            $destination["latitude"] !== null
                ? (float) $destination["latitude"]
                : null;

        $destination["longitude"] =
            $destination["longitude"] !== null
                ? (float) $destination["longitude"]
                : null;
    }

    unset($destination);

    successResponse(
        "All destinations retrieved successfully.",
        [
            "total" => count($destinations),
            "destinations" => $destinations
        ]
    );

} catch (PDOException $e) {
    errorResponse("Unable to retrieve destinations.", 500);
}

?>