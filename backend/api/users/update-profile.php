<?php

require_once __DIR__ . "/../../config/config.php";
require_once __DIR__ . "/../../config/database.php";
require_once __DIR__ . "/../../helpers/response.php";
require_once __DIR__ . "/../../middleware/auth.php";

$userId = requireAuth();

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    errorResponse("Only POST requests are allowed.", 405);
}

$name = trim($_POST["name"] ?? "");
$bio = trim($_POST["bio"] ?? "");
$phone = trim($_POST["phone"] ?? "");
$homeCity = trim($_POST["home_city"] ?? "mumbai");
$transport = trim($_POST["preferred_transport"] ?? "roadways");
$language = trim($_POST["language"] ?? "en");
$banner = trim($_POST["banner_image"] ?? "");

if ($name === "") {
    errorResponse("Name is required.", 422);
}

if (strlen($name) > 150) {
    errorResponse("Name is too long.", 422);
}

if (!in_array($transport, ["roadways", "railways", "airways"], true)) {
    errorResponse("Invalid transport preference.", 422);
}

if (!in_array($language, ["en", "hi", "mr"], true)) {
    errorResponse("Invalid language.", 422);
}

if (strlen($banner) > 500) {
    errorResponse("Banner path is too long.", 422);
}

$stmt = $pdo->prepare(
    "SELECT profile_image FROM users WHERE id = ? LIMIT 1"
);
$stmt->execute([$userId]);
$currentUser = $stmt->fetch();

if (!$currentUser) {
    errorResponse("User not found.", 404);
}

$profileImage = $currentUser["profile_image"];

if (isset($_POST["avatar"]) && $_POST["avatar"] === "/images/avatar.gif") {
    $profileImage = "/images/avatar.gif";
}

if (isset($_FILES["avatar"]) && $_FILES["avatar"]["error"] !== UPLOAD_ERR_NO_FILE) {

    if ($_FILES["avatar"]["error"] !== UPLOAD_ERR_OK) {
        errorResponse("Profile photo upload failed.", 400);
    }

    if ($_FILES["avatar"]["size"] > 1.5 * 1024 * 1024) {
        errorResponse("Profile photo must be under 1.5 MB.", 422);
    }

    $imageInfo = getimagesize($_FILES["avatar"]["tmp_name"]);

    if ($imageInfo === false) {
        errorResponse("Please upload a valid image.", 422);
    }

    $allowedTypes = [
        IMAGETYPE_JPEG => "jpg",
        IMAGETYPE_PNG => "png",
        IMAGETYPE_GIF => "gif",
        IMAGETYPE_WEBP => "webp"
    ];

    $imageType = $imageInfo[2];

    if (!isset($allowedTypes[$imageType])) {
        errorResponse("Only JPG, PNG, GIF and WEBP images are allowed.", 422);
    }

    $uploadDirectory = __DIR__ . "/../../uploads/profiles/";

    if (!is_dir($uploadDirectory)) {
        mkdir($uploadDirectory, 0755, true);
    }

    $extension = $allowedTypes[$imageType];
    $fileName = "user_" . $userId . "_" . bin2hex(random_bytes(8)) . "." . $extension;

    if (!move_uploaded_file(
        $_FILES["avatar"]["tmp_name"],
        $uploadDirectory . $fileName
    )) {
        errorResponse("Unable to save profile photo.", 500);
    }

    $profileImage = "/vizitorz-api/uploads/profiles/" . $fileName;
}

$update = $pdo->prepare(
    "UPDATE users
     SET name = ?,
         bio = ?,
         phone = ?,
         profile_image = ?,
         banner_image = ?,
         home_city = ?,
         preferred_transport = ?,
         language = ?
     WHERE id = ?"
);

$update->execute([
    $name,
    $bio,
    $phone,
    $profileImage,
    $banner,
    $homeCity,
    $transport,
    $language,
    $userId
]);

$_SESSION["user_name"] = $name;

successResponse("Profile updated successfully.", [
    "id" => $userId,
    "name" => $name,
    "bio" => $bio,
    "phone" => $phone,
    "profile_image" => $profileImage,
    "banner_image" => $banner,
    "home_city" => $homeCity,
    "preferred_transport" => $transport,
    "language" => $language
]);

?>