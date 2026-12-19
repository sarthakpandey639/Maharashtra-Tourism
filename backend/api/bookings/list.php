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
    "SELECT b.*, u.email AS user_email
     FROM bookings b
     INNER JOIN users u ON u.id = b.user_id
     WHERE b.user_id = ?
     ORDER BY b.created_at DESC"
);

$stmt->execute([$userId]);
$rows = $stmt->fetchAll();

$bookings = [];

$stopQuery = $pdo->prepare(
    "SELECT destination_slug, destination_name
     FROM booking_stops
     WHERE booking_id = ?
     ORDER BY stop_order ASC"
);

foreach ($rows as $row) {
    $stopQuery->execute([$row["id"]]);
    $stops = $stopQuery->fetchAll();

    $guestDetails = $row["guest_details"]
        ? json_decode($row["guest_details"], true)
        : null;

    $destinationData = $row["destination_data"]
        ? json_decode($row["destination_data"], true)
        : [];

    $bookings[] = [
        "id" => $row["booking_reference"],
        "databaseId" => (int) $row["id"],
        "userEmail" => $row["user_email"],
        "bookedFor" => $row["booked_for"],
        "passengerName" => $row["passenger_name"],
        "phone" => $row["passenger_phone"],
        "guestDetails" => $guestDetails,
        "from" => $row["origin_name"],
        "originId" => $row["origin_id"],
        "to" => $destinationData["to"] ?? "",
        "destinationSlugs" => json_decode(
            $row["destination_slugs"] ?? "[]",
            true
        ) ?: [],
        "stops" => $stops,
        "stopsCount" => (int) $row["stops_count"],
        "days" => $row["trip_days"],
        "mode" => $row["transport_mode"],
        "modeId" => $row["transport_mode_id"],
        "tier" => $row["travel_tier"],
        "travelDate" => $row["travel_date"],
        "travelTime" => $row["travel_time"],
        "travelers" => (int) $row["travellers"],
        "roundTrip" => (bool) $row["is_round_trip"],
        "amountPaid" => (float) $row["amount_paid"],
        "status" => $row["status"],
        "bookedWithConflict" => (bool) $row["booked_with_conflict"],
        "cancelledAt" => $row["cancelled_at"],
        "cancelReason" => $row["cancellation_reason"],
        "createdAt" => $row["created_at"]
    ];
}

successResponse("Bookings retrieved successfully.", [
    "bookings" => $bookings,
    "total" => count($bookings)
]);
?>