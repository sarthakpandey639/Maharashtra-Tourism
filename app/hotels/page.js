"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { createHotelBooking } from "../../utils/hotelBookings";

const PlacesMap = dynamic(() => import("../../components/PlacesMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[480px] items-center justify-center rounded-2xl border border-forest/15 bg-white text-sm text-forest/70">
      Loading hotel location map...
    </div>
  ),
});

const ROOM_MULTIPLIER = { Standard: 1, Deluxe: 1.25, Suite: 1.6 };

const DISTANCE_FILTERS = [
  { id: 1, label: "0 – 1 km" },
  { id: 5, label: "0 – 5 km" },
  { id: 10, label: "0 – 10 km" },
];

const COST_FILTERS = [
  { id: "all", label: "All Budgets" },
  { id: "budget", label: "Budget" },
  { id: "mid", label: "Mid-Range" },
  { id: "luxury", label: "Luxury (5★)" },
];

function HotelsContent() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useSearchParams();

  const slug = params.get("slug") || "gateway-of-india";
  const name = params.get("name") || "Gateway of India";
  const lat = Number(params.get("lat") || 18.922);
  const lng = Number(params.get("lng") || 72.8347);
  const tripRef = params.get("tripRef") || "";

  const defaultIn =
    params.get("checkIn") ||
    new Date(Date.now() + 3 * 86400000).toISOString().split("T")[0];
  const defaultNights = Math.max(1, Number(params.get("days") || 2) - 1);
  const defaultOut = new Date(
    new Date(defaultIn).getTime() + defaultNights * 86400000,
  )
    .toISOString()
    .split("T")[0];

  const [hotels, setHotels] = useState([]);
  const [maxKm, setMaxKm] = useState(1);
  const [costFilter, setCostFilter] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [guestName, setGuestName] = useState(user?.name || "");
  const [guestPhone, setGuestPhone] = useState(user?.phone || "");
  const [checkIn, setCheckIn] = useState(defaultIn);
  const [checkOut, setCheckOut] = useState(defaultOut);
  const [rooms, setRooms] = useState(1);
  const [guests, setGuests] = useState(Number(params.get("guests") || 2));
  const [roomType, setRoomType] = useState("Deluxe");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.name && !guestName) setGuestName(user.name);
    if (user?.phone && !guestPhone) setGuestPhone(user.phone);
  }, [user]);

  useEffect(() => {
    let active = true;
    async function loadHotels() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `/api/travel-data?type=hotels&lat=${lat}&lon=${lng}&radius=10000`,
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Unable to load hotels.");
        if (active) {
          const list = Array.isArray(data)
            ? data.filter((h) => h.distanceKm <= 10)
            : [];
          setHotels(list);
          // Auto-select 0-5 km if nothing within 1 km
          const hasUnder1 = list.some((h) => h.distanceKm <= 1);
          if (!hasUnder1 && list.some((h) => h.distanceKm <= 5)) setMaxKm(5);
          else if (!hasUnder1) setMaxKm(10);
          if (list.length > 0) setSelectedHotel(list[0]);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHotels();
    return () => {
      active = false;
    };
  }, [lat, lng]);

  const filteredHotels = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return hotels.filter((h) => {
      if (h.distanceKm > maxKm) return false;
      if (costFilter !== "all" && h.priceTier !== costFilter) return false;
      if (
        q &&
        !h.name.toLowerCase().includes(q) &&
        !(h.address || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [hotels, maxKm, costFilter, searchText]);

  const areaLabel = hotels[0]?.areaLabel || "Maharashtra";

  const nights = Math.max(
    1,
    Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000) || 1,
  );
  const nightlyRate = selectedHotel
    ? Math.round(selectedHotel.pricePerNight * (ROOM_MULTIPLIER[roomType] || 1))
    : 0;
  const totalAmount = nightlyRate * nights * rooms;

  const handleBookHotel = async (e) => {
    e.preventDefault();
    if (!user) {
      router.push(
        `/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`,
      );
      return;
    }
    if (!selectedHotel) return;

    setSubmitting(true);
    try {
      const saved = await createHotelBooking({
        tripBookingRef: tripRef || null,
        destinationSlug: slug,
        destinationName: name,
        viewpointLat: lat,
        viewpointLng: lng,
        hotelOsmId: selectedHotel.id,
        hotelName: selectedHotel.name,
        hotelLat: selectedHotel.latitude,
        hotelLng: selectedHotel.longitude,
        distanceKm: selectedHotel.distanceKm,
        hotelDetails: selectedHotel,
        guestName,
        guestPhone,
        checkIn,
        checkOut,
        nights,
        rooms,
        guests,
        roomType,
        pricePerNight: nightlyRate,
        totalAmount,
      });
      router.push(`/hotel-bookings/${saved.bookingReference}`);
    } catch (err) {
      alert(err.message || "Unable to book hotel.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-cream pb-16 text-[#17241f]">
      <section className="bg-forest py-10 text-white">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/plan-my-trip"
              className="text-xs font-semibold text-leaf hover:underline"
            >
              ← Back to Plan My Trip
            </Link>
            <Link
              href={`/dining?slug=${slug}&name=${encodeURIComponent(name)}&lat=${lat}&lng=${lng}`}
              className="rounded-full bg-leaf px-4 py-1.5 text-xs font-semibold text-forest"
            >
              🍽️ View Nearby Dining
            </Link>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
            Hotels Near {name}
          </h1>
          <p className="mt-1 text-sm text-white/80">
            Showing verified stays within 10 km · Area pricing:{" "}
            <strong>{areaLabel}</strong>
          </p>
        </div>
      </section>

      <div className="mx-auto mt-6 max-w-6xl space-y-6 px-6">
        {/* Filter Bar: Distance (0-1, 0-5, 0-10 km) + Area-Aware Cost + Search */}
        <div className="flex flex-col gap-4 rounded-2xl border border-forest/15 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-forest/65">
              Distance:
            </span>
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
            <span className="text-xs font-bold uppercase tracking-wider text-forest/65">
              Cost:
            </span>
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

          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search hotel (e.g. Taj)..."
            className="rounded-full border border-forest/25 bg-cream px-4 py-1.5 text-xs text-forest focus:outline-none focus:ring-2 focus:ring-forest/30"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="max-h-[480px] space-y-3 overflow-y-auto pr-1 lg:col-span-5">
            {loading && (
              <p className="text-sm text-forest/70">Finding nearby hotels...</p>
            )}
            {error && (
              <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}
            {!loading && !error && filteredHotels.length === 0 && (
              <p className="rounded-xl border border-forest/15 bg-white p-4 text-sm text-forest/75">
                No hotels match these filters. Try expanding distance to{" "}
                <strong>0 – 5 km</strong> or <strong>0 – 10 km</strong> or
                selecting <strong>All Budgets</strong>.
              </p>
            )}

            {filteredHotels.map((hotel, index) => {
              const active = selectedHotel?.id === hotel.id;
              return (
                <div
                  key={hotel.id}
                  onClick={() => setSelectedHotel(hotel)}
                  className={`cursor-pointer rounded-2xl border p-4 transition ${
                    active
                      ? "border-forest bg-leaf/25 ring-2 ring-forest"
                      : "border-forest/15 bg-white hover:border-forest/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white">
                        {index + 1}
                      </span>
                      <h2 className="font-display text-lg font-bold text-forest">
                        {hotel.name}
                      </h2>
                    </div>
                    <span className="shrink-0 rounded-full bg-forest px-2.5 py-0.5 text-[11px] font-semibold text-leaf">
                      {hotel.distanceKm} km
                    </span>
                  </div>
                  <p className="mt-1 text-xs capitalize text-forest/75">
                    {hotel.propertyType} ·{" "}
                    {"★".repeat(Math.min(5, hotel.stars))} ·{" "}
                    <span className="uppercase">{hotel.priceTier}</span>
                  </p>
                  <p className="mt-1 line-clamp-1 text-xs text-forest/70">
                    {hotel.address}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-sm font-bold text-forest">
                      ₹{hotel.pricePerNight.toLocaleString("en-IN")} / night
                    </span>
                    <span className="text-[11px] font-semibold text-forest/70">
                      Click to locate & book →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <PlacesMap
              viewpoint={{ name, lat, lng }}
              places={filteredHotels}
              selectedPlaceId={selectedHotel?.id}
              onSelectPlace={setSelectedHotel}
              kind="hotel"
              height="480px"
            />
          </div>
        </div>

        {selectedHotel && (
          <section className="rounded-2xl border border-forest/20 bg-white p-6 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-forest">
              Book {selectedHotel.name}
            </h2>
            <p className="mt-1 text-xs text-forest/75">
              {selectedHotel.distanceKm} km from {name} · Check-in{" "}
              {selectedHotel.checkInTime} · Check-out{" "}
              {selectedHotel.checkOutTime}
            </p>

            <form
              onSubmit={handleBookHotel}
              className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-forest">
                  Guest Name *
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full rounded-xl border border-forest/25 bg-cream px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-forest">
                  Phone *
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  maxLength={10}
                  pattern="[0-9]{10}"
                  title="Enter a valid 10-digit phone number"
                  placeholder="98XXXXXXXX"
                  value={guestPhone}
                  onChange={(e) =>
                    setGuestPhone(
                      e.target.value.replace(/\D/g, "").slice(0, 10),
                    )
                  }
                  className="w-full rounded-xl border border-forest/25 bg-cream px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-forest">
                  Check-in
                </label>
                <input
                  type="date"
                  required
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full rounded-xl border border-forest/25 bg-cream px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-forest">
                  Check-out
                </label>
                <input
                  type="date"
                  required
                  min={checkIn}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full rounded-xl border border-forest/25 bg-cream px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-forest">
                  Room Type
                </label>
                <select
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value)}
                  className="w-full rounded-xl border border-forest/25 bg-cream px-3 py-2 text-sm"
                >
                  <option value="Standard">
                    Standard (₹
                    {selectedHotel.pricePerNight.toLocaleString("en-IN")}/night)
                  </option>
                  <option value="Deluxe">
                    Deluxe (₹
                    {Math.round(
                      selectedHotel.pricePerNight * 1.25,
                    ).toLocaleString("en-IN")}
                    /night)
                  </option>
                  <option value="Suite">
                    Suite (₹
                    {Math.round(
                      selectedHotel.pricePerNight * 1.6,
                    ).toLocaleString("en-IN")}
                    /night)
                  </option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-forest">
                  Rooms
                </label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={rooms}
                  onChange={(e) =>
                    setRooms(Math.max(1, Number(e.target.value)))
                  }
                  className="w-full rounded-xl border border-forest/25 bg-cream px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-forest">
                  Guests
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={guests}
                  onChange={(e) =>
                    setGuests(Math.max(1, Number(e.target.value)))
                  }
                  className="w-full rounded-xl border border-forest/25 bg-cream px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-col justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-forest py-2.5 text-sm font-semibold text-white transition hover:bg-forest/90 disabled:opacity-60"
                >
                  {submitting
                    ? "Confirming..."
                    : `Confirm Hotel · ₹${totalAmount.toLocaleString("en-IN")}`}
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </main>
  );
}

export default function HotelsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-forest">Loading hotels...</div>
      }
    >
      <HotelsContent />
    </Suspense>
  );
}
