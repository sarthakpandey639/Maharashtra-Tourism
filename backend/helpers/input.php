<?php

function getJsonInput(): array
{
    $raw = file_get_contents("php://input");

    if ($raw === false || trim($raw) === "") {
        return [];
    }

    $data = json_decode($raw, true);

    if (json_last_error() !== JSON_ERROR_NONE || !is_array($data)) {
        errorResponse("Invalid JSON request body.", 400);
    }

    return $data;
}

function requireFields(array $data, array $fields): void
{
    $missing = [];

    foreach ($fields as $field) {
        if (
            !isset($data[$field]) ||
            (is_string($data[$field]) && trim($data[$field]) === "")
        ) {
            $missing[] = $field;
        }
    }

    if (!empty($missing)) {
        errorResponse(
            "Missing required fields: " . implode(", ", $missing),
            422
        );
    }
}

function cleanString($value): string
{
    return trim((string) $value);
}