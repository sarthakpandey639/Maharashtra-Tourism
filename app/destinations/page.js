
import Link from "next/link";
import destinations from "../../data/destinations";
import DestinationsGrid from "../../components/DestinationsGrid";
import DestinationFilters from "../../components/DestinationFilters";
import ScrollToPlaces from "../../components/ScrollToPlaces";

export const metadata = {
  title: "Destinations",
  description:
    "Discover Maharashtra's historic landmarks, hill stations, beaches, and natural wonders.",
};

export default async function DestinationsPage({ searchParams }) {
  // Read URL parameters
  const params = await searchParams;
  const shouldScroll = Boolean(
    params?.q ||
    params?.category ||
    params?.type ||
    params?.destinationType ||
    params?.season
  );

  const destinationType =
    typeof params?.destinationType === "string"
      ? params.destinationType.trim().toLowerCase()
      : "";

  const season =
    typeof params?.season === "string"
      ? params.season.trim().toLowerCase()
      : "";

  const type =
    typeof params?.type === "string"
      ? params.type.trim().toLowerCase()
      : "";

  const query =
    typeof params?.q === "string" ? params.q.trim() : "";

  const selectedCategory =
    typeof params?.category === "string"
      ? params.category.trim()
      : "";

  const normalizedQuery = query.toLowerCase();

  // Filter destinations
  const matchingDestinations = destinations.filter((destination) => {
    const category = selectedCategory.toLowerCase().trim();

    const destinationName = destination.name.toLowerCase();

    const destinationCategory =
      destination.category?.toLowerCase().trim() || "";

    const destinationText = `
      ${destination.name}
      ${destination.description}
      ${destination.category}
    `.toLowerCase();

    // Existing category filters
    const categoryRules = {
      forts: () =>
        destinationCategory === "heritage" &&
        destinationName.includes("fort"),

      caves: () =>
        destinationCategory === "heritage" &&
        destinationName.includes("cave"),

      heritage: () => destinationCategory === "heritage",

      "hill stations": () => destinationCategory === "hill station",
      "hill station": () => destinationCategory === "hill station",

      wildlife: () =>
        destinationCategory === "nature" &&
        /wildlife|sanctuary|national park|tiger reserve|bird sanctuary|bison sanctuary/i.test(
          destinationText
        ),

      lakes: () =>
        destinationCategory === "nature" &&
        /lake|dam|reservoir/i.test(destinationText),

      beaches: () => destinationCategory === "coast",

      "coastal town": () => destinationCategory === "coast",

      nature: () =>
        destinationCategory === "nature" ||
        destinationCategory === "waterfall",

      spiritual: () => destinationCategory === "spiritual",
    };

    const matchesCategory = category
      ? categoryRules[category]
        ? categoryRules[category]()
        : destinationCategory === category
      : true;

    // Search filter
    // Search ONLY by destination name
    const matchesSearch = normalizedQuery
      ? destination.name.toLowerCase().trim().includes(normalizedQuery)
      : true;
    // Forts and UNESCO filters
    const matchesType =
      type === "forts"
        ? /fort/i.test(destination.name)
        : type === "unesco"
          ? destination.unesco === true
          : true;

    // Destination Type filter
    // Destination Type filter
    const destinationTypeRules = {
      forts: () =>
        destinationCategory === "heritage" &&
        /fort/i.test(destinationName),

      caves: () =>
        destinationCategory === "heritage" &&
        /cave/i.test(destinationName),

      heritage: () => destinationCategory === "heritage",

      "hill stations": () => destinationCategory === "hill station",

      wildlife: () =>
        destinationCategory === "nature" &&
        /wildlife|sanctuary|national park|tiger reserve|bird sanctuary|bison sanctuary/i.test(
          destinationText
        ),

      lakes: () =>
        destinationCategory === "nature" &&
        /lake|dam|reservoir/i.test(destinationText),

      beaches: () => destinationCategory === "coast",

      "coastal town": () => destinationCategory === "coast",

      nature: () =>
        destinationCategory === "nature" ||
        destinationCategory === "waterfall",

      spiritual: () => destinationCategory === "spiritual",
    };

    const matchesDestinationType =
      !destinationType || destinationType === "all"
        ? true
        : destinationTypeRules[destinationType]
          ? destinationTypeRules[destinationType]()
          : destinationCategory === destinationType;

    // Best Season filter
    const seasonValue =
      destination.bestSeason ?? destination.season ?? [];

    const seasonList = Array.isArray(seasonValue)
      ? seasonValue
      : [seasonValue];

    const normalizeSeason = (value) =>
      typeof value === "string"
        ? value.trim().toLowerCase().replace(/\s+/g, "-")
        : "";

    const matchesSeason =
      !season ||
      season === "all" ||
      seasonList.some(
        (item) => normalizeSeason(item) === normalizeSeason(season)
      );

    return (
      matchesCategory &&
      matchesSearch &&
      matchesType &&
      matchesDestinationType &&
      matchesSeason
    );
  });

  // Check active filters
  const hasActiveFilters = Boolean(
    query ||
    selectedCategory ||
    type ||
    (destinationType && destinationType !== "all") ||
    (season && season !== "all")
  );

  return (
    <main className="min-h-screen bg-cream">
      <ScrollToPlaces shouldScroll={shouldScroll} />

      {/* Hero Section */}
      <section className="h-[480px] w-full sm:h-[650px]">
        <img
          src="/images/mumbai.png"
          alt="Mumbai"
          className="block h-full w-full object-cover object-top"
        />
        <div className="absolute h-[650px] inset-0 bg-black/20" />
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14">
        {/* Centered Heading */}
        <div className="mb-8 text-center">
          <h2
            id="places-to-remember"
            className="font-display text-3xl font-semibold text-forest"
          >
            {query
              ? `Results for “${query}”`
              : hasActiveFilters
                ? `Showing ${matchingDestinations.length} destinations`
                : "Places to remember"}
          </h2>
          <p className="mt-2 text-sm text-forest/60">
            Discover beautiful places across Maharashtra.
          </p>
        </div>

        {/* Full Width Destination Filters */}
        <div className="mb-10 w-full">

          <DestinationFilters
            initialDestinationType={params?.destinationType || "All"}
            initialSeason={params?.season || "All"}
            initialQuery={query}
            initialCategory={selectedCategory}
          />

          {/* Reset Filters */}
          {hasActiveFilters && (
            <div className="mt-4 text-center">
              <Link
                href="/destinations"
                scroll={false}
                className="text-sm font-semibold text-forest underline underline-offset-4 hover:text-forest"
              >
                View all destinations
              </Link>
            </div>
          )}

        </div>

        {/* Destination Results */}
        {matchingDestinations.length > 0 ? (
          <DestinationsGrid
            destinations={matchingDestinations}
          />
        ) : (
          <div className="rounded-2xl border border-forest/10 bg-white px-6 py-14 text-center">

            <h3 className="font-display text-2xl font-semibold text-forest">
              No destinations found
            </h3>

            <p className="mt-2 text-forest/70">
              Try a different place name or search for a type of experience.
            </p>

            <Link
              href="/destinations"
              scroll={false}
              className="mt-6 inline-flex rounded-full bg-forest px-5 py-2.5 font-semibold text-white transition hover:bg-forest/85"
            >
              View all destinations
            </Link>
          </div>
        )}

      </section>
    </main>
  );
}
