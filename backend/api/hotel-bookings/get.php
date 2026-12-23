<?php
require_once __DIR__ . "/../../config/config.php";
require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../helpers/response.php";
require_once __DIR__ . "/../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    errorResponse("Method not allowed.", 405);
}

$userId = requireAuth();
$ref = trim((string) ($_GET["ref"] ?? ""));

if ($ref === "") {
    errorResponse("Booking reference is required.", 400);
}

$stmt = $pdo->prepare(
    "SELECT * FROM hotel_bookings WHERE booking_reference = ? AND user_id = ? LIMIT 1"
);
$stmt->execute([$ref, $userId]);
$row = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$row) {
    errorResponse("Hotel booking not found.", 404);
}

successResponse("Hotel booking retrieved.", [
    "booking" => [
        "id" => (int) $row["id"],
        "bookingReference" => $row["booking_reference"],
        "tripBookingRef" => $row["trip_booking_ref"],
        "destinationSlug" => $row["destination_slug"],
        "destinationName" => $row["destination_name"],
        "viewpointLat" => (float) $row["viewpoint_lat"],
        "viewpointLng" => (float) $row["viewpoint_lng"],
        "hotelOsmId" => $row["hotel_osm_id"],
        "hotelName" => $row["hotel_name"],
        "hotelLat" => (float) $row["hotel_lat"],
        "hotelLng" => (float) $row["hotel_lng"],
        "distanceKm" => $row["distance_from_viewpoint_km"] !== null ? (float) $row["distance_from_viewpoint_km"] : null,
        "hotelDetails" => $row["hotel_details"] ? json_decode($row["hotel_details"], true) : [],
        "guestName" => $row["guest_name"],
        "guestPhone" => $row["guest_phone"],
        "checkIn" => $row["check_in"],
        "checkOut" => $row["check_out"],
        "nights" => (int) $row["nights"],
        "rooms" => (int) $row["rooms"],
        "guests" => (int) $row["guests"],
        "roomType" => $row["room_type"],
        "pricePerNight" => (float) $row["price_per_night"],
        "totalAmount" => (float) $row["total_amount"],
        "status" => $row["status"],
        "createdAt" => $row["created_at"],
    ],
]);
?>
