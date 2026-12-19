
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";

import {
  validateReview,
  getCurrentMonth,
  TRAVELLED_WITH_OPTIONS,
} from "../utils/reviews";

import {
  fetchReviews,
  saveReviewApi,
  deleteReviewApi,
  toggleHelpfulApi,
} from "../utils/reviewsApi";

const EMPTY_FORM = {
  rating: 0,
  text: "",
  visitMonth: "",
  travelledWith: "",
};

const RATING_LABELS = {
  1: "Terrible",
  2: "Poor",
  3: "Average",
  4: "Very good",
  5: "Excellent",
};

// Format the visit month for display.
function formatVisitMonth(value) {
  if (!value) return "";

  const date = new Date(`${value}-01T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

// Display relative review dates.
function formatRelativeDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 1000)
  );

  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 30) {
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  const months = Math.floor(days / 30);

  if (months < 12) {
    return `${months} month${months === 1 ? "" : "s"} ago`;
  }

  const years = Math.floor(days / 365);

  if (years < 1) {
    return "About a year ago";
  }

  return `${years} year${years === 1 ? "" : "s"} ago`;
}

// Get the number of helpful votes.
function getHelpfulCount(review) {
  return Number(review.helpfulCount) || 0;
}

// Reusable star display.
// Supports fractional average ratings.
function StarDisplay({
  rating = 0,
  size = "text-xl",
}) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 ${size}`}
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = Math.min(
          100,
          Math.max(0, (rating - star + 1) * 100)
        );

        return (
          <span
            key={star}
            className="relative inline-block leading-none"
            aria-hidden="true"
          >
            <span className="text-forest/15">
              ★
            </span>

            <span
              className="absolute inset-y-0 left-0 overflow-hidden text-amber-500"
              style={{ width: `${fill}%` }}
            >
              ★
            </span>
          </span>
        );
      })}
    </span>
  );
}

// Avatar with initials fallback.
function ReviewAvatar({ name, avatar }) {
  const [imageFailed, setImageFailed] = useState(false);

  const initials =
    (name || "Traveller")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "T";

  const safeAvatar =
    typeof avatar === "string" &&
    (
      /^https?:\/\//i.test(avatar) ||
      /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,/i.test(avatar) ||
      /^\/(?!\/)/.test(avatar)
    );

  if (safeAvatar && !imageFailed) {
    return (
      <img
        src={avatar}
        alt={`${name || "Traveller"}'s avatar`}
        className="h-11 w-11 shrink-0 rounded-full border border-forest/10 object-cover"
        onError={() => setImageFailed(true)}
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <div
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-leaf/60 text-sm font-bold text-forest"
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

// Inline validation error.
function FieldError({ message }) {
  if (!message) return null;

  return (
    <p
      className="mt-1.5 text-xs font-medium text-red-600"
      role="alert"
    >
      {message}
    </p>
  );
}

export default function ReviewSection({
  targetType,
  targetSlug,
  targetName,
}) {
  const router = useRouter();
  const { user } = useAuth();

  const [mounted, setMounted] = useState(false);

  const [reviews, setReviews] = useState([]);

  const [summary, setSummary] = useState({
    average: 0,
    count: 0,
    distribution: {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0,
    },
  });

  const [sortBy, setSortBy] = useState("newest");

  const [showForm, setShowForm] = useState(false);

  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    ...EMPTY_FORM,
  });

  const [hoverRating, setHoverRating] = useState(0);

  const [errors, setErrors] = useState({});

  const [notice, setNotice] = useState(null);

  const [confirmDeleteId, setConfirmDeleteId] =
    useState(null);

  const [confirmEdit, setConfirmEdit] =
    useState(false);

  const currentEmail =
  typeof user?.email === "string"
    ? user.email.trim().toLowerCase()
    : "";

  const formId = `review-${targetType}-${targetSlug}`;

  // Load reviews from MySQL after mounting.
  useEffect(() => {
    let active = true;

    async function refreshReviews() {
      try {
        const data = await fetchReviews(
          targetType,
          targetSlug
        );

        if (!active) return;

        setReviews(data);

        const distribution = {
          5: 0,
          4: 0,
          3: 0,
          2: 0,
          1: 0,
        };

        data.forEach((review) => {
          distribution[review.rating]++;
        });

        const total = data.length;

        const average = total
          ? data.reduce(
            (sum, review) => sum + review.rating,
            0
          ) / total
          : 0;

        setSummary({
          average,
          count: total,
          distribution,
        });
      } catch (error) {
        console.error("Unable to load reviews:", error);
      } finally {
        if (active) {
          setMounted(true);
        }
      }
    }

    setMounted(false);
    refreshReviews();

    return () => {
      active = false;
    };
  }, [targetType, targetSlug]);

  // Reset form when switching targets or accounts.
  useEffect(() => {
    setShowForm(false);
    setEditing(false);
    setForm({ ...EMPTY_FORM });
    setErrors({});
    setNotice(null);
    setConfirmDeleteId(null);
    setConfirmEdit(false);
    setHoverRating(0);
  }, [targetType, targetSlug, currentEmail]);

  const ownReview = reviews.find(
    (review) => String(review.userId) === String(user?.id)
  );

  // Redirect logged-out users to login.
  function requireLogin() {
    if (currentEmail) {
      return true;
    }

    const currentPath =
      window.location.pathname +
      window.location.search;

    router.push(
      `/login?redirect=${encodeURIComponent(currentPath)}`
    );

    return false;
  }

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
      general: undefined,
    }));

    setConfirmEdit(false);
  }

  // Open the form for a new review or existing review.
  function openReviewForm() {
    if (!user) {
      router.push("/login");
      return;
    }

    if (ownReview) {
      setForm({
        rating: Number(ownReview.rating),
        text: ownReview.text || "",
        visitMonth: ownReview.visitMonth || getCurrentMonth(),
        travelledWith: ownReview.travelledWith || "",
      });

      setEditing(true);
    } else {
      setForm({ ...EMPTY_FORM });
      setEditing(false);
    }

    setShowForm(true);
  }

  function closeReviewForm() {
    setShowForm(false);
    setEditing(false);
    setForm({ ...EMPTY_FORM });
    setErrors({});
    setConfirmEdit(false);
    setHoverRating(0);
  }

  function buildReviewData() {
    return {
      targetType,
      targetSlug,
      userEmail: currentEmail,
      userName: user?.name || "Traveller",
      userAvatar: user?.avatar || "",
      rating: form.rating,
      text: form.text,
      visitMonth: form.visitMonth,
      travelledWith: form.travelledWith,
    };
  }

  // Validate and submit the review.
  function handleSubmit(event) {
    event.preventDefault();

    if (!requireLogin()) return;

    const reviewData = buildReviewData();

    const validationErrors =
      validateReview(reviewData);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    // Ask for confirmation before updating a review.
    if (editing) {
      setConfirmEdit(true);
      return;
    }

    persistReview();
  }

  async function persistReview() {
    if (!requireLogin()) return;

    try {
      await saveReviewApi(buildReviewData());

      setNotice({
        type: "success",
        text: editing
          ? "Your review has been updated."
          : "Thank you! Your review has been published.",
      });

      closeReviewForm();

      // Reload reviews from MySQL
      const updatedReviews = await fetchReviews(
        targetType,
        targetSlug
      );

      setReviews(updatedReviews);

      const distribution = {
        5: 0,
        4: 0,
        3: 0,
        2: 0,
        1: 0,
      };

      updatedReviews.forEach((review) => {
        distribution[review.rating]++;
      });

      const total = updatedReviews.length;

      const average = total
        ? updatedReviews.reduce(
          (sum, review) => sum + Number(review.rating),
          0
        ) / total
        : 0;

      setSummary({
        average,
        count: total,
        distribution,
      });
    } catch (error) {
      setErrors({
        general: error.message || "Unable to save your review.",
      });

      setConfirmEdit(false);
    }
  }
  // Delete only the current user's own review.
  async function handleDelete(id) {
    if (!requireLogin()) return;

    try {
      await deleteReviewApi(id);

      setConfirmDeleteId(null);
      closeReviewForm();

      setNotice({
        type: "success",
        text: "Your review has been deleted.",
      });

      // Reload reviews from MySQL
      const updatedReviews = await fetchReviews(
        targetType,
        targetSlug
      );

      setReviews(updatedReviews);

      const distribution = {
        5: 0,
        4: 0,
        3: 0,
        2: 0,
        1: 0,
      };

      updatedReviews.forEach((review) => {
        distribution[review.rating]++;
      });

      const total = updatedReviews.length;

      const average = total
        ? updatedReviews.reduce(
          (sum, review) => sum + Number(review.rating),
          0
        ) / total
        : 0;

      setSummary({
        average,
        count: total,
        distribution,
      });
    } catch (error) {
      setConfirmDeleteId(null);

      setNotice({
        type: "error",
        text: error.message || "Unable to delete your review.",
      });
    }
  }

  async function handleHelpful(id) {
    if (!requireLogin()) return;

    try {
      await toggleHelpfulApi(id);

      // Reload reviews from MySQL
      const updatedReviews = await fetchReviews(
        targetType,
        targetSlug
      );

      setReviews(updatedReviews);

      const distribution = {
        5: 0,
        4: 0,
        3: 0,
        2: 0,
        1: 0,
      };

      updatedReviews.forEach((review) => {
        distribution[review.rating]++;
      });

      const total = updatedReviews.length;

      const average = total
        ? updatedReviews.reduce(
          (sum, review) => sum + Number(review.rating),
          0
        ) / total
        : 0;

      setSummary({
        average,
        count: total,
        distribution,
      });
    } catch (error) {
      setNotice({
        type: "error",
        text: error.message || "Unable to update helpful vote.",
      });
    }
  }

  // Sort without mutating the original reviews array.
  const sortedReviews = [...reviews].sort((a, b) => {
    const newest =
      (Date.parse(b.createdAt) || 0) -
      (Date.parse(a.createdAt) || 0);

    switch (sortBy) {
      case "highest":
        return b.rating - a.rating || newest;

      case "lowest":
        return a.rating - b.rating || newest;

      case "helpful":
        return (
          getHelpfulCount(b) -
          getHelpfulCount(a) ||
          newest
        );

      case "newest":
      default:
        return newest;
    }
  });

  // Identical initial markup on server and client.
  if (!mounted) {
    return (
      <section
        className="rounded-2xl bg-cream p-5 sm:p-8"
        aria-busy="true"
      >
        <h2 className="font-display text-3xl font-semibold text-forest">
          Traveller reviews
        </h2>

        <p className="mt-3 text-sm text-forest/60">
          Loading reviews...
        </p>
      </section>
    );
  }

  return (
    <section
      id={formId}
      className="scroll-mt-24 rounded-2xl bg-cream p-4 text-forest sm:p-6 lg:p-8"
      aria-labelledby={`${formId}-heading`}
    >
      {/* Section heading */}

      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-forest/60">
            Community experiences
          </p>

          <h2
            id={`${formId}-heading`}
            className="font-display text-3xl font-semibold sm:text-4xl"
          >
            Traveller reviews
          </h2>

          <p className="mt-2 text-sm text-forest/65">
            Discover what other travellers think about{" "}
            {targetName || "this experience"}.
          </p>
        </div>

        <button
          type="button"
          onClick={
            showForm
              ? closeReviewForm
              : openReviewForm
          }
          aria-expanded={showForm}
          aria-controls={`${formId}-form`}
          className="shrink-0 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-forest/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
        >
          {showForm
            ? "Close form"
            : ownReview
              ? "Edit your review"
              : "Write a review"}
        </button>
      </div>

      {/* Rating summary */}

      <div className="grid gap-6 rounded-2xl border border-forest/10 bg-white p-5 sm:grid-cols-2 sm:p-7">

        {/* Average rating */}

        <div className="flex flex-col items-center justify-center text-center">
          {summary.count > 0 ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-5xl font-semibold sm:text-6xl">
                  {summary.average.toFixed(1)}
                </span>

                <span className="text-xl text-forest/45">
                  / 5
                </span>
              </div>

              <div className="mt-3">
                <StarDisplay
                  rating={summary.average}
                  size="text-2xl"
                />
              </div>

              <p className="mt-2 text-sm text-forest/60">
                Based on {summary.count}{" "}
                {summary.count === 1
                  ? "review"
                  : "reviews"}
              </p>
            </>
          ) : (
            <>
              <StarDisplay
                rating={0}
                size="text-3xl"
              />

              <h3 className="mt-3 font-display text-2xl font-semibold">
                Not rated yet
              </h3>

              <p className="mt-2 text-sm text-forest/60">
                Be the first to share your experience.
              </p>
            </>
          )}
        </div>

        {/* Rating distribution */}

        <div className="space-y-3">
          {[5, 4, 3, 2, 1].map((star) => {
            const count =
              summary.distribution[star] || 0;

            const percentage =
              summary.count > 0
                ? (count / summary.count) * 100
                : 0;

            return (
              <div
                key={star}
                className="flex items-center gap-3"
              >
                <span className="w-8 shrink-0 text-sm font-medium">
                  {star}{" "}
                  <span className="text-amber-500">
                    ★
                  </span>
                </span>

                <div
                  className="h-2.5 flex-1 overflow-hidden rounded-full bg-forest/10"
                  role="progressbar"
                  aria-label={`${star}-star reviews`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(
                    percentage
                  )}
                >
                  <div
                    className="h-full rounded-full bg-forest transition-all duration-500"
                    style={{
                      width: `${percentage}%`,
                    }}
                  />
                </div>

                <span className="w-7 text-right text-xs text-forest/60">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Success and error notifications */}

      {notice && (
        <div
          role={
            notice.type === "error"
              ? "alert"
              : "status"
          }
          className={`mt-5 flex items-center justify-between gap-3 rounded-xl border p-4 text-sm ${notice.type === "success"
            ? "border-green-200 bg-green-50 text-green-800"
            : "border-red-200 bg-red-50 text-red-700"
            }`}
        >
          <span>{notice.text}</span>

          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-xl leading-none"
          >
            ×
          </button>
        </div>
      )}

      {/* Review form */}

      {showForm && (
        <form
          id={`${formId}-form`}
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 rounded-2xl border border-forest/10 bg-white p-5 sm:p-7"
        >
          <h3 className="font-display text-2xl font-semibold">
            {editing
              ? "Edit your review"
              : "Share your experience"}
          </h3>

          <p className="mt-1 text-sm text-forest/60">
            Help fellow travellers make better decisions.
          </p>

          {/* Interactive star picker */}

          <fieldset className="mt-6">
            <legend className="text-sm font-semibold">
              Your overall rating
            </legend>

            <div
              className="mt-2 flex flex-wrap items-center gap-2"
              onMouseLeave={() => setHoverRating(0)}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() =>
                    setHoverRating(star)
                  }
                  onClick={() =>
                    updateField("rating", star)
                  }
                  aria-label={`Rate ${star} out of 5 stars`}
                  aria-pressed={form.rating === star}
                  className={`rounded-md px-1 text-4xl leading-none transition hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${star <=
                    (hoverRating || form.rating)
                    ? "text-amber-500"
                    : "text-forest/15"
                    }`}
                >
                  ★
                </button>
              ))}

              <span className="ml-1 text-sm font-medium text-forest/70">
                {RATING_LABELS[
                  hoverRating || form.rating
                ] || "Select a rating"}
              </span>
            </div>

            <FieldError message={errors.rating} />
          </fieldset>

          {/* Review text */}

          <div className="mt-6">
            <label
              htmlFor={`${formId}-text`}
              className="text-sm font-semibold"
            >
              Your review
            </label>

            <textarea
              id={`${formId}-text`}
              rows={5}
              value={form.text}
              maxLength={600}
              required
              aria-invalid={Boolean(errors.text)}
              onChange={(event) =>
                updateField(
                  "text",
                  event.target.value
                )
              }
              placeholder="What did you enjoy? What should other travellers know?"
              className="mt-2 w-full resize-y rounded-xl border border-forest/20 bg-cream/50 px-4 py-3 text-sm leading-relaxed outline-none transition placeholder:text-forest/40 focus:border-forest focus:ring-2 focus:ring-leaf"
            />

            <div className="mt-1 flex items-center justify-between gap-2 text-xs text-forest/55">
              <span>Minimum 20 characters</span>

              <span>
                {form.text.length}/600
              </span>
            </div>

            <FieldError message={errors.text} />
          </div>

          {/* Visit information */}

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`${formId}-month`}
                className="text-sm font-semibold"
              >
                Month visited
              </label>

              <input
                id={`${formId}-month`}
                type="month"
                value={form.visitMonth}
                max={getCurrentMonth()}
                required
                aria-invalid={Boolean(
                  errors.visitMonth
                )}
                onChange={(event) =>
                  updateField(
                    "visitMonth",
                    event.target.value
                  )
                }
                className="mt-2 block w-full min-w-0 rounded-xl border border-forest/20 bg-cream/50 px-4 py-3 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-leaf"
              />

              <FieldError
                message={errors.visitMonth}
              />
            </div>

            <div>
              <label
                htmlFor={`${formId}-company`}
                className="text-sm font-semibold"
              >
                Travelled with
              </label>

              <select
                id={`${formId}-company`}
                value={form.travelledWith}
                required
                aria-invalid={Boolean(
                  errors.travelledWith
                )}
                onChange={(event) =>
                  updateField(
                    "travelledWith",
                    event.target.value
                  )
                }
                className="mt-2 block w-full rounded-xl border border-forest/20 bg-cream/50 px-4 py-3 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-leaf"
              >
                <option value="">
                  Select an option
                </option>

                {TRAVELLED_WITH_OPTIONS.map(
                  (option) => (
                    <option
                      key={option}
                      value={option}
                    >
                      {option}
                    </option>
                  )
                )}
              </select>

              <FieldError
                message={errors.travelledWith}
              />
            </div>
          </div>

          {/* General validation errors */}

          <FieldError
            message={
              errors.general ||
              errors.targetType ||
              errors.targetSlug ||
              errors.userEmail ||
              errors.userName
            }
          />

          {/* Edit confirmation */}

          {confirmEdit && (
            <div
              role="group"
              aria-label="Confirm review update"
              className="mt-5 rounded-xl border border-forest/15 bg-leaf/20 p-4"
            >
              <p className="text-sm font-semibold">
                Save changes to your review?
              </p>

              <p className="mt-1 text-xs text-forest/65">
                This will replace your previous review.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={persistReview}
                  className="rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white hover:bg-forest/90"
                >
                  Confirm update
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setConfirmEdit(false)
                  }
                  className="rounded-full border border-forest/20 px-4 py-2 text-xs font-semibold hover:bg-cream"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Form buttons */}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={confirmEdit}
              className="rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {editing
                ? "Save changes"
                : "Submit review"}
            </button>

            <button
              type="button"
              onClick={closeReviewForm}
              className="rounded-full border border-forest/20 px-6 py-3 text-sm font-semibold transition hover:bg-cream"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Review list heading and sorting */}

      <div className="mb-4 mt-8 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-2xl font-semibold">
          All reviews ({summary.count})
        </h3>

        {reviews.length > 0 && (
          <div className="flex items-center gap-2">
            <label
              htmlFor={`${formId}-sort`}
              className="text-xs text-forest/60"
            >
              Sort by
            </label>

            <select
              id={`${formId}-sort`}
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value)
              }
              className="rounded-full border border-forest/15 bg-white px-4 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-leaf"
            >
              <option value="newest">
                Newest
              </option>

              <option value="highest">
                Highest rated
              </option>

              <option value="lowest">
                Lowest rated
              </option>

              <option value="helpful">
                Most helpful
              </option>
            </select>
          </div>
        )}
      </div>

      {/* Empty state */}

      {sortedReviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-forest/20 bg-white/70 px-5 py-12 text-center">
          <div
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-leaf/30 text-3xl"
            aria-hidden="true"
          >
            ☆
          </div>

          <h3 className="mt-4 font-display text-2xl font-semibold">
            No reviews yet. Be the first!
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-forest/60">
            Your experience could help someone discover
            their next favourite place in Maharashtra.
          </p>

          {!showForm && (
            <button
              type="button"
              onClick={openReviewForm}
              className="mt-5 rounded-full bg-leaf px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-leaf/80"
            >
              Write the first review
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {sortedReviews.map((review) => {
            const isAuthor =
              Boolean(user?.id) &&
              String(review.userId) === String(user.id);

            const hasVoted =
              Boolean(user?.id) && Boolean(review.hasVoted);

            return (
              <article
                key={review.id}
                className="rounded-2xl border border-forest/10 bg-white p-5 transition-shadow hover:shadow-md sm:p-6"
              >
                {/* Author information */}

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <ReviewAvatar
                      key={`${review.id}-${review.userAvatar}`}
                      name={review.userName}
                      avatar={review.userAvatar}
                    />

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="break-words text-sm font-semibold">
                          {review.userName ||
                            "Traveller"}
                        </h4>

                        {isAuthor && (
                          <span className="rounded-full bg-leaf/30 px-2 py-0.5 text-[10px] font-semibold">
                            You
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-forest/55">
                        {formatRelativeDate(
                          review.createdAt
                        )}

                        {review.updatedAt &&
                          " · Edited"}
                      </p>
                    </div>
                  </div>

                  <StarDisplay
                    rating={review.rating}
                    size="text-lg"
                  />
                </div>

                {/* Visit metadata */}

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-cream px-3 py-1 text-xs text-forest/75">
                    Visited{" "}
                    {formatVisitMonth(
                      review.visitMonth
                    )}
                  </span>

                  <span className="rounded-full bg-cream px-3 py-1 text-xs text-forest/75">
                    {review.travelledWith}
                  </span>
                </div>

                {/* User-generated text.
                    React escapes the text automatically. */}

                <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-forest/80">
                  {review.text}
                </p>

                {/* Review actions */}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-forest/10 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleHelpful(review.id)
                    }
                    disabled={isAuthor}
                    aria-pressed={hasVoted}
                    title={
                      isAuthor
                        ? "You cannot vote on your own review"
                        : "Mark this review as helpful"
                    }
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${hasVoted
                      ? "border-forest bg-leaf/40 text-forest"
                      : "border-forest/15 text-forest/70 hover:bg-cream"
                      }`}
                  >
                    <span aria-hidden="true">
                      ♡
                    </span>

                    Helpful ({getHelpfulCount(review)})
                  </button>

                  {isAuthor && (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          openReviewForm();

                          requestAnimationFrame(() => {
                            document
                              .getElementById(formId)
                              ?.scrollIntoView({
                                block: "start",
                              });
                          });
                        }}
                        className="rounded px-2 py-1 text-xs font-semibold text-forest hover:underline"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDeleteId(
                            review.id
                          )
                        }
                        className="rounded px-2 py-1 text-xs font-semibold text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>

                {/* Delete confirmation */}

                {isAuthor &&
                  confirmDeleteId === review.id && (
                    <div
                      role="group"
                      aria-label="Confirm review deletion"
                      className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4"
                    >
                      <p className="text-sm font-semibold text-red-800">
                        Delete this review?
                      </p>

                      <p className="mt-1 text-xs text-red-700">
                        This action cannot be undone.
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(review.id)
                          }
                          className="rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          Yes, delete
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDeleteId(null)
                          }
                          className="rounded-full border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-700"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
