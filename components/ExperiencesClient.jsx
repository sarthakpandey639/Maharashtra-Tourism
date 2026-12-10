
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import experiences from "../data/experiences";
import destinations from "../data/destinations";

import RatingBadge from "./RatingBadge";
import ReviewSection from "./ReviewSection";

// Create a destination lookup for quick access.
const destinationMap = new Map(
  destinations.map((destination) => [
    destination.slug,
    destination,
  ])
);

const TYPES = [
  "All",
  ...new Set(
    experiences.map((experience) => experience.type)
  ),
];

const SEASONS = [
  "All",
  "Monsoon",
  "Winter",
  "Summer",
  "Year-round",
];

const DIFFICULTIES = [
  "All",
  "Easy",
  "Moderate",
  "Hard",
];

const DIFFICULTY_STYLES = {
  Easy: "bg-green-50 text-green-800",
  Moderate: "bg-amber-50 text-amber-800",
  Hard: "bg-red-50 text-red-700",
};

// Encode filenames containing spaces or special characters.
function getImagePath(filename) {
  if (!filename) return null;

  return `/images/${encodeURIComponent(filename)}`;
}

// Extract the number of days from a duration string.
function getTripDays(duration) {
  const days = parseInt(duration, 10);

  return Number.isFinite(days) && days > 0
    ? days
    : 1;
}

// Create the trip planner URL.
function getTripUrl(experience, slugs) {
  const params = new URLSearchParams({
    destinations: slugs.join(","),
    days: String(getTripDays(experience.duration)),
  });

  return `/plan-my-trip?${params.toString()}`;
}

// Image component with a fallback.
function ExperienceImage({
  filename,
  alt,
  className = "",
}) {
  const [failed, setFailed] = useState(false);

  const imagePath = getImagePath(filename);

  if (!imagePath || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-forest/10 text-sm text-forest/60 ${className}`}
      >
        Image unavailable
      </div>
    );
  }

  return (
    <img
      src={imagePath}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

// Reusable filter chips.
function FilterGroup({
  label,
  options,
  value,
  onChange,
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-xs font-semibold uppercase tracking-widest text-forest/60">
        {label}
      </legend>

      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = value === option;

          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option)}
              className={`rounded-full border px-4 py-2 text-xs font-medium transition sm:text-sm ${
                active
                  ? "border-forest bg-forest text-white"
                  : "border-forest/15 bg-white text-forest hover:border-forest hover:bg-leaf/20"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

// Reusable information badge.
function InfoBadge({
  children,
  className = "",
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-cream px-3 py-1.5 text-xs font-medium text-forest ${className}`}
    >
      {children}
    </span>
  );
}

// Individual experience card.
function ExperienceCard({
  experience,
  activeReview,
  onToggleReview,
}) {
  const [showPlaces, setShowPlaces] =
    useState(false);

  const linkedDestinations =
    experience.destinationSlugs
      .map((slug) => destinationMap.get(slug))
      .filter(Boolean);

  const coverDestination =
    linkedDestinations[0];

  // The sunrise trek contains alternative trekking
  // destinations rather than a single combined route.
  const isAlternativeTrek =
    experience.id === "sahyadri-sunrise-trek";

  const [selectedTrek, setSelectedTrek] =
    useState(coverDestination?.slug || "");

  const validSlugs = linkedDestinations.map(
    (destination) => destination.slug
  );

  const tripSlugs = isAlternativeTrek
    ? validSlugs.filter(
        (slug) => slug === selectedTrek
      )
    : validSlugs;

  return (
    <article
      id={experience.id}
      className="group flex scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
    >
      {/* Cover image */}

      <div className="relative h-56 overflow-hidden bg-cream">
        <ExperienceImage
          filename={coverDestination?.image}
          alt={coverDestination?.name || experience.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />

        <span className="absolute left-4 top-4 rounded-full bg-forest px-3 py-1.5 text-xs font-semibold text-white">
          {experience.type}
        </span>

        <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-forest">
          {experience.season}
        </span>
      </div>

      {/* Main card content */}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-forest/50">
            Curated experience
          </span>

          <RatingBadge
            targetType="experience"
            targetSlug={experience.id}
            showEmpty
          />
        </div>

        <h2 className="mt-3 font-display text-2xl font-semibold leading-tight text-forest sm:text-3xl">
          {experience.title}
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-forest/70">
          {experience.tagline}
        </p>

        {/* Duration, difficulty and season */}

        <div className="mt-4 flex flex-wrap gap-2">
          <InfoBadge>
            {experience.duration}
          </InfoBadge>

          <InfoBadge
            className={
              DIFFICULTY_STYLES[
                experience.difficulty
              ] || ""
            }
          >
            {experience.difficulty}
          </InfoBadge>

          <InfoBadge>
            {experience.season}
          </InfoBadge>
        </div>

        {/* Estimated budget */}

        <div className="mt-5 rounded-xl bg-leaf/20 p-4">
          <p className="text-xs font-medium text-forest/60">
            Estimated budget
          </p>

          <p className="mt-1 text-xl font-semibold text-forest">
            {experience.budgetRange}
          </p>

          <p className="mt-1 text-xs text-forest/60">
            Approximate cost per person
          </p>
        </div>

        {/* Highlights */}

        <div className="mt-5">
          <h3 className="text-sm font-semibold text-forest">
            Experience highlights
          </h3>

          <ul className="mt-3 space-y-2">
            {experience.highlights.map(
              (highlight, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-sm leading-relaxed text-forest/75"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 font-bold text-forest"
                  >
                    ✓
                  </span>

                  <span>{highlight}</span>
                </li>
              )
            )}
          </ul>
        </div>

        {/* Travel information */}

        <div className="mt-5 space-y-3 border-t border-forest/10 pt-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-forest/50">
              Start from
            </p>

            <p className="mt-1 text-sm font-medium text-forest">
              {experience.startFrom}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-forest/50">
              Getting there
            </p>

            <p className="mt-1 text-sm leading-relaxed text-forest/70">
              {experience.gettingThere}
            </p>
          </div>
        </div>

        {/* Local travel tip */}

        <div className="mt-5 rounded-xl border-l-4 border-leaf bg-cream p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-forest">
            Local tip
          </p>

          <p className="mt-2 text-sm leading-relaxed text-forest/75">
            {experience.localTip}
          </p>
        </div>

        {/* Keep action buttons aligned at the bottom */}

        <div className="mt-auto pt-6">

          {/* Select an alternative trek */}

          {isAlternativeTrek &&
            linkedDestinations.length > 0 && (
              <div className="mb-4">
                <label
                  htmlFor={`${experience.id}-trek`}
                  className="text-xs font-semibold text-forest"
                >
                  Choose your trek
                </label>

                <select
                  id={`${experience.id}-trek`}
                  value={selectedTrek}
                  onChange={(event) =>
                    setSelectedTrek(
                      event.target.value
                    )
                  }
                  className="mt-2 w-full rounded-xl border border-forest/20 bg-white px-3 py-2.5 text-sm text-forest outline-none focus:ring-2 focus:ring-leaf"
                >
                  {linkedDestinations.map(
                    (destination) => (
                      <option
                        key={destination.slug}
                        value={destination.slug}
                      >
                        {destination.name}
                      </option>
                    )
                  )}
                </select>

                <p className="mt-1.5 text-xs text-forest/60">
                  Choose one trek for this itinerary.
                </p>
              </div>
            )}

          {/* Main action buttons */}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-expanded={showPlaces}
              aria-controls={`${experience.id}-places`}
              onClick={() =>
                setShowPlaces((previous) => !previous)
              }
              className="rounded-full border border-forest px-3 py-3 text-xs font-semibold text-forest transition hover:bg-cream sm:text-sm"
            >
              {showPlaces
                ? "Hide places"
                : `View places (${linkedDestinations.length})`}
            </button>

            {tripSlugs.length > 0 ? (
              <Link
                href={getTripUrl(
                  experience,
                  tripSlugs
                )}
                className="flex items-center justify-center rounded-full bg-forest px-3 py-3 text-center text-xs font-semibold text-white transition hover:bg-forest/90 sm:text-sm"
              >
                Add to my trip
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="cursor-not-allowed rounded-full bg-forest/40 px-3 py-3 text-xs font-semibold text-white"
              >
                Trip unavailable
              </button>
            )}
          </div>

          {/* Expandable destinations */}

          {showPlaces && (
            <div
              id={`${experience.id}-places`}
              className="mt-4 space-y-2 rounded-xl border border-forest/10 bg-cream/60 p-3"
            >
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-forest/60">
                Places to explore
              </p>

              {linkedDestinations.length === 0 && (
                <p className="text-sm text-forest/60">
                  No linked destinations available.
                </p>
              )}

              {linkedDestinations.map(
                (destination) => (
                  <Link
                    key={destination.slug}
                    href={`/destinations/${encodeURIComponent(destination.slug)}`}
                    className="flex items-center gap-3 rounded-xl bg-white p-2 transition hover:bg-leaf/20"
                  >
                    <ExperienceImage
                      filename={destination.image}
                      alt={destination.name}
                      className="h-14 w-16 shrink-0 rounded-lg object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-forest">
                        {destination.name}
                      </p>

                      <p className="mt-1 text-xs text-forest/60">
                        {destination.district}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="pr-1 text-lg text-forest"
                    >
                      →
                    </span>
                  </Link>
                )
              )}
            </div>
          )}

          {/* Experience review button */}

          <button
            type="button"
            aria-expanded={activeReview}
            onClick={() =>
              onToggleReview(experience.id)
            }
            className="mt-3 w-full rounded-full px-3 py-2.5 text-sm font-medium text-forest/70 transition hover:bg-cream hover:text-forest"
          >
            {activeReview
              ? "Close reviews"
              : "Read or write reviews"}
          </button>
        </div>
      </div>
    </article>
  );
}

// Main Experiences page.
export default function ExperiencesClient() {
  const [type, setType] = useState("All");
  const [season, setSeason] = useState("All");
  const [difficulty, setDifficulty] =
    useState("All");

  const [activeReviewId, setActiveReviewId] =
    useState(null);

  const hasFilters =
    type !== "All" ||
    season !== "All" ||
    difficulty !== "All";

  // Combine all three filters.
  const filteredExperiences = useMemo(() => {
    return experiences.filter((experience) => {
      const matchesType =
        type === "All" ||
        experience.type === type;

      const matchesSeason =
        season === "All" ||
        experience.season === season ||
        experience.season === "Year-round";

      const matchesDifficulty =
        difficulty === "All" ||
        experience.difficulty === difficulty;

      return (
        matchesType &&
        matchesSeason &&
        matchesDifficulty
      );
    });
  }, [type, season, difficulty]);

  const activeExperience =
    filteredExperiences.find(
      (experience) =>
        experience.id === activeReviewId
    );

  const heroDestination =
    destinationMap.get("kalsubai-peak");

  function clearFilters() {
    setType("All");
    setSeason("All");
    setDifficulty("All");
    setActiveReviewId(null);
  }

  function changeFilter(setter, value) {
    setter(value);
    setActiveReviewId(null);
  }

  function toggleReviews(experienceId) {
    if (activeReviewId === experienceId) {
      setActiveReviewId(null);
      return;
    }

    setActiveReviewId(experienceId);

    requestAnimationFrame(() => {
      document
        .getElementById("experience-review-panel")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    });
  }

  return (
    <main className="min-h-screen bg-cream text-forest">

      {/* Hero section */}

      <section className="relative isolate flex min-h-[440px] items-center overflow-hidden bg-forest sm:min-h-[500px]">

        {heroDestination?.image && (
          <img
            src={getImagePath(
              heroDestination.image
            )}
            alt=""
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
        )}

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest via-forest/85 to-forest/40" />

        <div className="mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-10 lg:px-16">

          <div className="max-w-3xl">

            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-leaf sm:text-sm">
              Beyond the destination
            </p>

            <h1 className="mt-5 font-display text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-7xl">
              Collect moments,
              <span className="block text-leaf">
                not just destinations.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              From sunrise treks in the Sahyadris
              to quiet coastal escapes, discover
              curated experiences that bring
              Maharashtra to life.
            </p>

            <a
              href="#explore-experiences"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-leaf px-6 py-3.5 text-sm font-semibold text-forest transition hover:bg-white"
            >
              Explore experiences

              <span aria-hidden="true">
                ↓
              </span>
            </a>

            <div className="mt-10 flex flex-wrap gap-6 border-t border-white/20 pt-6 sm:gap-10">

              <div>
                <p className="font-display text-3xl font-semibold text-white">
                  {experiences.length}
                </p>

                <p className="mt-1 text-xs text-white/65">
                  Curated experiences
                </p>
              </div>

              <div>
                <p className="font-display text-3xl font-semibold text-white">
                  {TYPES.length - 1}
                </p>

                <p className="mt-1 text-xs text-white/65">
                  Experience types
                </p>
              </div>

              <div>
                <p className="font-display text-3xl font-semibold text-white">
                  4
                </p>

                <p className="mt-1 text-xs text-white/65">
                  Seasonal options
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Experiences and filters */}

      <section
        id="explore-experiences"
        className="mx-auto max-w-[1440px] scroll-mt-6 px-5 py-12 sm:px-10 lg:px-16 lg:py-16"
      >

        {/* Section introduction */}

        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-forest/55">
            Travel your way
          </p>

          <h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl lg:text-5xl">
            Find your next experience
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-forest/70 sm:text-base">
            Choose what you want to do, when you
            want to travel and how adventurous
            you feel. We will help you discover
            the right experience.
          </p>
        </div>

        {/* Filter panel */}

        <div className="rounded-2xl border border-forest/10 bg-white p-5 shadow-sm sm:p-7">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

            <h3 className="font-display text-xl font-semibold">
              Filter experiences
            </h3>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-full border border-forest/20 px-4 py-2 text-xs font-semibold text-forest transition hover:bg-cream"
              >
                Clear all filters ×
              </button>
            )}
          </div>

          <FilterGroup
            label="Experience type"
            options={TYPES}
            value={type}
            onChange={(value) =>
              changeFilter(setType, value)
            }
          />

          <div className="mt-6 grid gap-6 border-t border-forest/10 pt-6 lg:grid-cols-2">

            <FilterGroup
              label="Best season"
              options={SEASONS}
              value={season}
              onChange={(value) =>
                changeFilter(setSeason, value)
              }
            />

            <FilterGroup
              label="Difficulty"
              options={DIFFICULTIES}
              value={difficulty}
              onChange={(value) =>
                changeFilter(
                  setDifficulty,
                  value
                )
              }
            />
          </div>
        </div>

        {/* Result count */}

        <div className="mb-5 mt-8 flex flex-wrap items-center justify-between gap-3">

          <p
            aria-live="polite"
            className="text-sm font-medium text-forest/70"
          >
            Showing{" "}
            <span className="font-bold text-forest">
              {filteredExperiences.length}
            </span>{" "}
            of {experiences.length} experiences
          </p>

          {hasFilters && (
            <span className="rounded-full bg-leaf/30 px-3 py-1 text-xs font-medium">
              Filters applied
            </span>
          )}
        </div>

        {/* Empty state */}

        {filteredExperiences.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-forest/20 bg-white px-6 py-16 text-center">

            <div
              aria-hidden="true"
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-leaf/30 text-3xl"
            >
              ⌕
            </div>

            <h3 className="mt-5 font-display text-3xl font-semibold">
              No experiences found
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-forest/65">
              Try a different combination of
              experience type, season and
              difficulty.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest/90"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">

            {filteredExperiences.map(
              (experience) => (
                <ExperienceCard
                  key={experience.id}
                  experience={experience}
                  activeReview={
                    activeReviewId === experience.id
                  }
                  onToggleReview={toggleReviews}
                />
              )
            )}
          </div>
        )}

        {/* Experience review panel */}

        {activeExperience && (
          <div
            id="experience-review-panel"
            className="mt-10 scroll-mt-8 rounded-2xl border border-forest/10 bg-white p-3 shadow-sm sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-3 pb-5 pt-3 sm:px-5">

              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-forest/50">
                  Experience reviews
                </p>

                <h2 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">
                  {activeExperience.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  const previousId =
                    activeReviewId;

                  setActiveReviewId(null);

                  requestAnimationFrame(() => {
                    document
                      .getElementById(previousId)
                      ?.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                      });
                  });
                }}
                className="rounded-full border border-forest/15 px-4 py-2 text-sm font-medium transition hover:bg-cream"
              >
                Close ×
              </button>
            </div>

            <ReviewSection
              key={activeExperience.id}
              targetType="experience"
              targetSlug={activeExperience.id}
              targetName={activeExperience.title}
            />
          </div>
        )}

        {/* Budget and travel disclaimer */}

        <p className="mt-8 text-center text-xs leading-relaxed text-forest/55">
          Budgets are approximate per-person
          estimates. Actual costs, weather,
          availability and travel conditions
          may vary. Year-round experiences
          appear in seasonal searches as well.
        </p>
      </section>

      {/* Bottom call to action */}

      <section className="bg-forest px-5 py-14 text-center sm:px-10 sm:py-20">

        <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
          Your journey starts here
        </p>

        <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-semibold text-white sm:text-5xl">
          Make Maharashtra your next adventure.
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
          Combine your favourite destinations
          and experiences into a personalised
          travel itinerary.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">

          <Link
            href="/plan-my-trip"
            className="rounded-full bg-leaf px-6 py-3 text-sm font-semibold text-forest transition hover:bg-white"
          >
            Plan my trip
          </Link>

          <Link
            href="/destinations"
            className="rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Explore destinations
          </Link>
        </div>
      </section>
    </main>
  );
}
