"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams } from "next/navigation";
import ProtectedRoute from "../../../components/ProtectedRoute";
import { getHotelBookingByRef } from "../../../utils/hotelBookings";

const PlacesMap = dynamic(() => import("../../../components/PlacesMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] items-center justify-center rounded-2xl border border-forest/15 bg-white text-sm text-forest/70">
      Loading hotel & dining map...
    </div>
  ),
});

function HotelBookingDetailContent() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [nearbyDining, setNearbyDining] = useState([]);
  const [drivingInfo, setDrivingInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function loadAll() {
      try {
        const data = await getHotelBookingByRef(id);
        if (!active) return;
        setBooking(data);

        const [diningRes, routeRes] = await Promise.all([
          fetch(`/api/travel-data?type=dining&lat=${data.hotelLat}&lon=${data.hotelLng}&radius=4000`),
          fetch(
            `/api/travel-data?type=route&coords=${data.hotelLng},${data.hotelLat};${data.viewpointLng},${data.viewpointLat}`
          ),
        ]);

        if (active && diningRes.ok) {
          const dining = await diningRes.json();
          setNearbyDining(Array.isArray(dining) ? dining.slice(0, 10) : []);
        }
        if (active && routeRes.ok) {
          const route = await routeRes.json();
          setDrivingInfo(route);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAll();
    return () => { active = false; };
  }, [id]);

  if (loading) return <div className="p-10 text-center text-forest">Loading booking details...</div>;
  if (error || !booking) {
    return (
      <div className="mx-auto max-w-2xl p-10 text-center">
        <p className="text-red-600">{error || "Booking not found."}</p>
        <Link href="/plan-my-trip" className="mt-4 inline-block underline text-forest">
          Back to Plan My Trip
        </Link>
      </div>
    );
  }

  const details = booking.hotelDetails || {};
  const googleDirUrl = `https://www.google.com/maps/dir/?api=1&origin=${booking.hotelLat},${booking.hotelLng}&destination=${booking.viewpointLat},${booking.viewpointLng}&travelmode=driving`;

  return (
    <main className="min-h-screen bg-cream pb-16 text-[#17241f]">
      <section className="bg-forest py-10 text-white">
        <div className="mx-auto max-w-6xl px-6">
          <span className="rounded-full bg-leaf px-3 py-1 text-xs font-bold text-forest">
            Confirmed · {booking.bookingReference}
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            {booking.hotelName}
          </h1>
          <p className="mt-1 text-sm text-white/80">
            {booking.destinationName} · {booking.distanceKm} km from main viewpoint
            {drivingInfo ? ` (~${Math.max(5, Math.round(drivingInfo.totalDurationHours * 60))} min drive)` : ""}
          </p>
        </div>
      </section>

      <div className="mx-auto mt-8 max-w-6xl space-y-6 px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-forest/15 bg-white p-5 text-sm shadow-sm">
            <h2 className="font-display text-xl font-bold text-forest">Stay Summary</h2>
            <div className="mt-3 space-y-1.5 text-forest/85">
              <p><strong>Guest:</strong> {booking.guestName} ({booking.guestPhone})</p>
              <p><strong>Check-in:</strong> {booking.checkIn} ({details.checkInTime || "12:00 PM"})</p>
              <p><strong>Check-out:</strong> {booking.checkOut} ({details.checkOutTime || "11:00 AM"})</p>
              <p><strong>Room:</strong> {booking.roomType} × {booking.rooms} ({booking.nights} night(s), {booking.guests} guest(s))</p>
              <p className="pt-2 text-base font-bold text-forest">
                Total Paid: ₹{booking.totalAmount.toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-forest/15 bg-white p-5 text-sm shadow-sm lg:col-span-2">
            <h2 className="font-display text-xl font-bold text-forest">Property & Location Info</h2>
            <p className="mt-2 text-forest/80"><strong>Address:</strong> {details.address || "Near main viewpoint"}</p>
            {details.phone && <p className="mt-1 text-forest/80"><strong>Hotel Phone:</strong> {details.phone}</p>}
            {details.website && (
              <p className="mt-1">
                <strong>Website:</strong>{" "}
                <a href={details.website} target="_blank" rel="noopener noreferrer" className="text-forest underline">
                  {details.website}
                </a>
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {(details.amenities || ["Free Wi-Fi", "24x7 Front Desk"]).map((a) => (
                <span key={a} className="rounded-full bg-leaf/30 px-3 py-1 text-xs font-semibold text-forest">
                  {a}
                </span>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={googleDirUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white"
              >
                Directions to Main Viewpoint ↗
              </a>
              <Link
                href={`/dining?slug=${booking.destinationSlug}&name=${encodeURIComponent(booking.hotelName)}&lat=${booking.hotelLat}&lng=${booking.hotelLng}`}
                className="rounded-full border border-forest/25 bg-cream px-4 py-2 text-xs font-semibold text-forest"
              >
                Full Dining Explorer →
              </Link>
            </div>
          </div>
        </div>

        <section className="rounded-2xl border border-forest/15 bg-white p-5 shadow-sm">
          <h2 className="font-display text-xl font-bold text-forest">
            Hotel, Main Viewpoint & Nearby Dining Map
          </h2>
          <p className="mb-4 text-xs text-forest/70">
            Shows your booked hotel, the dashed line to {booking.destinationName}, and top nearby breakfast/lunch/dinner spots.
          </p>
          <PlacesMap
            viewpoint={{ name: booking.destinationName, lat: booking.viewpointLat, lng: booking.viewpointLng }}
            places={[
              {
                id: booking.bookingReference,
                name: booking.hotelName,
                latitude: booking.hotelLat,
                longitude: booking.hotelLng,
                distanceKm: booking.distanceKm,
                pricePerNight: booking.pricePerNight,
              },
            ]}
            secondaryPlaces={nearbyDining}
            selectedPlaceId={booking.bookingReference}
            kind="hotel"
            height="420px"
          />
        </section>

        <section className="rounded-2xl border border-forest/15 bg-white p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold text-forest">
            Breakfast, Lunch & Dinner Near Your Hotel ({nearbyDining.length})
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {nearbyDining.map((spot) => (
              <div key={spot.id} className="rounded-xl border border-forest/15 bg-cream/60 p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-forest">{spot.name}</span>
                  <span className="rounded-full bg-forest px-2 py-0.5 text-[10px] text-leaf">
                    {spot.distanceKm} km
                  </span>
                </div>
                <p className="mt-1 text-forest/75">{spot.cuisine}</p>
                <p className="mt-0.5 text-forest/65">{spot.openingHours}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function HotelBookingDetailPage() {
  return (
    <ProtectedRoute>
      <HotelBookingDetailContent />
    </ProtectedRoute>
  );
}
