<?php

require_once __DIR__ . "/../helpers/response.php";
require_once __DIR__ . "/../config/config.php";

function requireAuth(): int
{
    if (!isset($_SESSION["user_id"])) {
        errorResponse("Authentication required. Please log in.", 401);
    }

    return (int) $_SESSION["user_id"];
}

function currentUserId(): ?int
{
    return isset($_SESSION["user_id"])
        ? (int) $_SESSION["user_id"]
        : null;
}