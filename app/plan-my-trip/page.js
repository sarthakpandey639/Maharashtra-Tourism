"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import destinations from "../../data/destinations";
import destinationDetails from "../../data/destinationDetails";
import { useAuth } from "../../context/AuthContext";
import {
  ORIGIN_CITIES,
  generateMultiDestinationTripPlan,
} from "../../data/tripPlannerData";
import BookingModal from "../../components/BookingModal";
import {
  cancelBookingById,
  findConflictBookings,
  getConflictMap,
  getUserBookings,
} from "../../utils/bookings";

const TripRouteMap = dynamic(() => import("../../components/TripRouteMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[380px] items-center justify-center rounded-2xl border border-forest/15 bg-white/70 text-sm text-forest/70">
      Loading multi-stop route map...
    </div>
  ),
});

function PlanMyTripContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedSlugs, setSelectedSlugs] = useState([]);
  const [confirmedSelection, setConfirmedSelection] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const step2Ref = useRef(null);

  // DB / fallback details keyed by slug for selected destinations
  const [dbDetailsBySlug, setDbDetailsBySlug] = useState({});

  // Origin & trip preferences
  const [originMode, setOriginMode] = useState("city");
  const [selectedCityId, setSelectedCityId] = useState("mumbai");
  const [gpsOrigin, setGpsOrigin] = useState(null);
  const [gpsStatus, setGpsStatus] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [days, setDays] = useState(2);
  const [roundTrip, setRoundTrip] = useState(true);
  const [autoOptimize, setAutoOptimize] = useState(true);
  const [travelDate, setTravelDate] = useState(
    new Date(Date.now() + 3 * 86400000).toISOString().split("T")[0],
  );
  const [travelTime, setTravelTime] = useState("07:00");

  // Generated plan & booking
  const [tripPlan, setTripPlan] = useState(null);
  const [activeModeId, setActiveModeId] = useState("roadways");
  const [bookingMode, setBookingMode] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);

  // Restore single or multiple destinations from query params
  useEffect(() => {
    const multiParam = searchParams.get("destinations");
    const singleParam =
      searchParams.get("destination") || searchParams.get("add");
    const rawList = multiParam
      ? multiParam.split(",")
      : singleParam
        ? [singleParam]
        : [];
    const validSlugs = rawList.filter((slug) =>
      destinations.some((d) => d.slug === slug),
    );

    if (validSlugs.length === 0) return;

    setSelectedSlugs(validSlugs);
    const parsedDays = Math.max(
      Number(searchParams.get("days")) || validSlugs.length,
      validSlugs.length,
    );
    const parsedTravelers = Math.max(
      Number(searchParams.get("travelers")) || 2,
      1,
    );
    const parsedRoundTrip = searchParams.get("roundTrip") !== "0";
    const originParam = searchParams.get("origin");
    const modeParam = searchParams.get("mode");

    setDays(parsedDays);
    setTravelers(parsedTravelers);
    setRoundTrip(parsedRoundTrip);
    if (originParam && ORIGIN_CITIES.some((c) => c.id === originParam)) {
      setOriginMode("city");
      setSelectedCityId(originParam);
    }
    if (modeParam) setActiveModeId(modeParam);
    setConfirmedSelection(true);

    if (searchParams.get("autoGenerate") === "1") {
      const destObjs = validSlugs
        .map((slug) => destinations.find((d) => d.slug === slug))
        .filter(Boolean);
      const originObj =
        ORIGIN_CITIES.find((c) => c.id === originParam) || ORIGIN_CITIES[0];

      const plan = generateMultiDestinationTripPlan({
        origin: originObj,
        destinationsList: destObjs,
        travelers: parsedTravelers,
        days: parsedDays,
        roundTrip: parsedRoundTrip,
        autoOptimize: false,
      });
      setTripPlan(plan);
      setShowGrid(false);

      if (window.location.hash) {
        const targetId = window.location.hash.slice(1);
        setTimeout(() => {
          document
            .getElementById(targetId)
            ?.scrollIntoView({ behavior: "smooth" });
        }, 250);
      }
    }
  }, [searchParams]);

  // Fetch destination_details from PHP API with destinationDetails.js fallback
  useEffect(() => {
    if (selectedSlugs.length === 0) return;

    let cancelled = false;

    async function loadStopDetails() {
      const entries = await Promise.all(
        selectedSlugs.map(async (slug) => {
          const fallback = destinationDetails[slug] ?? null;
          try {
            const res = await fetch(
              `http://localhost:8080/vizitorz-api/destination.php?slug=${encodeURIComponent(
                slug,
              )}`,
              { cache: "no-store" },
            );
            if (res.ok) {
              const data = await res.json();
              return [slug, { ...fallback, ...data, _source: "mysql" }];
            }
          } catch {
            // Apache/PHP offline; fall back to local module
          }
          return [
            slug,
            fallback ? { ...fallback, _source: "local-fallback" } : null,
          ];
        }),
      );

      if (!cancelled) {
        setDbDetailsBySlug((prev) => {
          const next = { ...prev };
          for (const [slug, info] of entries) {
            if (info) next[slug] = info;
          }
          return next;
        });
      }
    }

    loadStopDetails();
    return () => {
      cancelled = true;
    };
  }, [selectedSlugs]);

  useEffect(() => {
    if (!user) return;
    if (!searchParams.get("origin") && user.homeCity) {
      setSelectedCityId(user.homeCity);
    }
    if (!searchParams.get("mode") && user.preferredTransport) {
      setActiveModeId(user?.preferredTransport || "roadways");
    }
    setRecentBookings(getUserBookings(user.email));
  }, [user, searchParams]);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(destinations.map((d) => d.category)))],
    [],
  );

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return destinations.filter((d) => {
      const matchesCat =
        categoryFilter === "All" || d.category === categoryFilter;
      const matchesQuery =
        d.name.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        (d.district || "").toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [categoryFilter, searchQuery]);

  const selectedDestinations = useMemo(
    () =>
      selectedSlugs
        .map((slug) => destinations.find((d) => d.slug === slug))
        .filter(Boolean),
    [selectedSlugs],
  );
  const plannerConflicts = useMemo(
    () => findConflictingBookings(recentBookings, { travelDate, travelTime }),
    [recentBookings, travelDate, travelTime],
  );

  const conflictMap = useMemo(
    () => getConflictMap(recentBookings),
    [recentBookings],
  );

  const handleCancelRecentBooking = (bookingId) => {
    if (!user?.email) return;
    cancelBookingById(bookingId);
    setRecentBookings(getUserBookings(user.email));
  };
  const toggleDestination = (slug) => {
    setTripPlan(null);
    setSelectedSlugs((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : [...prev, slug];
      setDays((d) => Math.max(d, next.length || 1));
      if (next.length === 0) setConfirmedSelection(false);
      return next;
    });
  };

  const moveStop = (index, direction) => {
    setAutoOptimize(false);
    setTripPlan(null);
    setSelectedSlugs((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const handleConfirmDestinations = () => {
    if (selectedSlugs.length === 0) return;
    setConfirmedSelection(true);
    setShowGrid(false);

    setTimeout(() => {
      step2Ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const handleDetectLocation = () => {
    setOriginMode("gps");
    if (!navigator.geolocation) {
      setGpsStatus(
        "Geolocation is not supported by your browser. Please select a city.",
      );
      return;
    }
    setGpsStatus("Detecting your current location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsOrigin({
          id: "current",
          name: "Your Current Location",
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          airport: "Nearest Airport",
          rail: "Nearest Railway Station",
        });
        setGpsStatus(
          `Location detected (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`,
        );
      },
      () => {
        setGpsStatus(
          "Location access denied. Please switch to 'Select a City' or enable GPS.",
        );
      },
    );
  };

  const handleGenerateTrip = () => {
    if (selectedDestinations.length === 0 || !user) return;

    const origin =
      originMode === "gps" && gpsOrigin
        ? gpsOrigin
        : ORIGIN_CITIES.find((c) => c.id === selectedCityId) ||
          ORIGIN_CITIES[0];

    const plan = generateMultiDestinationTripPlan({
      origin,
      destinationsList: selectedDestinations,
      travelers: Number(travelers),
      days: Number(days),
      roundTrip,
      autoOptimize,
    });

    setTripPlan(plan);
    setActiveModeId("roadways");
  };

  const activeMode =
    tripPlan?.modes.find((m) => m.id === activeModeId) || tripPlan?.modes[2];

  return (
    <main className="min-h-screen bg-cream pb-20 text-[#17241f]">
      {/* Hero Banner */}
      <section className="bg-forest py-12 text-white">
        <div className="mx-auto max-w-6xl px-6">
          <span className="inline-block rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-leaf">
            Vizitorz Multi-Stop Trip Planner
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">
            Plan Your Maharashtra Journey
          </h1>
          <p className="mt-3 max-w-2xl text-base text-white/80">
            Select one or multiple destinations, auto-optimize your stop order,
            compare Airways, Railways & Roadways with leg-by-leg ETAs and food
            stalls, and book via Vizitorz.
          </p>

          <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold">
            <span className="rounded-full bg-leaf px-3.5 py-1.5 text-forest">
              1. Pick 1+ Destinations ({selectedSlugs.length} selected)
            </span>
            <span
              className={`rounded-full px-3.5 py-1.5 ${
                confirmedSelection && user
                  ? "bg-leaf text-forest"
                  : "border border-white/25 bg-white/10 text-white/80"
              }`}
            >
              2. Sign In & Starting Point
            </span>
            <span
              className={`rounded-full px-3.5 py-1.5 ${
                tripPlan
                  ? "bg-leaf text-forest"
                  : "border border-white/25 bg-white/10 text-white/80"
              }`}
            >
              3. Multi-Stop Routes, Food Stops & Booking
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-10 max-w-6xl space-y-10 px-6">
        {/* STEP 1: Multi-Select Destinations */}
        <section className="rounded-2xl border border-forest/15 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-forest">
                Step 1: Select One or More Destinations
              </h2>
              <p className="text-sm text-forest/70">
                Click multiple cards to build a multi-stop Maharashtra
                itinerary.
              </p>
            </div>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter destinations..."
              className="rounded-full border border-forest/25 bg-cream px-4 py-2 text-sm text-forest focus:outline-none focus:ring-2 focus:ring-forest/30"
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  categoryFilter === cat
                    ? "bg-forest text-white"
                    : "border border-forest/20 bg-cream text-forest hover:bg-forest/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Selected Stops Tray + DB Metadata */}
          {selectedDestinations.length > 0 && (
            <div className="mt-5 rounded-2xl border border-forest/20 bg-cream/80 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-forest">
                  Selected Itinerary ({selectedDestinations.length} stop
                  {selectedDestinations.length > 1 ? "s" : ""})
                </p>
                <div className="flex items-center gap-3">
                  {!showGrid && (
                    <button
                      type="button"
                      onClick={() => setShowGrid(true)}
                      className="rounded-full border border-forest/30 bg-white px-4 py-2 text-xs font-semibold text-forest hover:bg-forest/5"
                    >
                      Edit Destinations
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSlugs([]);
                      setConfirmedSelection(false);
                      setShowGrid(true);
                      setTripPlan(null);
                    }}
                    className="text-xs font-semibold text-forest/70 underline hover:text-forest"
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDestinations}
                    className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-white transition hover:bg-forest/90"
                  >
                    Continue with {selectedDestinations.length} Stop
                    {selectedDestinations.length > 1 ? "s" : ""} →
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {selectedDestinations.map((dest, idx) => (
                  <div
                    key={dest.slug}
                    className="flex items-center gap-1.5 rounded-full border border-forest/20 bg-white px-3 py-1.5 text-xs font-semibold text-forest shadow-sm"
                  >
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-forest text-[10px] text-leaf">
                      {idx + 1}
                    </span>
                    <span>{dest.name}</span>
                    {selectedDestinations.length > 1 && (
                      <span className="ml-1 flex items-center gap-0.5 border-l border-forest/15 pl-1.5">
                        <button
                          type="button"
                          onClick={() => moveStop(idx, -1)}
                          disabled={idx === 0}
                          className="px-1 text-forest/70 hover:text-forest disabled:opacity-30"
                          title="Move earlier"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          onClick={() => moveStop(idx, 1)}
                          disabled={idx === selectedDestinations.length - 1}
                          className="px-1 text-forest/70 hover:text-forest disabled:opacity-30"
                          title="Move later"
                        >
                          →
                        </button>
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleDestination(dest.slug)}
                      className="ml-1 text-forest/60 hover:text-red-600"
                      title="Remove stop"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              {/* Stop details pulled from vizitorz_db via destination.php */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {selectedDestinations.map((dest) => {
                  const info = dbDetailsBySlug[dest.slug];
                  if (!info) return null;
                  return (
                    <div
                      key={`db-${dest.slug}`}
                      className="rounded-xl border border-forest/15 bg-white p-3 text-xs text-forest"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold">{dest.name}</span>
                        <span className="text-[11px] text-forest/65">
                          {dest.district || "Maharashtra"}
                        </span>
                      </div>
                      <p className="mt-1 text-forest/80">
                        <strong>Best Time:</strong> {info.bestTime} ·{" "}
                        <strong>Duration:</strong> {info.duration}
                      </p>
                      <p className="mt-0.5 text-forest/80">
                        <strong>Est. Budget:</strong> {info.budget}
                      </p>
                      {Array.isArray(info.highlights) &&
                        info.highlights.length > 0 && (
                          <p className="mt-1 line-clamp-1 text-[11px] text-forest/70">
                            {info.highlights.slice(0, 3).join(" · ")}
                          </p>
                        )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Destination Cards Grid */}
          {showGrid && (
            <div className="mt-6 grid max-h-[420px] grid-cols-1 gap-4 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-4">
              {filteredDestinations.map((dest) => {
                const selectedIndex = selectedSlugs.indexOf(dest.slug);
                const isSelected = selectedIndex !== -1;

                return (
                  <button
                    key={dest.slug}
                    type="button"
                    onClick={() => toggleDestination(dest.slug)}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl border text-left transition ${
                      isSelected
                        ? "border-forest bg-leaf/25 ring-2 ring-forest"
                        : "border-forest/15 bg-cream/60 hover:border-forest/40"
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute right-2.5 top-2.5 z-10 rounded-full bg-forest px-2.5 py-0.5 text-xs font-bold text-leaf shadow">
                        Stop #{selectedIndex + 1}
                      </span>
                    )}
                    <img
                      src={`/images/${dest.image}`}
                      alt={dest.name}
                      className="h-28 w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="p-3">
                      <span className="inline-block rounded-full bg-forest/10 px-2.5 py-0.5 text-[11px] font-semibold text-forest">
                        {dest.category}
                      </span>
                      <h3 className="mt-1.5 font-display text-base font-bold text-forest">
                        {dest.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-forest/75">
                        {dest.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* STEP 2A: Login Gate if not signed in */}
        {confirmedSelection &&
          selectedDestinations.length > 0 &&
          !loading &&
          !user && (
            <section
              ref={step2Ref}
              className="scroll-mt-6 rounded-2xl border border-forest/25 bg-forest p-6 text-white shadow-lg"
            >
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-2xl font-bold text-leaf">
                    Sign in to plan your {selectedDestinations.length}-stop
                    Maharashtra trip
                  </h2>
                  <p className="mt-1 text-sm text-white/85">
                    Stops saved:{" "}
                    {selectedDestinations.map((d) => d.name).join(" → ")}. Log
                    in and we'll bring you straight back with your selections
                    intact.
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() =>
                      router.push(
                        `/login?redirect=${encodeURIComponent(
                          `/plan-my-trip?destinations=${selectedSlugs.join(",")}`,
                        )}`,
                      )
                    }
                    className="whitespace-nowrap rounded-full bg-leaf px-6 py-2.5 text-sm font-semibold text-forest transition hover:bg-leaf/90"
                  >
                    Log in to Continue
                  </button>
                  <Link
                    href="/register"
                    className="whitespace-nowrap rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    Register
                  </Link>
                </div>
              </div>
            </section>
          )}

        {/* STEP 2B: Starting Location & Trip Settings */}
        {confirmedSelection && selectedDestinations.length > 0 && user && (
          <section
            ref={step2Ref}
            className="scroll-mt-6 rounded-2xl border border-forest/15 bg-white p-6 shadow-sm"
          >
            <h2 className="font-display text-2xl font-bold text-forest">
              Step 2: Starting Point & Trip Preferences
            </h2>
            <p className="mt-1 text-sm text-forest/70">
              Planning for{" "}
              <strong>
                {selectedDestinations.map((d) => d.name).join(" → ")}
              </strong>
              .
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              <button
                type="button"
                onClick={handleDetectLocation}
                className={`rounded-2xl border p-4 text-left transition ${
                  originMode === "gps"
                    ? "border-forest bg-leaf/25 ring-2 ring-forest"
                    : "border-forest/20 bg-cream/60 hover:border-forest/40"
                }`}
              >
                <p className="font-display text-lg font-bold text-forest">
                  Use My Current Location
                </p>
                <p className="mt-1 text-xs text-forest/75">
                  Uses browser GPS to calculate multi-leg distances, ETAs, and
                  food stops.
                </p>
                {gpsStatus && (
                  <p className="mt-2 text-xs font-semibold text-forest">
                    {gpsStatus}
                  </p>
                )}
              </button>

              <div
                onClick={() => setOriginMode("city")}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  originMode === "city"
                    ? "border-forest bg-leaf/25 ring-2 ring-forest"
                    : "border-forest/20 bg-cream/60 hover:border-forest/40"
                }`}
              >
                <p className="font-display text-lg font-bold text-forest">
                  Select a Starting City
                </p>
                <p className="mt-1 text-xs text-forest/75">
                  Pick any major Maharashtra hub as your departure point.
                </p>
                <select
                  value={selectedCityId}
                  onChange={(e) => {
                    setOriginMode("city");
                    setSelectedCityId(e.target.value);
                  }}
                  className="mt-2.5 w-full rounded-xl border border-forest/25 bg-white px-3 py-2 text-sm text-forest"
                >
                  {ORIGIN_CITIES.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-forest">
                  Travelers
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={travelers}
                  onChange={(e) =>
                    setTravelers(Math.max(1, Number(e.target.value)))
                  }
                  className="w-full rounded-xl border border-forest/25 bg-cream px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-forest">
                  Trip Duration (min {selectedDestinations.length} day
                  {selectedDestinations.length > 1 ? "s" : ""})
                </label>
                <input
                  type="number"
                  min={selectedDestinations.length}
                  max={15}
                  value={Math.max(days, selectedDestinations.length)}
                  onChange={(e) =>
                    setDays(
                      Math.max(
                        selectedDestinations.length,
                        Number(e.target.value),
                      ),
                    )
                  }
                  className="w-full rounded-xl border border-forest/25 bg-cream px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-end">
                <label className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-forest/25 bg-cream px-3 py-2 text-xs font-semibold text-forest">
                  <input
                    type="checkbox"
                    checked={roundTrip}
                    onChange={(e) => setRoundTrip(e.target.checked)}
                    className="h-4 w-4 accent-forest"
                  />
                  Include Return Journey
                </label>
              </div>
              <div className="flex items-end">
                <label className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-forest/25 bg-cream px-3 py-2 text-xs font-semibold text-forest">
                  <input
                    type="checkbox"
                    checked={autoOptimize}
                    onChange={(e) => setAutoOptimize(e.target.checked)}
                    className="h-4 w-4 accent-forest"
                  />
                  Auto-Optimize Stop Order
                </label>
              </div>
            </div>
            {/* Departure Date & Time with Live Conflict Check */}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-forest">
                  Planned Departure Date
                </label>
                <input
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full rounded-xl border border-forest/25 bg-cream px-3 py-2 text-sm text-forest"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-forest">
                  Planned Departure Time
                </label>
                <input
                  type="time"
                  value={travelTime}
                  onChange={(e) => setTravelTime(e.target.value)}
                  className="w-full rounded-xl border border-forest/25 bg-cream px-3 py-2 text-sm text-forest"
                />
              </div>
            </div>

            {plannerConflicts.length > 0 && (
              <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
                <p className="font-bold">
                  ⚠️ Schedule Conflict: You already have a trip on {travelDate}{" "}
                  at {travelTime}
                </p>
                <p className="mt-1 text-amber-900">
                  Conflicts with:{" "}
                  {plannerConflicts
                    .map((c) => `${c.id} (${c.from} → ${c.to})`)
                    .join(", ")}
                  . Choose a different date or time to avoid overlap.
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={handleGenerateTrip}
              className="mt-6 rounded-full bg-forest px-8 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-forest/90"
            >
              Generate {selectedDestinations.length}-Stop Trip Plan →
            </button>
          </section>
        )}

        {/* STEP 3: Generated Multi-Stop Plan */}
        {tripPlan && (
          <div className="space-y-8">
            <section>
              <h2 className="font-display text-2xl font-bold text-forest">
                Travel Modes & ETAs ({tripPlan.origin.name} →{" "}
                {tripPlan.stopNamesChain})
              </h2>
              <p className="mt-1 text-sm text-forest/75">
                Compare Airways, Railways, and Roadways across your entire
                multi-stop itinerary.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
                {tripPlan.modes.map((mode) => {
                  const isActive = activeModeId === mode.id;
                  return (
                    <div
                      key={mode.id}
                      onClick={() => setActiveModeId(mode.id)}
                      className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-5 transition ${
                        isActive
                          ? "border-forest bg-white shadow-md ring-2 ring-forest"
                          : "border-forest/15 bg-white/80 hover:border-forest/40"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-xl font-bold text-forest">
                            {mode.title}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              mode.practical
                                ? "bg-leaf text-forest"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {mode.badge}
                          </span>
                        </div>

                        <p className="mt-3 text-2xl font-bold text-forest">
                          Total ETA: {mode.eta}
                        </p>
                        <p className="text-xs font-medium text-forest/70">
                          {mode.distanceLabel}
                        </p>

                        <div className="mt-3 rounded-xl bg-cream p-3 text-xs text-forest">
                          <p className="font-semibold">{mode.routeSummary}</p>
                          <p className="mt-1 text-forest/75">{mode.notes}</p>
                        </div>
                      </div>

                      <div className="mt-5 border-t border-forest/10 pt-4">
                        <div className="flex items-baseline justify-between">
                          <span className="text-xs text-forest/75">
                            Est. Total Trip Cost
                          </span>
                          <span className="text-lg font-bold text-forest">
                            ₹{mode.breakdown.total.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveModeId(mode.id);
                            setBookingMode(mode);
                          }}
                          className="mt-3 w-full rounded-full bg-leaf py-2.5 text-sm font-semibold text-forest transition hover:bg-leaf/90"
                        >
                          Book {mode.title} via Vizitorz
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section
              id="route-schedule"
              className="scroll-mt-6 rounded-2xl border border-forest/15 bg-white p-6 shadow-sm"
            >
              <h3 className="font-display text-xl font-bold text-forest">
                Leg-by-Leg Route Schedule ({tripPlan.allLegs.length} Leg
                {tripPlan.allLegs.length > 1 ? "s" : ""})
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {tripPlan.allLegs.map((leg) => {
                  const stopInfo = leg.toSlug ? dbDetailsBySlug[leg.toSlug] : null;
                  return (
                    <div
                      key={`${leg.legNumber}-${leg.toName}`}
                      className="rounded-xl border border-forest/15 bg-cream/60 p-4 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-forest px-2.5 py-0.5 font-semibold text-leaf">
                          {leg.isReturnLeg
                            ? "Return Leg"
                            : `Leg ${leg.legNumber} (Day ${leg.legNumber})`}
                        </span>
                        <span className="font-bold text-forest">
                          {leg.roadEta}
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-bold text-forest">
                        {leg.fromName} → {leg.toName}
                      </p>
                      <p className="mt-1 text-forest/75">
                        Road: {leg.roadKm} km · Rail approx: {leg.railKm} km
                      </p>
                      {stopInfo && (
                        <p className="mt-1 text-forest/75">
                          <strong>Best Time:</strong> {stopInfo.bestTime} ·{" "}
                          <strong>Budget:</strong> {stopInfo.budget}
                        </p>
                      )}
                      {leg.foodStops.length > 0 && (
                        <p className="mt-1.5 text-forest/80">
                          <strong>Food Stops:</strong>{" "}
                          {leg.foodStops.map((s) => s.name).join(", ")}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            <section
              id="route-map"
              className="scroll-mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5"
            >
              <div className="rounded-2xl border border-forest/15 bg-white p-5 shadow-sm lg:col-span-3">
                <h3 className="font-display text-xl font-bold text-forest">
                  Multi-Stop Route & Food-Stop Map ({activeMode?.title})
                </h3>
                <p className="mb-4 mt-1 text-xs text-forest/75">
                  Numbered green pins show your destination order; orange pins
                  show lunch & snack stalls on each leg.
                </p>
                <TripRouteMap tripPlan={tripPlan} selectedMode={activeModeId} />
              </div>

              <div className="rounded-2xl border border-forest/15 bg-white p-5 shadow-sm lg:col-span-2">
                <h3 className="font-display text-xl font-bold text-forest">
                  En-Route Lunch & Food Stalls
                </h3>
                <p className="mt-1 text-xs text-forest/75">
                  Grouped by travel leg across all{" "}
                  {tripPlan.destinations.length} stop
                  {tripPlan.destinations.length > 1 ? "s" : ""}.
                </p>

                <ol className="mt-4 max-h-[360px] space-y-3 overflow-y-auto pr-1">
                  {tripPlan.foodStopMarkers.map((stop, idx) => (
                    <li
                      key={`${stop.legIndex}-${stop.name}`}
                      className="rounded-xl border border-forest/15 bg-cream/70 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-forest">
                          {idx + 1}. {stop.name}
                        </span>
                        <span className="whitespace-nowrap rounded-full bg-forest px-2.5 py-0.5 text-[11px] font-semibold text-leaf">
                          ~₹{stop.avgCost}/person
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-semibold text-forest/70">
                        Leg {stop.legIndex}: {stop.legLabel} · ~
                        {stop.approxKmFromLegStart} km into leg
                      </p>
                      <p className="mt-1 text-xs text-forest/80">
                        <strong>Must try:</strong> {stop.specialty} ({stop.note}
                        )
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {activeMode && (
              <section
                id="cost-breakdown"
                className="scroll-mt-6 rounded-2xl border border-forest/15 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-forest">
                      Expected Price Breakdown — {activeMode.title}
                    </h3>
                    <p className="text-xs text-forest/75">
                      {tripPlan.destinations.length} destination(s) ·{" "}
                      {tripPlan.travelers} traveler(s) · {tripPlan.days} day(s)
                      ({tripPlan.roundTrip ? "Round Trip" : "One Way"})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBookingMode(activeMode)}
                    className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-forest/90"
                  >
                    Book {activeMode.title} Now
                  </button>
                </div>

                <div className="mt-5 overflow-hidden rounded-xl border border-forest/15">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-forest text-white">
                      <tr>
                        <th className="px-4 py-3 font-semibold">
                          Expense Category
                        </th>
                        <th className="px-4 py-3 text-right font-semibold">
                          Estimated Cost (INR)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-forest/10 bg-cream/40">
                      {activeMode.breakdown.items.map((item) => (
                        <tr key={item.label}>
                          <td className="px-4 py-3 text-forest">
                            {item.label}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-forest">
                            ₹{item.amount.toLocaleString("en-IN")}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-leaf/35 font-bold text-forest">
                        <td className="px-4 py-3.5 text-base">
                          Total Expected Trip Expense (₹
                          {activeMode.breakdown.perPerson.toLocaleString(
                            "en-IN",
                          )}{" "}
                          / person)
                        </td>
                        <td className="px-4 py-3.5 text-right text-lg">
                          ₹{activeMode.breakdown.total.toLocaleString("en-IN")}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}

        {user && recentBookings.length > 0 && (
          <section className="rounded-2xl border border-forest/15 bg-white p-6 shadow-sm">
            <h3 className="font-display text-xl font-bold text-forest">
              Your Recent Vizitorz Transport Bookings
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {/* Saved Vizitorz Bookings */}
        {user && recentBookings.length > 0 && (
          <section className="rounded-2xl border border-forest/15 bg-white p-6 shadow-sm">
            <h3 className="font-display text-xl font-bold text-forest">
              Your Recent Vizitorz Transport Bookings
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {/* 👇 REPLACE THIS ENTIRE {recentBookings.slice(0, 6).map(...)} BLOCK WITH THE NEW CODE */}
              {recentBookings.slice(0, 6).map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl border border-forest/15 bg-cream/60 p-4 text-xs"
                >
                  ...
                </div>
              ))}
            </div>
          </section>
        )}
            </div>
          </section>
        )}
      </div>

      <BookingModal
        isOpen={Boolean(bookingMode)}
        onClose={() => setBookingMode(null)}
        user={user}
        tripPlan={tripPlan}
        mode={bookingMode}
        initialDate={travelDate}
        initialTime={travelTime}
        onBooked={() => setRecentBookings(getUserBookings(user.email))}
      />
    </main>
  );
}

export default function PlanMyTripPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-cream text-forest">
          Loading Multi-Stop Trip Planner...
        </div>
      }
    >
      <PlanMyTripContent />
    </Suspense>
  );
}