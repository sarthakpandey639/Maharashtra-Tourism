export const TRAVELLED_WITH_OPTIONS = [
  "Solo",
  "Family",
  "Friends",
  "Couple",
];

const TARGET_TYPES = ["destination", "experience"];

// Normalize email.
function normalizeEmail(email) {
  return typeof email === "string"
    ? email.trim().toLowerCase()
    : "";
}

// Get current month in YYYY-MM format.
export function getCurrentMonth() {
  const now = new Date();

  const year = now.getFullYear();

  const month = String(
    now.getMonth() + 1
  ).padStart(2, "0");

  return `${year}-${month}`;
}

// Validate review form.
export function validateReview(review = {}) {
  const errors = {};

  if (!review || typeof review !== "object") {
    return {
      general: "Invalid review data.",
    };
  }

  if (!TARGET_TYPES.includes(review.targetType)) {
    errors.targetType = "Invalid review target.";
  }

  if (
    typeof review.targetSlug !== "string" ||
    !review.targetSlug.trim()
  ) {
    errors.targetSlug = "Review target is required.";
  }

  if (!normalizeEmail(review.userEmail)) {
    errors.userEmail = "Please log in to write a review.";
  }

  if (
    typeof review.userName !== "string" ||
    !review.userName.trim()
  ) {
    errors.userName = "Your name is required.";
  }

  if (
    !Number.isInteger(review.rating) ||
    review.rating < 1 ||
    review.rating > 5
  ) {
    errors.rating = "Please select a rating from 1 to 5.";
  }

  const text =
    typeof review.text === "string"
      ? review.text.trim()
      : "";

  if (text.length < 20) {
    errors.text =
      "Your review must contain at least 20 characters.";
  } else if (text.length > 600) {
    errors.text =
      "Your review cannot exceed 600 characters.";
  }

  const visitMonth = review.visitMonth;

  const validMonth =
    typeof visitMonth === "string" &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(visitMonth) &&
    Number(visitMonth.slice(0, 4)) > 0;

  if (!validMonth) {
    errors.visitMonth =
      "Please select a valid visit month.";
  } else if (visitMonth > getCurrentMonth()) {
    errors.visitMonth =
      "Your visit month cannot be in the future.";
  }

  if (
    !TRAVELLED_WITH_OPTIONS.includes(
      review.travelledWith
    )
  ) {
    errors.travelledWith =
      "Please select who you travelled with.";
  }

  return errors;
}