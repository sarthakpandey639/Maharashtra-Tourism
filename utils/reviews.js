
export const REVIEWS_KEY = "vizitorz_reviews";

export const REVIEWS_CHANGED_EVENT = "vizitorz:reviews-changed";

export const TRAVELLED_WITH_OPTIONS = [
  "Solo",
  "Family",
  "Friends",
  "Couple",
];

const TARGET_TYPES = ["destination", "experience"];

// Normalize emails so capitalization does not create
// duplicate reviews or duplicate helpful votes.
function normalizeEmail(email) {
  return typeof email === "string"
    ? email.trim().toLowerCase()
    : "";
}

// Generate a unique review ID.
function generateId() {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }

  return `review-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`;
}

// Save reviews and notify mounted client components.
function writeReviews(reviews) {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(
      REVIEWS_KEY,
      JSON.stringify(reviews)
    );
  } catch {
    return false;
  }

  window.dispatchEvent(
    new Event(REVIEWS_CHANGED_EVENT)
  );

  return true;
}

// Subscribe to review changes in the current tab
// and other tabs on the same origin.
export function subscribeToReviews(callback) {
  if (
    typeof window === "undefined" ||
    typeof callback !== "function"
  ) {
    return () => {};
  }

  function handleStorage(event) {
    if (
      event.key === REVIEWS_KEY ||
      event.key === null
    ) {
      callback();
    }
  }

  window.addEventListener(
    REVIEWS_CHANGED_EVENT,
    callback
  );

  window.addEventListener(
    "storage",
    handleStorage
  );

  return () => {
    window.removeEventListener(
      REVIEWS_CHANGED_EVENT,
      callback
    );

    window.removeEventListener(
      "storage",
      handleStorage
    );
  };
}

// Get the current month in YYYY-MM format.
export function getCurrentMonth() {
  const now = new Date();

  const year = now.getFullYear();

  const month = String(
    now.getMonth() + 1
  ).padStart(2, "0");

  return `${year}-${month}`;
}

// Validate the review form.
// Returns an object containing field-specific errors.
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
    errors.visitMonth = "Please select a valid visit month.";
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

// Get every review stored in localStorage.
export function getAllReviews() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const stored = JSON.parse(
      window.localStorage.getItem(REVIEWS_KEY) || "[]"
    );

    if (!Array.isArray(stored)) {
      return [];
    }

    return stored.filter(
      (review) =>
        review &&
        typeof review === "object" &&
        typeof review.id === "string" &&
        TARGET_TYPES.includes(review.targetType) &&
        typeof review.targetSlug === "string" &&
        typeof review.userEmail === "string" &&
        Number.isInteger(review.rating) &&
        review.rating >= 1 &&
        review.rating <= 5
    );
  } catch {
    return [];
  }
}

// Get reviews belonging to one destination or experience.
export function getReviewsFor(targetType, slug) {
  if (!TARGET_TYPES.includes(targetType) || !slug) {
    return [];
  }

  return getAllReviews()
    .filter(
      (review) =>
        review.targetType === targetType &&
        review.targetSlug === slug
    )
    .sort(
      (a, b) =>
        (Date.parse(b.createdAt) || 0) -
        (Date.parse(a.createdAt) || 0)
    );
}

// Calculate average rating and star distribution.
export function getRatingSummary(targetType, slug) {
  const reviews = getReviewsFor(targetType, slug);

  const distribution = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };

  let total = 0;

  for (const review of reviews) {
    distribution[review.rating] += 1;
    total += review.rating;
  }

  const count = reviews.length;

  const average =
    count > 0
      ? Math.round((total / count) * 10) / 10
      : 0;

  return {
    average,
    count,
    distribution,
  };
}

// Find a particular user's review for a target.
export function getUserReviewFor(
  userEmail,
  targetType,
  slug
) {
  const email = normalizeEmail(userEmail);

  if (!email) {
    return null;
  }

  return (
    getReviewsFor(targetType, slug).find(
      (review) =>
        normalizeEmail(review.userEmail) === email
    ) || null
  );
}

// Create or update a review.
//
// One user can have only one review per target.
//
// Existing ID, creation date and helpful votes
// are preserved when editing a review.
export function saveReview(review) {
  if (typeof window === "undefined") {
    return {
      success: false,
      error: "Reviews are unavailable on the server.",
    };
  }

  const errors = validateReview(review);

  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      errors,
      error: Object.values(errors)[0],
    };
  }

  const reviews = getAllReviews();

  const email = normalizeEmail(review.userEmail);

  const targetSlug = review.targetSlug.trim();

  const existing = reviews.find(
    (item) =>
      normalizeEmail(item.userEmail) === email &&
      item.targetType === review.targetType &&
      item.targetSlug === targetSlug
  );

  const now = new Date().toISOString();

  const savedReview = {
    id: existing ? existing.id : generateId(),

    targetType: review.targetType,

    targetSlug,

    userEmail: email,

    userName: review.userName.trim(),

    userAvatar:
      typeof review.userAvatar === "string"
        ? review.userAvatar
        : "",

    rating: review.rating,

    text: review.text.trim(),

    visitMonth: review.visitMonth,

    travelledWith: review.travelledWith,

    createdAt: existing
      ? existing.createdAt
      : now,

    helpfulBy:
      existing && Array.isArray(existing.helpfulBy)
        ? existing.helpfulBy
        : [],
  };

  if (existing) {
    savedReview.updatedAt = now;
  }

  // Remove any previous review by this user
  // for the same target before saving.
  const updatedReviews = [
    savedReview,
    ...reviews.filter(
      (item) =>
        !(
          normalizeEmail(item.userEmail) === email &&
          item.targetType === review.targetType &&
          item.targetSlug === targetSlug
        )
    ),
  ];

  if (!writeReviews(updatedReviews)) {
    return {
      success: false,
      error: "Unable to save your review. Please try again.",
    };
  }

  return {
    success: true,
    review: savedReview,
  };
}

// Delete a review.
// Only the original author may delete it.
export function deleteReview(id, userEmail) {
  if (typeof window === "undefined") {
    return {
      success: false,
      error: "Reviews are unavailable on the server.",
    };
  }

  const email = normalizeEmail(userEmail);

  if (!email) {
    return {
      success: false,
      error: "Please log in first.",
    };
  }

  const reviews = getAllReviews();

  const review = reviews.find(
    (item) => item.id === id
  );

  if (!review) {
    return {
      success: false,
      error: "Review not found.",
    };
  }

  if (normalizeEmail(review.userEmail) !== email) {
    return {
      success: false,
      error: "You can only delete your own reviews.",
    };
  }

  const updatedReviews = reviews.filter(
    (item) => item.id !== id
  );

  if (!writeReviews(updatedReviews)) {
    return {
      success: false,
      error: "Unable to delete the review.",
    };
  }

  return {
    success: true,
  };
}

// Add or remove a helpful vote.
//
// A user can vote only once on each review.
// Clicking again removes the vote.
// Users cannot vote on their own reviews.
export function toggleHelpful(id, userEmail) {
  if (typeof window === "undefined") {
    return {
      success: false,
      error: "Reviews are unavailable on the server.",
    };
  }

  const email = normalizeEmail(userEmail);

  if (!email) {
    return {
      success: false,
      error: "Please log in to vote.",
    };
  }

  const reviews = getAllReviews();

  const review = reviews.find(
    (item) => item.id === id
  );

  if (!review) {
    return {
      success: false,
      error: "Review not found.",
    };
  }

  if (normalizeEmail(review.userEmail) === email) {
    return {
      success: false,
      error: "You cannot vote on your own review.",
    };
  }

  const helpfulBy = Array.isArray(review.helpfulBy)
    ? [
        ...new Set(
          review.helpfulBy
            .map(normalizeEmail)
            .filter(Boolean)
        ),
      ]
    : [];

  const alreadyVoted = helpfulBy.includes(email);

  const updatedHelpfulBy = alreadyVoted
    ? helpfulBy.filter((item) => item !== email)
    : [...helpfulBy, email];

  const updatedReviews = reviews.map((item) =>
    item.id === id
      ? {
          ...item,
          helpfulBy: updatedHelpfulBy,
        }
      : item
  );

  if (!writeReviews(updatedReviews)) {
    return {
      success: false,
      error: "Unable to save your vote.",
    };
  }

  return {
    success: true,
    voted: !alreadyVoted,
    count: updatedHelpfulBy.length,
  };
}

// Get all reviews written by a particular user.
// Used later on the profile page.
export function getReviewsByUser(userEmail) {
  const email = normalizeEmail(userEmail);

  if (!email) {
    return [];
  }

  return getAllReviews()
    .filter(
      (review) =>
        normalizeEmail(review.userEmail) === email
    )
    .sort(
      (a, b) =>
        (Date.parse(b.createdAt) || 0) -
        (Date.parse(a.createdAt) || 0)
    );
}
