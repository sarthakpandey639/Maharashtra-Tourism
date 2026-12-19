"use client";

import { useEffect, useState } from "react";
import { fetchReviews } from "../utils/reviewsApi";

export default function RatingBadge({
  targetType = "destination",
  targetSlug,
  showEmpty = false,
  className = "",
}) {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    let active = true;

    async function refreshRating() {
      if (!targetSlug) {
        setSummary({ average: 0, count: 0 });
        return;
      }

      try {
        const reviews = await fetchReviews(targetType, targetSlug);

        if (!active) return;

        const count = reviews.length;

        const average = count
          ? reviews.reduce(
              (total, review) => total + Number(review.rating),
              0
            ) / count
          : 0;

        setSummary({ average, count });
      } catch (error) {
        console.error("Failed to load rating:", error);

        if (active) {
          setSummary({ average: 0, count: 0 });
        }
      }
    }

    refreshRating();

    return () => {
      active = false;
    };
  }, [targetType, targetSlug]);

  if (!summary) {
    return null;
  }

  if (summary.count === 0) {
    if (!showEmpty) {
      return null;
    }

    return (
      <span
        className={`inline-flex items-center rounded-full bg-cream px-3 py-1 text-xs font-medium text-forest/60 ${className}`}
      >
        No reviews yet
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-leaf/30 px-3 py-1 text-sm font-semibold text-forest ${className}`}
      aria-label={`${summary.average.toFixed(1)} out of 5 stars, based on ${summary.count} reviews`}
    >
      <span
        className="text-base text-amber-500"
        aria-hidden="true"
      >
        ★
      </span>

      <span>{summary.average.toFixed(1)}</span>

      <span className="text-xs font-normal text-forest/60">
        ({summary.count})
      </span>
    </span>
  );
}