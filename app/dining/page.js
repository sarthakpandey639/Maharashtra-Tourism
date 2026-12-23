"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const PlacesMap = dynamic(() => import("../../components/PlacesMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[500px] items-center justify-center rounded-2xl border border-forest/15 bg-white text-sm text-forest/70">
      Loading restaurant map...
    </div>
  ),
});

const MEAL_FILTERS = [
  { id: "all", label: "All Meals" },
  { id: "breakfast", label: "Breakfast & Cafes" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
];

const DISTANCE_FILTERS = [
  { id: 1, label: "0 – 1 km" },
  { id: 5, label: "0 – 5 km" },
  { id: 10, label: "0 – 10 km" },
];

const COST_FILTERS = [
  { id: "all", label: "All Budgets" },
  { id: "budget", label: "Budget" },
  { id: "mid", label: "Mid-Range" },
  { id: "fine", label: "Fine Dining" },
];

function DiningContent() {
  const params = useSearchParams();
  const name = params.get("name") || "Gateway of India";
  const lat = Number(params.get("lat") || 18.922);
  const lng = Number(params.get("lng") || 72.8347);

  const [places, setPlaces] = useState([]);
  const [mealFilter, setMealFilter] = useState("all");
  const [maxKm, setMaxKm] = useState(1);
  const [costFilter, setCostFilter] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadDining() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/travel-data?type=dining&lat=${lat}&lon=${lng}&radius=10000`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Unable to load restaurants.");
        if (active) {
          const list = Array.isArray(data) ? data.filter((p) => p.distanceKm <= 10) : [];
          setPlaces(list);
          const hasUnder1 = list.some((p) => p.distanceKm <= 1);
          if (!hasUnder1 && list.some((p) => p.distanceKm <= 5)) setMaxKm(5);
          else if (!hasUnder1) setMaxKm(10);
          if (list.length > 0) setSelectedPlace(list[0]);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDining();
    return () => { active = false; };
  }, [lat, lng]);

  const filteredPlaces = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return places.filter((p) => {
      if (p.distanceKm > maxKm) return false;
      if (mealFilter !== "all" && !p.meals?.includes(mealFilter)) return false;
      if (costFilter !== "all" && p.priceTier !== costFilter) return false;
      if (q && !p.name.toLowerCase().includes(q) && !(p.cuisine || "").toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [places, maxKm, mealFilter, costFilter, searchText]);

  const areaLabel = places[0]?.areaLabel || "Maharashtra";

  return (
    <main className="min-h-screen bg-cream pb-16 text-[#17241f]">
      <section className="bg-forest py-10 text-white">
        <div className="mx-auto max-w-6xl px-6">
          <Link href="/plan-my-trip" className="text-xs font-semibold text-leaf hover:underline">
            ← Back to Plan My Trip
          </Link>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            Dining, Breakfast & Lunch Near {name}
          </h1>
          <p className="mt-1 text-sm text-white/80">
            Showing live eateries within 10 km · Area pricing: <strong>{areaLabel}</strong>
          </p>
        </div>
      </section>

      <div className="mx-auto mt-6 max-w-6xl space-y-6 px-6">
        {/* Filter Panel */}
        <div className="space-y-3 rounded-2xl border border-forest/15 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-forest/65">Meal:</span>
              {MEAL_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setMealFilter(f.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    mealFilter === f.id
                      ? "bg-forest text-white"
                      : "border border-forest/20 bg-cream text-forest hover:bg-forest/10"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search restaurant or cuisine..."
              className="rounded-full border border-forest/25 bg-cream px-4 py-1.5 text-xs text-forest focus:outline-none focus:ring-2 focus:ring-forest/30"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-forest/10 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-forest/65">Distance:</span>
              {DISTANCE_FILTERS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setMaxKm(d.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    maxKm === d.id
                      ? "bg-forest text-white"
                      : "border border-forest/20 bg-cream text-forest hover:bg-forest/10"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-forest/65">Cost:</span>
              {COST_FILTERS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCostFilter(c.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    costFilter === c.id
                      ? "bg-leaf text-forest ring-1 ring-forest"
                      : "border border-forest/20 bg-cream text-forest hover:bg-forest/10"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="max-h-[500px] space-y-3 overflow-y-auto pr-1 lg:col-span-5">
            {loading && <p className="text-sm text-forest/70">Searching live dining spots...</p>}
            {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {!loading && !error && filteredPlaces.length === 0 && (
              <p className="rounded-xl border border-forest/15 bg-white p-4 text-sm text-forest/75">
                No dining places match these filters. Try widening the distance to <strong>0 – 5 km</strong> or{" "}
                <strong>0 – 10 km</strong>.
              </p>
            )}

            {filteredPlaces.map((place, index) => {
              const active = selectedPlace?.id === place.id;
              return (
                <div
                  key={place.id}
                  onClick={() => setSelectedPlace(place)}
                  className={`cursor-pointer rounded-2xl border p-4 transition ${
                    active
                      ? "border-forest bg-leaf/20 ring-2 ring-forest"
                      : "border-forest/15 bg-white hover:border-forest/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
                        {index + 1}
                      </span>
                      <h2 className="font-display text-lg font-bold text-forest">{place.name}</h2>
                    </div>
                    <span className="shrink-0 rounded-full bg-forest px-2.5 py-0.5 text-[11px] font-semibold text-leaf">
                      {place.distanceKm} km
                    </span>
                  </div>
                  <p className="mt-1 text-xs capitalize text-forest/75">
                    {place.amenity.replace("_", " ")} · {place.cuisine}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-xs">
                    <span className="font-bold text-forest">
                      ~₹{place.avgCostForTwo?.toLocaleString("en-IN")} for two
                    </span>
                    <span className="text-forest/65">{place.openingHours}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {place.meals.map((m) => (
                      <span
                        key={m}
                        className="rounded-full bg-cream px-2.5 py-0.5 text-[10px] font-semibold capitalize text-forest"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <PlacesMap
              viewpoint={{ name, lat, lng }}
              places={filteredPlaces}
              selectedPlaceId={selectedPlace?.id}
              onSelectPlace={setSelectedPlace}
              kind="dining"
              height="500px"
            />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function DiningPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-forest">Loading dining guide...</div>}>
      <DiningContent />
    </Suspense>
  );
}
