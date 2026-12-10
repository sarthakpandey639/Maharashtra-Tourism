
"use client";

import { useEffect, useState } from "react";
import {
  getRatingSummary,
  subscribeToReviews,
} from "../utils/reviews";

export default function RatingBadge({
  targetType = "destination",
  targetSlug,
  showEmpty = false,
  className = "",
}) {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    function refreshRating() {
      setSummary(
        getRatingSummary(targetType, targetSlug)
      );
    }

    refreshRating();

    return subscribeToReviews(refreshRating);
  }, [targetType, targetSlug]);

  // Prevent hydration mismatch.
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
