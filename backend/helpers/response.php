<?php

function jsonResponse($success, $message, $data = null, $statusCode = 200)
{
    http_response_code($statusCode);

    echo json_encode([
        "success" => $success,
        "message" => $message,
        "data" => $data
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

function successResponse($message, $data = null)
{
    jsonResponse(true, $message, $data, 200);
}

function errorResponse($message, $statusCode = 400, $data = null)
{
    jsonResponse(false, $message, $data, $statusCode);
}