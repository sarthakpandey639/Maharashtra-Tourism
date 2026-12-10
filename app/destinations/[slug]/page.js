
import Link from "next/link";
import { notFound } from "next/navigation";
import destinations from "../../../data/destinations";
import tourismPlaces from "../../../data/tourismPlaces";
import BookmarkButton from "../../../components/BookmarkButton";
import destinationDetails from "../../../data/destinationDetails";
import RatingBadge from "../../../components/RatingBadge";
import ReviewSection from "../../../components/ReviewSection";

function getCoords(destination) {
  const matched = tourismPlaces.find(
    (p) => p.name.toLowerCase() === destination.name.toLowerCase()
  );

  if (
    typeof destination.latitude === "number" &&
    typeof destination.longitude === "number"
  ) {
    return {
      latitude: destination.latitude,
      longitude: destination.longitude,
      hasExactCoords: true,
    };
  }

  if (
    typeof matched?.latitude === "number" &&
    typeof matched?.longitude === "number"
  ) {
    return {
      latitude: matched.latitude,
      longitude: matched.longitude,
      hasExactCoords: true,
    };
  }

  return {
    latitude: null,
    longitude: null,
    hasExactCoords: false,
  };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const destination = destinations.find((d) => d.slug === slug);

  if (!destination) {
    return { title: "Destination Not Found" };
  }

  return {
    title: destination.name,
    description: destination.description,
  };
}

export default async function DestinationDetailPage({ params }) {
  const { slug } = await params;
  const destination = destinations.find((d) => d.slug === slug);

  if (!destination) {
    notFound();
  }

  const { latitude, longitude, hasExactCoords } =
    getCoords(destination);

  let details = destinationDetails[destination.slug] ?? {};

  try {
    const apiRes = await fetch(
      `http://localhost:8080/vizitorz-api/destination.php?slug=${encodeURIComponent(
        destination.slug
      )}`,
      { cache: "no-store" }
    );

    if (apiRes.ok) {
      details = await apiRes.json();
    }
  } catch {
    // Falls back cleanly to data/destinationDetails.js if Apache is off
  }

  const district = destination.district ?? "Maharashtra";

  const bestTime =
    destination.bestTime ??
    details.bestTime ??
    "October to February";

  const duration =
    destination.duration ??
    details.duration ??
    "1–2 Days";

  const budget =
    destination.budget ??
    details.budget ??
    "₹2,000 – ₹6,000";

  const about =
    destination.about ??
    details.about ??
    destination.description;

  const highlights =
    Array.isArray(destination.highlights) &&
    destination.highlights.length > 0
      ? destination.highlights
      : details.highlights ?? [
          destination.category,
          destination.name,
          "Scenic Views",
        ];

  const howToReach = {
    air:
      destination.howToReach?.air ??
      details.howToReach?.air ??
      "Nearest major airport in Mumbai or Pune.",

    rail:
      destination.howToReach?.rail ??
      details.howToReach?.rail ??
      "Connected via nearby railway stations across Maharashtra.",

    road:
      destination.howToReach?.road ??
      details.howToReach?.road ??
      "Accessible by state highways, MSRTC buses, and private cabs.",
  };

  const sameCategory = destinations.filter(
    (d) =>
      d.category === destination.category &&
      d.slug !== destination.slug
  );

  const others = destinations.filter(
    (d) =>
      d.category !== destination.category &&
      d.slug !== destination.slug
  );

  const relatedDestinations = [
    ...sameCategory,
    ...others,
  ].slice(0, 3);

  const placeQuery = encodeURIComponent(
    `${destination.name}, ${district}, Maharashtra`
  );

  const googleMapsUrl = hasExactCoords
    ? `https://www.google.com/maps?q=${latitude},${longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${placeQuery}`;

  const embedMapUrl = hasExactCoords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${
        longitude - 0.05
      },${latitude - 0.05},${longitude + 0.05},${
        latitude + 0.05
      }&layer=mapnik&marker=${latitude},${longitude}`
    : `https://maps.google.com/maps?q=${placeQuery}&output=embed`;

  return (
    <main className="min-h-screen bg-[#0f1a16] pb-20 text-[#f3f4f6]">

      {/* Hero section */}

      <section className="relative flex min-h-[520px] w-full flex-col justify-between overflow-hidden lg:min-h-[580px]">
        <img
          src={`/images/${encodeURIComponent(destination.image)}`}
          alt={destination.name}
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#0f1a16] via-[#0f1a16]/55 to-[#0f1a16]/30" />

        <div className="absolute inset-0 bg-gradient-to-r from-[#0f1a16]/80 via-[#0f1a16]/25 to-transparent" />

        <div className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-7 sm:px-8">

          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-4 py-2 text-sm font-medium text-white/90 backdrop-blur-md transition hover:border-[#d9f99d]/50 hover:bg-black/55 hover:text-[#d9f99d]"
          >
            <span aria-hidden="true">&larr;</span>
            Back to Destinations
          </Link>

          <div className="relative">
            <BookmarkButton
              slug={destination.slug}
              name={destination.name}
            />
          </div>
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pb-12 pt-24 sm:px-8 md:flex-row md:items-end md:justify-between">

          <div className="max-w-2xl">
            <span className="inline-block rounded-full border border-[#d9f99d]/35 bg-[#d9f99d]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#d9f99d] backdrop-blur-sm">
              {destination.category}
            </span>

            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-white sm:text-6xl">
              {destination.name}
            </h1>

            <p className="mt-3 text-base leading-7 text-white/80 sm:text-lg">
              {destination.description}
            </p>
          </div>

          {/* Real rating from user reviews */}

          <RatingBadge
            targetType="destination"
            targetSlug={destination.slug}
            showEmpty
            className="!bg-cream !text-forest"
          />
        </div>
      </section>

      {/* Destination information cards */}

      <section className="mx-auto max-w-6xl px-5 sm:px-8">

        <div className="grid grid-cols-1 divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#162620] shadow-xl sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">

          {/* Location */}

          <div className="flex items-center gap-4 p-5">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#d9f99d]/10 text-[#d9f99d]">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 21s-6-5.686-6-10a6 6 0 1112 0c0 4.314-6 10-6 10z"
                />
                <circle cx="12" cy="11" r="2.2" />
              </svg>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider text-white/55">
                Location
              </p>

              <p className="mt-0.5 text-sm font-semibold text-white">
                {district}
              </p>
            </div>
          </div>

          {/* Best time */}

          <div className="flex items-center gap-4 p-5">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#d9f99d]/10 text-[#d9f99d]">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="12" cy="12" r="9" />

                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 7v5l3 2"
                />
              </svg>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider text-white/55">
                Best Time
              </p>

              <p className="mt-0.5 text-sm font-semibold text-white">
                {bestTime}
              </p>
            </div>
          </div>

          {/* Ideal duration */}

          <div className="flex items-center gap-4 p-5">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#d9f99d]/10 text-[#d9f99d]">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <rect
                  x="3"
                  y="5"
                  width="18"
                  height="16"
                  rx="2"
                />

                <path
                  strokeLinecap="round"
                  d="M16 3v4M8 3v4M3 10h18"
                />
              </svg>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider text-white/55">
                Ideal Duration
              </p>

              <p className="mt-0.5 text-sm font-semibold text-white">
                {duration}
              </p>
            </div>
          </div>

          {/* Approximate budget */}

          <div className="flex items-center gap-4 p-5">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#d9f99d]/10 text-[#d9f99d]">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M7 6h10M7 10h10M11 6c2.5 0 4 1.3 4 3.5S13.5 13 11 13H7l6.5 6"
                />
              </svg>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider text-white/55">
                Approx. Budget
              </p>

              <p className="mt-0.5 text-sm font-semibold text-white">
                {budget}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main destination content */}

      <section className="mx-auto mt-12 grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-3">

        <div className="space-y-10 lg:col-span-2">

          {/* About */}

          <div>
            <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
              About {destination.name}
            </h2>

            <p className="mt-4 whitespace-pre-line text-base leading-8 text-white/75">
              {about}
            </p>
          </div>

          {/* Highlights */}

          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              Top Highlights
            </h2>

            <div className="mt-4 flex flex-wrap gap-3">
              {highlights.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/15 bg-[#162620] px-4 py-2 text-sm font-medium text-white/90 transition hover:border-[#d9f99d]/45 hover:text-[#d9f99d]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* How to reach */}

          <div className="rounded-2xl border border-white/10 bg-[#162620] p-6 sm:p-7">

            <h2 className="font-display text-2xl font-semibold text-white">
              How to Reach
            </h2>

            <div className="mt-5 space-y-4 text-sm sm:text-base">

              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 font-semibold text-[#d9f99d]">
                  ✈
                </span>

                <p className="text-white/80">
                  <strong className="text-white">
                    By Air:
                  </strong>{" "}
                  {howToReach.air}
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 font-semibold text-[#d9f99d]">
                  🚆
                </span>

                <p className="text-white/80">
                  <strong className="text-white">
                    By Rail:
                  </strong>{" "}
                  {howToReach.rail}
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 font-semibold text-[#d9f99d]">
                  🚗
                </span>

                <p className="text-white/80">
                  <strong className="text-white">
                    By Road:
                  </strong>{" "}
                  {howToReach.road}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Map and trip planner sidebar */}

        <aside className="lg:sticky lg:top-8 lg:h-fit">

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#162620] shadow-xl">

            <div className="h-56 w-full bg-[#0f1a16]">
              <iframe
                title={`Map of ${destination.name}`}
                src={embedMapUrl}
                className="h-full w-full border-0"
                loading="lazy"
              />
            </div>

            <div className="p-6">

              <h3 className="font-display text-xl font-semibold text-white">
                {destination.name}
              </h3>

              <p className="mt-1 text-xs tracking-wide text-white/55">
                {district}, Maharashtra
              </p>

              {hasExactCoords && (
                <p className="mt-1 font-mono text-xs text-[#d9f99d]/80">
                  {latitude.toFixed(4)}° N,{" "}
                  {longitude.toFixed(4)}° E
                </p>
              )}

              <div className="mt-5 flex flex-col gap-3">

                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center rounded-full bg-[#d9f99d] px-4 py-2.5 text-sm font-semibold text-[#0f1a16] transition hover:bg-[#bef264]"
                >
                  Open in Google Maps
                </a>

                <Link
                  href={`/plan-my-trip?add=${destination.slug}`}
                  className="inline-flex w-full items-center justify-center rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#d9f99d]/50 hover:text-[#d9f99d]"
                >
                  Plan a Trip Here
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </section>

      {/* NEW: Traveller reviews section */}

      <div className="mx-auto mt-12 max-w-6xl px-5 sm:px-8">
        <ReviewSection
          targetType="destination"
          targetSlug={destination.slug}
          targetName={destination.name}
        />
      </div>

      {/* Related destinations */}

      <section className="mx-auto mt-20 max-w-6xl border-t border-white/10 px-5 pt-12 sm:px-8">

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">

          <h2 className="font-display text-2xl font-semibold text-white sm:text-3xl">
            More {destination.category} Destinations
          </h2>

          <Link
            href="/destinations"
            className="text-sm font-semibold text-[#d9f99d] transition hover:underline"
          >
            View all &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {relatedDestinations.map((place) => {
            return (
              <Link
                key={place.slug}
                href={`/destinations/${place.slug}`}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-[#162620] transition duration-300 hover:-translate-y-1 hover:border-[#d9f99d]/35 hover:shadow-2xl"
              >

                <div className="relative h-52 overflow-hidden">

                  <img
                    src={`/images/${encodeURIComponent(place.image)}`}
                    alt={place.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span className="absolute left-4 top-4 rounded-full bg-[#0f1a16]/85 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#d9f99d] backdrop-blur-sm">
                    {place.category}
                  </span>
                </div>

                <div className="flex items-center justify-between p-5">

                  <div>
                    <h3 className="font-display text-xl font-semibold text-white group-hover:text-[#d9f99d]">
                      {place.name}
                    </h3>

                    <p className="mt-0.5 text-xs text-white/60">
                      {place.district ?? "Maharashtra"}
                    </p>
                  </div>

                  {/* Real rating for related destinations */}

                  <RatingBadge
                    targetType="destination"
                    targetSlug={place.slug}
                    showEmpty
                    className="!bg-cream !text-forest"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
