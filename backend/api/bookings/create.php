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
    "id",
    "from",
    "originId",
    "destinationSlugs",
    "stops",
    "travelDate",
    "travelTime",
    "travelers",
    "amountPaid"
]);

$reference = trim((string) $data["id"]);
$originName = trim((string) $data["from"]);
$originId = trim((string) $data["originId"]);

$slugs = $data["destinationSlugs"];
$stops = $data["stops"];

if (!is_array($slugs) || !is_array($stops) || empty($stops)) {
    errorResponse("Invalid destination information.", 422);
}

if (count($slugs) !== count($stops)) {
    errorResponse("Destination information does not match.", 422);
}

if (count($stops) > 50) {
    errorResponse("Too many destinations.", 422);
}

if (strlen($reference) > 100) {
    errorResponse("Invalid booking reference.", 422);
}

if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $data["travelDate"])) {
    errorResponse("Invalid travel date.", 422);
}

if (!preg_match('/^\d{2}:\d{2}(:\d{2})?$/', $data["travelTime"])) {
    errorResponse("Invalid travel time.", 422);
}

$travelers = filter_var(
    $data["travelers"],
    FILTER_VALIDATE_INT,
    ["options" => ["min_range" => 1, "max_range" => 100]]
);

if ($travelers === false) {
    errorResponse("Invalid number of travelers.", 422);
}

$amount = filter_var($data["amountPaid"], FILTER_VALIDATE_FLOAT);

if ($amount === false || $amount < 0) {
    errorResponse("Invalid booking amount.", 422);
}

$bookedFor = $data["bookedFor"] ?? "self";

if (!in_array($bookedFor, ["self", "other"], true)) {
    errorResponse("Invalid booking type.", 422);
}

$passengerName = trim((string) ($data["passengerName"] ?? ""));
$passengerPhone = trim((string) ($data["phone"] ?? ""));

if ($passengerName === "") {
    errorResponse("Passenger name is required.", 422);
}

if ($passengerPhone === "") {
    errorResponse("Passenger phone is required.", 422);
}

$guestDetails = $data["guestDetails"] ?? null;

if ($guestDetails !== null && !is_array($guestDetails)) {
    errorResponse("Invalid guest details.", 422);
}

$destinationData = json_encode([
    "from" => $originName,
    "to" => $data["to"] ?? "",
    "stops" => $stops,
    "destinationSlugs" => $slugs
], JSON_UNESCAPED_UNICODE);

if ($destinationData === false) {
    errorResponse("Unable to process destination data.", 422);
}

try {
    $pdo->beginTransaction();

    $insert = $pdo->prepare(
        "INSERT INTO bookings (
            user_id,
            booking_reference,
            destination_data,
            booked_for,
            passenger_name,
            passenger_phone,
            guest_details,
            origin_name,
            origin_id,
            destination_slugs,
            stops_count,
            trip_days,
            transport_mode,
            transport_mode_id,
            travel_tier,
            travel_time,
            is_round_trip,
            travel_date,
            travellers,
            total_amount,
            amount_paid,
            booked_with_conflict,
            status
        ) VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?, 'confirmed'
        )"
    );

    $insert->execute([
        $userId,
        $reference,
        $destinationData,
        $bookedFor,
        $passengerName,
        $passengerPhone,
        $guestDetails !== null
            ? json_encode($guestDetails, JSON_UNESCAPED_UNICODE)
            : null,
        $originName,
        $originId,
        json_encode($slugs),
        count($stops),
        $data["days"] ?? null,
        $data["mode"] ?? null,
        $data["modeId"] ?? null,
        $data["tier"] ?? "Standard",
        $data["travelTime"],
        !empty($data["roundTrip"]) ? 1 : 0,
        $data["travelDate"],
        $travelers,
        $amount,
        $amount,
        !empty($data["bookedWithConflict"]) ? 1 : 0
    ]);

    $bookingId = (int) $pdo->lastInsertId();

    $stopInsert = $pdo->prepare(
        "INSERT INTO booking_stops (
            booking_id,
            stop_order,
            destination_slug,
            destination_name
        ) VALUES (?, ?, ?, ?)"
    );

    foreach ($stops as $index => $stop) {
        if (
            !is_array($stop) ||
            empty($stop["slug"])
        ) {
            errorResponse("Invalid destination stop.", 422);
        }

        $stopInsert->execute([
            $bookingId,
            $index + 1,
            trim((string) $stop["slug"]),
            trim((string) ($stop["name"] ?? ""))
        ]);
    }

    $pdo->commit();

    successResponse("Booking created successfully.", [
        "databaseId" => $bookingId,
        "bookingReference" => $reference,
        "status" => "confirmed"
    ]);

} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    if ($e->getCode() === "23000") {
        errorResponse("This booking reference already exists.", 409);
    }

    errorResponse("Unable to create booking.", 500);
}
?>