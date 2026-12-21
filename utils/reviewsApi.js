import { API_ROOT as API_BASE_URL } from "./apiConfig";
const API_ROOT = `${API_BASE_URL}/reviews`;

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_ROOT}/${endpoint}`, {
    credentials: "include",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result.data;
}

// Load reviews for a destination or experience
export async function fetchReviews(targetType, targetSlug) {
  const params = new URLSearchParams({
    target_type: targetType,
    target_slug: targetSlug,
  });

  const result = await apiRequest(`list.php?${params.toString()}`);

  return result.reviews || [];
}

// Load logged-in user's reviews
export async function fetchMyReviews() {
  const result = await apiRequest("mine.php");

  return result.reviews || [];
}

// Save or update a review
export async function saveReviewApi(review) {
  return apiRequest("save.php", {
    method: "POST",
    body: JSON.stringify({
      target_type: review.targetType,
      target_slug: review.targetSlug,
      rating: review.rating,
      review_text: review.text,
      visit_month: review.visitMonth,
      travelled_with: review.travelledWith,
    }),
  });
}

// Delete a review
export async function deleteReviewApi(id) {
  return apiRequest("delete.php", {
    method: "DELETE",
    body: JSON.stringify({ id }),
  });
}

// Toggle helpful vote
export async function toggleHelpfulApi(reviewId) {
  return apiRequest("helpful.php", {
    method: "POST",
    body: JSON.stringify({
      review_id: reviewId,
    }),
  });
}
