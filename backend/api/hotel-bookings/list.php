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
    "SELECT * FROM hotel_bookings WHERE user_id = ? ORDER BY created_at DESC"
);
$stmt->execute([$userId]);
$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

$bookings = array_map(function ($row) {
    return [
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
    ];
}, $rows);

successResponse("Hotel bookings retrieved.", ["bookings" => $bookings]);
?>
