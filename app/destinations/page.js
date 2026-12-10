import Link from "next/link";
import destinations from "../../data/destinations";
import BookmarkButton from "../../components/BookmarkButton";

export const metadata = {
  title: "Destinations",
  description:
    "Discover Maharashtra's historic landmarks, hill stations, beaches, and natural wonders.",
};

export default async function DestinationsPage({ searchParams }) {
  // Read URL parameters
  const params = await searchParams;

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

  // Filter destinations by category and search
  const matchingDestinations = destinations.filter((destination) => {
    const matchesCategory = selectedCategory
      ? destination.category?.toLowerCase() ===
        selectedCategory.toLowerCase()
      : true;

    const searchableText = `
      ${destination.name}
      ${destination.description}
      ${destination.category}
      ${destination.district || ""}
    `.toLowerCase();

    const matchesSearch = normalizedQuery
      ? searchableText.includes(normalizedQuery)
      : true;

    const matchesType =
      type === "forts"
        ? /fort/i.test(searchableText)
        : type === "unesco"
          ? destination.unesco === true
          : true;

    return matchesCategory && matchesSearch && matchesType;
  });

  return (
    <main className="min-h-screen bg-cream">
      <section className="bg-forest px-5 py-14 text-white sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-leaf">
            Find your next escape
          </p>

          <h1 className="mt-3 font-display text-4xl font-semibold sm:text-6xl">
            Explore Maharashtra
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-7 text-white/75">
            From ancient caves and hilltop forts to peaceful beaches and green
            hill stations, discover a destination for every kind of traveller.
          </p>

          <form
            action="/destinations"
            role="search"
            className="relative mt-8 max-w-lg sm:hidden"
          >
            {selectedCategory && (
              <input
                type="hidden"
                name="category"
                value={selectedCategory}
              />
            )}

            <label htmlFor="mobile-destination-search" className="sr-only">
              Search destinations
            </label>

            <input
              id="mobile-destination-search"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Search destinations..."
              className="h-12 w-full rounded-full border border-white/30 bg-white/10 px-5 pr-16 text-white outline-none placeholder:text-white/65 focus:border-leaf"
            />

            <button
              type="submit"
              className="absolute right-1 top-1 h-10 rounded-full bg-leaf px-4 font-semibold text-forest"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl font-semibold text-forest">
              {type === "forts"
                ? "Historic Forts"
                : type === "unesco"
                  ? "UNESCO World Heritage Sites"
                  : selectedCategory
                    ? `${selectedCategory} Destinations`
                    : query
                      ? `Results for “${query}”`
                      : "Places to remember"}
            </h2>

            <p className="mt-2 text-sm text-forest/65">
              {matchingDestinations.length}{" "}
              {matchingDestinations.length === 1
                ? "destination"
                : "destinations"}
            </p>
          </div>

          {(query || selectedCategory || type) && (
            <Link
              href="/destinations"
              className="text-sm font-semibold text-forest underline decoration-leaf decoration-2 underline-offset-4 hover:text-forest/70"
            >
              View all destinations
            </Link>
          )}
        </div>

        {matchingDestinations.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {matchingDestinations.map((destination) => (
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

                  <p className="mt-2 text-sm leading-6 text-forest/70">
                    {destination.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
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