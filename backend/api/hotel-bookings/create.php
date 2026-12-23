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

requireFields($data, [
    "destinationSlug",
    "destinationName",
    "viewpointLat",
    "viewpointLng",
    "hotelName",
    "hotelLat",
    "hotelLng",
    "guestName",
    "guestPhone",
    "checkIn",
    "checkOut",
    "roomType",
    "totalAmount"
]);
$guestPhone = trim((string) ($data["guestPhone"] ?? ""));
if (!preg_match('/^[0-9]{10}$/', $guestPhone)) {
    errorResponse("Enter a valid 10-digit phone number.", 422);
}
$reference = "HTL-" . strtoupper(substr(md5(uniqid((string) $userId, true)), 0, 8));
$nights = max(1, (int) ($data["nights"] ?? 1));
$rooms = max(1, (int) ($data["rooms"] ?? 1));
$guests = max(1, (int) ($data["guests"] ?? 2));
$pricePerNight = (float) ($data["pricePerNight"] ?? 0);
$totalAmount = (float) $data["totalAmount"];
$hotelDetails = isset($data["hotelDetails"]) && is_array($data["hotelDetails"])
    ? json_encode($data["hotelDetails"], JSON_UNESCAPED_UNICODE)
    : null;

try {
    $stmt = $pdo->prepare(
        "INSERT INTO hotel_bookings (
            user_id, booking_reference, trip_booking_ref,
            destination_slug, destination_name, viewpoint_lat, viewpoint_lng,
            hotel_osm_id, hotel_name, hotel_lat, hotel_lng,
            distance_from_viewpoint_km, hotel_details,
            guest_name, guest_phone, check_in, check_out,
            nights, rooms, guests, room_type, price_per_night, total_amount, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')"
    );

    $stmt->execute([
        $userId,
        $reference,
        $data["tripBookingRef"] ?? null,
        cleanString($data["destinationSlug"]),
        cleanString($data["destinationName"]),
        (float) $data["viewpointLat"],
        (float) $data["viewpointLng"],
        $data["hotelOsmId"] ?? null,
        cleanString($data["hotelName"]),
        (float) $data["hotelLat"],
        (float) $data["hotelLng"],
        isset($data["distanceKm"]) ? (float) $data["distanceKm"] : null,
        $hotelDetails,
        cleanString($data["guestName"]),
        cleanString($data["guestPhone"]),
        cleanString($data["checkIn"]),
        cleanString($data["checkOut"]),
        $nights,
        $rooms,
        $guests,
        cleanString($data["roomType"]),
        $pricePerNight,
        $totalAmount,
    ]);

    successResponse("Hotel booked successfully.", [
        "id" => (int) $pdo->lastInsertId(),
        "bookingReference" => $reference,
        "status" => "confirmed",
    ]);
} catch (PDOException $e) {
    errorResponse("Unable to save hotel booking.", 500);
}
if (!preg_match('/^[0-9]{10}$/', $passengerPhone)) {
    errorResponse("Enter a valid 10-digit phone number.", 422);
}
?>
