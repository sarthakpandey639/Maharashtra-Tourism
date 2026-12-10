"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import destinations from "../data/destinations";
import experiences from "../data/experiences";
import { getReviewsByUser, deleteReview, subscribeToReviews } from "../utils/reviews";

export default function MyReviews({ userEmail }) {
  const [reviews, setReviews] = useState([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function refresh() {
      setReviews(userEmail ? getReviewsByUser(userEmail) : []);
      setReady(true);
    }
    refresh();
    setError("");
    return subscribeToReviews(refresh);
  }, [userEmail]);

  function handleDelete(id) {
    if (!userEmail || !window.confirm("Delete this review permanently?")) return;
    setError("");
    const result = deleteReview(id, userEmail);
    if (!result.success) setError(result.error || "Unable to delete review.");
  }

  return (
    <section className="border-t border-forest/15 pt-6" aria-labelledby="my-reviews-heading">
      <h2 id="my-reviews-heading" className="font-display text-2xl font-semibold text-forest">
        My Reviews {ready && `(${reviews.length})`}
      </h2>
      <p className="mt-1 text-sm text-forest/70">Manage your destination and experience reviews.</p>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {!ready ? (
        <p className="mt-4 text-sm text-forest/70">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <div className="mt-4 rounded-xl bg-cream/60 p-5 text-sm text-forest/70">
          <p>You haven't written any reviews yet.</p>
          <div className="mt-3 flex flex-wrap gap-4">
            <Link href="/destinations" className="font-semibold underline">Explore destinations</Link>
            <Link href="/experiences" className="font-semibold underline">Explore experiences</Link>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {reviews.map((review) => {
            const isExperience = review.targetType === "experience";
            const target = isExperience
              ? experiences.find((item) => item.id === review.targetSlug)
              : destinations.find((item) => item.slug === review.targetSlug);
            const name = target?.title || target?.name || review.targetSlug;
            const href = isExperience
              ? `/experiences#experience-${encodeURIComponent(review.targetSlug)}`
              : `/destinations/${encodeURIComponent(review.targetSlug)}`;
            return (
              <article key={review.id} className="rounded-xl border border-forest/15 bg-cream/40 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-forest/60">{review.targetType}</p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-forest">
                      {target ? <Link href={href} className="hover:underline">{name}</Link> : name}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-amber-700" aria-label={`${review.rating} out of 5 stars`}>
                      <span aria-hidden="true">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span> {review.rating}/5
                    </p>
                  </div>
                  <button type="button" onClick={() => handleDelete(review.id)} aria-label={`Delete review for ${name}`} className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">
                    Delete review
                  </button>
                </div>
                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-forest">{review.text}</p>
                <p className="mt-3 text-xs text-forest/65">Visited: {review.visitMonth} · {review.travelledWith} · {Array.isArray(review.helpfulBy) ? review.helpfulBy.length : 0} helpful votes</p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}