"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import BookmarkButton from "./BookmarkButton";
import RatingBadge from "./RatingBadge";
import { fetchReviews } from "../utils/reviewsApi";

export default function DestinationsGrid({ destinations }) {
  const [sortBy, setSortBy] = useState("default");
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    let active = true;

    async function refreshReviews() {
      try {
        const results = await Promise.all(
          destinations.map((destination) =>
            fetchReviews("destination", destination.slug)
          )
        );

        if (active) {
          setReviews(results.flat());
        }
      } catch (error) {
        console.error("Failed to load destination reviews:", error);

        if (active) {
          setReviews([]);
        }
      }
    }

    refreshReviews();

    return () => {
      active = false;
    };
  }, [destinations]);

  // Calculate rating statistics in one pass.
  const ratingMap = useMemo(() => {
    const map = new Map();

    reviews.forEach((review) => {
      if (review.targetType !== "destination") {
        return;
      }

      const current = map.get(review.targetSlug) || {
        total: 0,
        count: 0,
      };

      current.total += Number(review.rating);
      current.count += 1;

      map.set(review.targetSlug, current);
    });

    return map;
  }, [reviews]);

  function getRating(slug) {
    const stats = ratingMap.get(slug);

    return stats ? stats.total / stats.count : 0;
  }

  function getReviewCount(slug) {
    return ratingMap.get(slug)?.count || 0;
  }

  // Preserve the original order unless sorting is selected.
  const sortedDestinations = [...destinations];

  if (sortBy === "top-rated") {
    sortedDestinations.sort((a, b) => {
      const ratingDifference =
        getRating(b.slug) - getRating(a.slug);

      if (ratingDifference !== 0) {
        return ratingDifference;
      }

      return getReviewCount(b.slug) - getReviewCount(a.slug);
    });
  }

  if (sortBy === "most-reviewed") {
    sortedDestinations.sort(
      (a, b) => getReviewCount(b.slug) - getReviewCount(a.slug)
    );
  }

  if (sortBy === "name-asc") {
    sortedDestinations.sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }

  if (sortBy === "name-desc") {
    sortedDestinations.sort((a, b) =>
      b.name.localeCompare(a.name)
    );
  }

  return (
    <>
      {/* Sorting controls */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/10 bg-white px-4 py-3 sm:px-5">
        <p
          aria-live="polite"
          className="text-sm text-forest/65"
        >
          Showing {sortedDestinations.length} destinations
        </p>

        <div className="flex items-center gap-3">
          <label
            htmlFor="destination-sort"
            className="text-sm font-medium text-forest"
          >
            Sort by
          </label>

          <select
            id="destination-sort"
            value={sortBy}
            onChange={(event) =>
              setSortBy(event.target.value)
            }
            className="rounded-full border border-forest/20 bg-cream px-4 py-2.5 text-sm font-medium text-forest outline-none focus:ring-2 focus:ring-leaf"
          >
            <option value="default">Default</option>
            <option value="top-rated">Top Rated</option>
            <option value="most-reviewed">Most Reviewed</option>
            <option value="name-asc">Name: A–Z</option>
            <option value="name-desc">Name: Z–A</option>
          </select>
        </div>
      </div>

      {sortBy === "top-rated" && ratingMap.size === 0 && (
        <p className="mb-5 rounded-xl bg-leaf/20 px-4 py-3 text-sm text-forest/70">
          No destinations have been reviewed yet.
          Ratings will appear as travellers submit their reviews.
        </p>
      )}

      {/* Original destination card layout */}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sortedDestinations.map((destination) => (
          <article
            key={destination.slug}
            className="group overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="relative h-56 overflow-hidden">
              <Link href={`/destinations/${destination.slug}`}>
                <img
                  src={`/images/${encodeURIComponent(destination.image)}`}
                  alt={destination.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </Link>

              <span className="absolute left-4 top-4 rounded-full bg-forest/85 px-3 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur">
                {destination.category}
              </span>

              <BookmarkButton
                slug={destination.slug}
                name={destination.name}
              />
            </div>

            <div className="p-5">
              <Link href={`/destinations/${destination.slug}`}>
                <h3 className="font-display text-2xl font-semibold text-forest hover:text-leaf">
                  {destination.name}
                </h3>
              </Link>

              <div className="mt-2">
                <RatingBadge
                  targetType="destination"
                  targetSlug={destination.slug}
                  showEmpty
                />
              </div>

              <p className="mt-2 text-sm leading-6 text-forest/70">
                {destination.description}
              </p>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}