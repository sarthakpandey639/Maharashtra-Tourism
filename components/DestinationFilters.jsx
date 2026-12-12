
"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function DestinationFilters({
  initialDestinationType = "All",
  initialSeason = "All",
  initialQuery = "",
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const params = new URLSearchParams(searchParams.toString());

    const destinationType = formData.get("destinationType");
    const season = formData.get("season");
    const query = formData.get("q");

    if (destinationType && destinationType !== "All") {
      params.set("destinationType", destinationType);
    } else {
      params.delete("destinationType");
    }

    if (season && season !== "All") {
      params.set("season", season);
    } else {
      params.delete("season");
    }

    if (query?.trim()) {
      params.set("q", query.trim());
    } else {
      params.delete("q");
    }

    const queryString = params.toString();

    router.push(
      queryString ? `/destinations?${queryString}` : "/destinations",
      { scroll: false }
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full rounded-2xl border border-forest/10 bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="mb-6 text-center">
        <h3 className="text-xl font-semibold text-forest">
          Explore Destinations
        </h3>

        <p className="mt-1 text-sm text-forest/60">
          Find the perfect place for your next journey.
        </p>
      </div>

      <div className="grid w-full grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1.5fr_auto]">

        {/* Destination Type */}
        <div>
          <label className="mb-2 block text-sm font-medium text-forest">
            Destination Type
          </label>

          <select
            name="destinationType"
            defaultValue={initialDestinationType}
            className="h-12 w-full rounded-xl border border-forest/15 bg-cream/40 px-4 text-sm text-forest outline-none focus:border-leaf"
          >
            <option value="All">All Destinations</option>
            <option value="Coast">Coastal</option>
            <option value="Heritage">Heritage</option>
            <option value="Hill station">Hill Stations</option>
            <option value="Nature">Nature</option>
            <option value="Spiritual">Spiritual</option>
            <option value="Waterfall">Waterfalls</option>
          </select>
        </div>

        {/* Best Season */}
        <div>
          <label className="mb-2 block text-sm font-medium text-forest">
            Best Season
          </label>

          <select
            name="season"
            defaultValue={initialSeason}
            className="h-12 w-full rounded-xl border border-forest/15 bg-cream/40 px-4 text-sm text-forest outline-none focus:border-leaf"
          >
            <option value="All">Any Season</option>
            <option value="Monsoon">Monsoon</option>
            <option value="Winter">Winter</option>
            <option value="Summer">Summer</option>
            <option value="Year-round">Year Round</option>
          </select>
        </div>

        {/* Search */}
        <div>
          <label className="mb-2 block text-sm font-medium text-forest">
            Search Destinations
          </label>

          <input
            type="search"
            name="q"
            defaultValue={initialQuery}
            placeholder="Search places..."
            className="h-12 w-full rounded-xl border border-forest/15 bg-cream/40 px-4 text-sm text-forest outline-none placeholder:text-forest/40 focus:border-leaf"
          />
        </div>

        {/* Apply */}
        <div className="flex items-end">
          <button
            type="submit"
            className="h-12 w-full rounded-xl bg-forest px-8 text-sm font-semibold text-white transition hover:bg-forest/85 lg:w-auto"
          >
            Apply Filters
          </button>
        </div>

      </div>
    </form>
  );
}
