<?php
require_once __DIR__ . "/db.php";

$slug = $_GET["slug"] ?? "";
if ($slug === "") {
  http_response_code(400);
  echo json_encode(["error" => "Missing slug"]);
  exit;
}

$stmt = $conn->prepare(
  "SELECT slug, about, highlights_json, best_time, duration, budget, reach_air, reach_rail, reach_road
   FROM destination_details WHERE slug = ?"
);
$stmt->bind_param("s", $slug);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();

if (!$row) {
  http_response_code(404);
  echo json_encode(["error" => "Not found"]);
  exit;
}

echo json_encode([
  "slug" => $row["slug"],
  "about" => $row["about"],
  "highlights" => json_decode($row["highlights_json"], true) ?? [],
  "bestTime" => $row["best_time"],
  "duration" => $row["duration"],
  "budget" => $row["budget"],
  "howToReach" => [
    "air" => $row["reach_air"],
    "rail" => $row["reach_rail"],
    "road" => $row["reach_road"],
  ],
]);