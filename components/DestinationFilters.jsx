"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function DestinationFilters({
  initialDestinationType = "All",
  initialSeason = "All",
  initialQuery = "",
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [destinationType, setDestinationType] = useState(initialDestinationType);
  const [season, setSeason] = useState(initialSeason);
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    setDestinationType(initialDestinationType);
    setSeason(initialSeason);
    setQuery(initialQuery);
  }, [initialDestinationType, initialSeason, initialQuery]);

  useEffect(() => {
    const hasFilter =
      searchParams.get("category") ||
      searchParams.get("type") ||
      searchParams.get("destinationType") ||
      searchParams.get("q");
    if (hasFilter) {
      document
        .getElementById("destination-results")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [searchParams]);

  function handleSubmit(event) {
    event.preventDefault();

    const params = new URLSearchParams(searchParams.toString());

    if (destinationType && destinationType !== "All") {
      params.set("destinationType", destinationType);
      params.delete("category");
      params.delete("type");
    } else {
      params.delete("destinationType");
    }

    if (season && season !== "All") {
      params.set("season", season);
    } else {
      params.delete("season");
    }

    if (query.trim()) {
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
            value={destinationType}
            onChange={(e) => {
              const value = e.target.value;

              setDestinationType(value);

              const params = new URLSearchParams(searchParams.toString());

              if (value === "All") {
                params.delete("destinationType");
              } else {
                params.set("destinationType", value);
              }

              params.delete("category");
              params.delete("type");

              const queryString = params.toString();

              router.push(
                queryString ? `/destinations?${queryString}` : "/destinations",
                { scroll: false }
              );
            }}

            className="h-12 w-full rounded-xl border border-forest/15 bg-cream/40 px-4 text-sm text-forest outline-none focus:border-leaf"
          >
            <option value="All">All Destinations</option>
            <option value="Forts">Forts</option>
            <option value="Caves">Caves</option>
            <option value="Heritage">Heritage</option>
            <option value="Wildlife">Wildlife</option>
            <option value="Hill Stations">Hill Stations</option>
            <option value="Festivals">Festivals</option>
            <option value="Culture">Culture</option>
            <option value="Food">Food</option>
            <option value="Spiritual">Spiritual</option>
            <option value="Big Cities">Big Cities</option>
            <option value="Lakes">Lakes</option>
            <option value="Beaches">Beaches</option>
            <option value="Nature">Nature</option>
            <option value="Coastal Town">Coastal Town</option>
            <option value="Museums">Museums</option>
          </select>
        </div>

        {/* Best Season */}
        <div>
          <label className="mb-2 block text-sm font-medium text-forest">
            Best Season
          </label>

          <select
            name="season"
            value={season}
            onChange={(e) => {
              const value = e.target.value;

              setSeason(value);

              const params = new URLSearchParams(searchParams.toString());

              if (value === "All") {
                params.delete("season");
              } else {
                params.set("season", value);
              }

              const queryString = params.toString();

              router.push(
                queryString ? `/destinations?${queryString}` : "/destinations",
                { scroll: false }
              );
            }}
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
            value={query}
            onChange={(e) => setQuery(e.target.value)}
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
