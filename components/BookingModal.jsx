"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  findConflictingBookings,
  getUserBookings,
  saveBooking,
} from "../utils/bookings";

export default function BookingModal({
  isOpen,
  onClose,
  user,
  tripPlan,
  mode,
  initialDate,
  initialTime,
  onBooked,
}) {
  const defaultDate =
    initialDate || new Date(Date.now() + 3 * 86400000).toISOString().split("T")[0];

  const [travelDate, setTravelDate] = useState(defaultDate);
  const [travelTime, setTravelTime] = useState(initialTime || "07:00");
  const [phone, setPhone] = useState(user?.phone || "");
  const [tier, setTier] = useState("Standard");

  // Feature 4: Book for someone else
  const [bookingFor, setBookingFor] = useState("self");
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestRelation, setGuestRelation] = useState("Family");

  // Feature 2 & 3: Conflict override
  const [allowConflict, setAllowConflict] = useState(false);
  const [existingBookings, setExistingBookings] = useState([]);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (isOpen) {
      if (initialDate) setTravelDate(initialDate);
      if (initialTime) setTravelTime(initialTime);
      if (user?.phone) setPhone(user.phone);
      setAllowConflict(false);
    }
  }, [isOpen, initialDate, initialTime, user?.phone]);


  useEffect(() => {
    if (!isOpen || !user?.email) return;

    let active = true;

    async function loadBookings() {
      try {
        const bookings = await getUserBookings();

        if (active) {
          setExistingBookings(bookings);
        }
      } catch (error) {
        console.error("Unable to load bookings:", error.message);
        if (active) {
          setExistingBookings([]);
        }
      }
    }

    loadBookings();

    return () => {
      active = false;
    };
  }, [isOpen, user?.email]);

  // Check existing active trips for the same date & time
  const conflictingTrips = useMemo(() => {
    if (!isOpen || !user?.email) return [];

    return findConflictingBookings(existingBookings, {
      travelDate,
      travelTime,
    });
  }, [isOpen, user?.email, existingBookings, travelDate, travelTime]);

  const hasConflict = conflictingTrips.length > 0;

  if (!isOpen || !mode || !tripPlan) return null;

  const firstLeg = tripPlan.legs?.[0];
  const primaryDest = tripPlan.destinations?.[0];
  const primaryLat = firstLeg?.meta?.lat ?? primaryDest?.latitude;
  const primaryLng = firstLeg?.meta?.lng ?? primaryDest?.longitude;

  const diningUrl =
    primaryDest && primaryLat && primaryLng
      ? `/dining?slug=${primaryDest.slug}&name=${encodeURIComponent(primaryDest.name)}&lat=${primaryLat}&lng=${primaryLng}`
      : "/dining";

  const hotelUrl =
    primaryDest && primaryLat && primaryLng
      ? `/hotels?slug=${primaryDest.slug}&name=${encodeURIComponent(primaryDest.name)}&lat=${primaryLat}&lng=${primaryLng}&checkIn=${travelDate}&days=${tripPlan.days}&guests=${tripPlan.travelers}${confirmedBooking ? `&tripRef=${confirmedBooking.id}` : ""}`
      : "/hotels";

  const tierMultiplier = tier === "Comfort" ? 1.15 : tier === "Budget" ? 0.9 : 1;
  const finalFare = Math.round(mode.breakdown.items[0].amount * tierMultiplier);

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (hasConflict && !allowConflict) return;

    const isForOther = bookingFor === "other";
    const booking = {
      id: `VIZ-${Date.now().toString().slice(-6)}`,
      userEmail: user?.email || "guest@vizitorz.in",
      bookedBy: user?.name || "Vizitorz Traveler",
      bookedFor: bookingFor,
      passengerName: isForOther
        ? guestName.trim()
        : user?.name || "Vizitorz Traveler",
      phone: isForOther ? guestPhone.trim() : phone.trim(),
      guestDetails: isForOther
        ? {
          name: guestName.trim(),
          phone: guestPhone.trim(),
          email: guestEmail.trim(),
          relation: guestRelation,
        }
        : null,

      from: tripPlan.origin.name,
      originId: tripPlan.origin.id,
      to: tripPlan.stopNamesChain,

      destinationSlugs: tripPlan.destinations.map((d) => d.slug),

      stops: tripPlan.destinations.map((destination) => ({
        slug: destination.slug,
        name: destination.name || destination.title || destination.slug,
      })),

      stopsCount: tripPlan.destinations.length,

      days: tripPlan.days,
      mode: mode.title,
      modeId: mode.id,
      tier,
      travelDate,
      travelTime,
      travelers: tripPlan.travelers,
      roundTrip: tripPlan.roundTrip,
      amountPaid: finalFare,
      status: "confirmed",
      bookedWithConflict: hasConflict,
      createdAt: new Date().toISOString(),
    };

    try {
      const savedBooking = await saveBooking(booking);

      setConfirmedBooking(savedBooking);

      if (onBooked) {
        onBooked(savedBooking);
      }
    } catch (error) {
      alert(error.message || "Unable to complete booking.");
    }
  };

  const handleClose = () => {
    setConfirmedBooking(null);
    setBookingFor("self");
    setGuestName("");
    setGuestPhone("");
    setGuestEmail("");
    setAllowConflict(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-forest/20 bg-cream p-6 text-[#17241f] shadow-2xl">
        {confirmedBooking ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-leaf text-xl font-bold text-forest">
              ✓
            </div>
            <h3 className="font-display text-2xl font-bold text-forest">
              Booked with Vizitorz!
            </h3>
            <p className="text-sm text-forest/80">
              Booking ID:{" "}
              <strong className="text-forest">{confirmedBooking.id}</strong>
            </p>

            {confirmedBooking.bookedWithConflict && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                ⚠️ Schedule Conflict Warning: This trip overlaps with another
                booking on {confirmedBooking.travelDate} at{" "}
                {confirmedBooking.travelTime}.
              </div>
            )}

            <div className="space-y-1 rounded-xl border border-forest/15 bg-white p-4 text-left text-sm">
              <p>
                <strong>Route:</strong> {confirmedBooking.from} →{" "}
                {confirmedBooking.to}
              </p>
              <p>
                <strong>Mode:</strong> {confirmedBooking.mode} (
                {confirmedBooking.tier})
              </p>
              <p>
                <strong>Date & Time:</strong> {confirmedBooking.travelDate} at{" "}
                {confirmedBooking.travelTime} · {confirmedBooking.travelers}{" "}
                Traveler(s)
              </p>
              <p>
                <strong>Traveler:</strong> {confirmedBooking.passengerName}
                {confirmedBooking.bookedFor === "other" &&
                  confirmedBooking.guestDetails?.relation && (
                    <span className="ml-1.5 rounded-full bg-forest/10 px-2 py-0.5 text-xs font-semibold text-forest">
                      Booked for {confirmedBooking.guestDetails.relation}
                    </span>
                  )}
              </p>
              <p>
                <strong>Transport Fare:</strong> ₹
                {confirmedBooking.amountPaid.toLocaleString("en-IN")}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Link
                href={diningUrl}
                className="rounded-full border border-forest/30 bg-white px-4 py-2 text-xs font-semibold text-forest hover:bg-forest/5"
              >
                🍽️ Explore Dining Map
              </Link>
              <Link
                href={hotelUrl}
                className="rounded-full bg-leaf px-4 py-2 text-xs font-semibold text-forest hover:bg-leaf/90"
              >
                🏨 Book Hotel for This Trip →
              </Link>
            </div>

            <button
              onClick={handleClose}
              className="w-full rounded-full bg-forest px-6 py-2.5 font-semibold text-white transition hover:bg-forest/90"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between border-b border-forest/15 pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-forest/70">
                  Vizitorz Transport Desk
                </p>
                <h3 className="font-display text-xl font-bold text-forest">
                  Book {mode.title} ({tripPlan.destinations.length} Stop
                  {tripPlan.destinations.length > 1 ? "s" : ""})
                </h3>
              </div>
              <button
                onClick={handleClose}
                className="rounded-full px-3 py-1 text-sm font-semibold text-forest/70 hover:bg-forest/10"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirm} className="space-y-4">
              <div className="rounded-xl bg-forest/5 p-3 text-sm">
                <p className="font-semibold text-forest">{mode.routeSummary}</p>
                <p className="text-xs text-forest/75">
                  ETA: {mode.eta} · {tripPlan.travelers} Traveler(s) ·{" "}
                  {tripPlan.roundTrip ? "Round Trip" : "One Way"}
                </p>
              </div>

              {/* Feature 4: Who is this trip for? */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-forest">
                  Who is travelling?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBookingFor("self")}
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${bookingFor === "self"
                      ? "border-forest bg-forest text-white"
                      : "border-forest/20 bg-white text-forest hover:bg-forest/5"
                      }`}
                  >
                    For Myself
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingFor("other")}
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${bookingFor === "other"
                      ? "border-forest bg-forest text-white"
                      : "border-forest/20 bg-white text-forest hover:bg-forest/5"
                      }`}
                  >
                    For Someone Else
                  </button>
                </div>
              </div>

              {/* Guest details when booking for someone else */}
              {bookingFor === "other" && (
                <div className="space-y-3 rounded-xl border border-forest/20 bg-white p-3.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-forest/70">
                    Traveller Details
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-forest">
                        Traveller Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Aarav Sharma"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        className="w-full rounded-xl border border-forest/25 bg-cream/40 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-forest">
                        Traveller Phone *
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
                        onChange={(e) => setGuestPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                        className="w-full rounded-xl border border-forest/25 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-forest">
                        Traveller Email (Optional)
                      </label>
                      <input
                        type="email"
                        placeholder="guest@example.com"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        className="w-full rounded-xl border border-forest/25 bg-cream/40 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-forest">
                        Relationship
                      </label>
                      <select
                        value={guestRelation}
                        onChange={(e) => setGuestRelation(e.target.value)}
                        className="w-full rounded-xl border border-forest/25 bg-cream/40 px-3 py-2 text-sm text-forest"
                      >
                        <option value="Family">Family</option>
                        <option value="Friend">Friend</option>
                        <option value="Parent">Parent</option>
                        <option value="Spouse">Spouse</option>
                        <option value="Colleague">Colleague</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Date, Time & Contact Phone */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest">
                    Travel Date
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split("T")[0]}
                    value={travelDate}
                    onChange={(e) => {
                      setTravelDate(e.target.value);
                      setAllowConflict(false);
                    }}
                    className="w-full rounded-xl border border-forest/25 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest">
                    Departure Time
                  </label>
                  <input
                    type="time"
                    required
                    value={travelTime}
                    onChange={(e) => {
                      setTravelTime(e.target.value);
                      setAllowConflict(false);
                    }}
                    className="w-full rounded-xl border border-forest/25 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {bookingFor === "self" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    maxLength={10}
                    pattern="[0-9]{10}"
                    title="Enter a valid 10-digit phone number"
                    placeholder="98XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    className="w-full rounded-xl border border-forest/25 bg-white px-3 py-2 text-sm"
                  />
                </div>
              )}

              {/* Feature 2 & 3: Conflict Alert */}
              {hasConflict && (
                <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
                  <p className="font-bold">
                    ⚠️ Schedule Conflict Detected ({travelDate} at {travelTime})
                  </p>
                  <p className="text-amber-900/90">
                    You already have an active trip at this exact date and time:
                  </p>
                  <ul className="list-disc space-y-0.5 pl-4 font-medium">
                    {conflictingTrips.map((c) => (
                      <li key={c.id}>
                        {c.id}: {c.from} → {c.to} ({c.mode})
                      </li>
                    ))}
                  </ul>
                  <label className="mt-2 flex cursor-pointer items-center gap-2 pt-1 font-semibold">
                    <input
                      type="checkbox"
                      checked={allowConflict}
                      onChange={(e) => setAllowConflict(e.target.checked)}
                      className="h-4 w-4 accent-amber-700"
                    />
                    Book anyway (a conflict warning sign will appear on this trip)
                  </label>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-forest">
                  Comfort Tier
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["Budget", "Standard", "Comfort"].map((option) => (
                    <button
                      type="button"
                      key={option}
                      onClick={() => setTier(option)}
                      className={`rounded-xl border py-2 text-xs font-semibold transition ${tier === option
                        ? "border-forest bg-forest text-white"
                        : "border-forest/20 bg-white text-forest hover:bg-forest/5"
                        }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-forest/20 bg-white p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-forest/70">
                  Plan Food & Stay Near {primaryDest?.name}
                </p>
                <p className="mt-0.5 text-[11px] text-forest/70">
                  Explore live breakfast/lunch/dining spots or compare hotels with distance from the main viewpoint.
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Link
                    href={diningUrl}
                    target="_blank"
                    className="rounded-xl border border-forest/25 bg-cream px-3 py-2 text-center text-xs font-semibold text-forest transition hover:bg-forest hover:text-white"
                  >
                    🍽️ Check Dining & Breakfast
                  </Link>
                  <Link
                    href={hotelUrl}
                    target="_blank"
                    className="rounded-xl bg-forest px-3 py-2 text-center text-xs font-semibold text-leaf transition hover:bg-forest/90"
                  >
                    🏨 View Hotels & Book Stay
                  </Link>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-forest/15 bg-white px-4 py-3">
                <span className="text-sm font-medium text-forest/80">
                  Estimated Transport Fare
                </span>
                <span className="text-xl font-bold text-forest">
                  ₹{finalFare.toLocaleString("en-IN")}
                </span>
              </div>

              <button
                type="submit"
                disabled={hasConflict && !allowConflict}
                className="w-full rounded-full bg-leaf py-3 font-semibold text-forest shadow-md transition hover:bg-leaf/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {hasConflict
                  ? "Confirm Booking Anyway"
                  : "Confirm Booking with Vizitorz"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}