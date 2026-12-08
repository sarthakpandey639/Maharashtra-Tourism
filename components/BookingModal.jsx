"use client";

import { useEffect, useState } from "react";

export default function BookingModal({ isOpen, onClose, user, tripPlan, mode, onBooked }) {
    const [travelDate, setTravelDate] = useState(
        new Date(Date.now() + 3 * 86400000).toISOString().split("T")[0]
    );
    const [phone, setPhone] = useState(user?.phone || "");
    const [tier, setTier] = useState("Standard");
    const [confirmedBooking, setConfirmedBooking] = useState(null);
    useEffect(() => {
        if (isOpen && user?.phone) {
            setPhone(user.phone);
        }
    }, [isOpen, user?.phone]);

    if (!isOpen || !mode || !tripPlan) return null;

    const tierMultiplier = tier === "Comfort" ? 1.15 : tier === "Budget" ? 0.9 : 1;
    const finalFare = Math.round(mode.breakdown.items[0].amount * tierMultiplier);

    const handleConfirm = (e) => {
        e.preventDefault();
        const booking = {
            id: `VIZ-${Date.now().toString().slice(-6)}`,
            userEmail: user?.email || "guest@vizitorz.in",
            passengerName: user?.name || "Vizitorz Traveler",
            phone,
            from: tripPlan.origin.name,
            to: tripPlan.stopNamesChain,
            destinationSlugs: tripPlan.destinations.map((d)=>d.slug),
            stopsCount: tripPlan.destinations.length,
            mode: mode.title,
            modeId: mode.id,
            tier,
            travelDate,
            travelers: tripPlan.travelers,
            roundTrip: tripPlan.roundTrip,
            amountPaid: finalFare,
            createdAt: new Date().toISOString(),
        };

        const existing = JSON.parse(localStorage.getItem("vizitorz_bookings") || "[]");
        localStorage.setItem("vizitorz_bookings", JSON.stringify([booking, ...existing]));
        setConfirmedBooking(booking);
        if (onBooked) onBooked(booking);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl border border-forest/20 bg-cream p-6 text-[#17241f] shadow-2xl">
                {confirmedBooking ? (
                    <div className="space-y-4 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-leaf text-xl font-bold text-forest">
                            ✓
                        </div>
                        <h3 className="font-display text-2xl font-bold text-forest">
                            Booked with Vizitorz!
                        </h3>
                        <p className="text-sm text-forest/80">
                            Booking ID: <strong className="text-forest">{confirmedBooking.id}</strong>
                        </p>
                        <div className="rounded-xl border border-forest/15 bg-white p-4 text-left text-sm space-y-1">
                            <p><strong>Route:</strong> {confirmedBooking.from} → {confirmedBooking.to}</p>
                            <p><strong>Mode:</strong> {confirmedBooking.mode} ({confirmedBooking.tier})</p>
                            <p><strong>Date:</strong> {confirmedBooking.travelDate} · {confirmedBooking.travelers} Traveler(s)</p>
                            <p><strong>Transport Fare:</strong> ₹{confirmedBooking.amountPaid.toLocaleString("en-IN")}</p>
                        </div>
                        <button
                            onClick={() => {
                                setConfirmedBooking(null);
                                onClose();
                            }}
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
                                    Book {mode.title} ({tripPlan.destinations.length} Stop{tripPlan.destinations.length > 1 ? "s" : ""})
                                </h3>
                            </div>
                            <button
                                onClick={onClose}
                                className="rounded-full px-3 py-1 text-sm font-semibold text-forest/70 hover:bg-forest/10"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleConfirm} className="space-y-4">
                            <div className="rounded-xl bg-forest/5 p-3 text-sm">
                                <p className="font-semibold text-forest">{mode.routeSummary}</p>
                                <p className="text-xs text-forest/75">
                                    ETA: {mode.eta} · {tripPlan.travelers} Traveler(s) · {tripPlan.roundTrip ? "Round Trip" : "One Way"}
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-forest">Travel Date</label>
                                    <input
                                        type="date"
                                        required
                                        value={travelDate}
                                        onChange={(e) => setTravelDate(e.target.value)}
                                        className="w-full rounded-xl border border-forest/25 bg-white px-3 py-2 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-forest">Contact Phone</label>
                                    <input
                                        type="tel"
                                        required
                                        placeholder="+91 98XXXXXXXX"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full rounded-xl border border-forest/25 bg-white px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-forest">Comfort Tier</label>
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

                            <div className="flex items-center justify-between rounded-xl border border-forest/15 bg-white px-4 py-3">
                                <span className="text-sm font-medium text-forest/80">Estimated Transport Fare</span>
                                <span className="text-xl font-bold text-forest">
                                    ₹{finalFare.toLocaleString("en-IN")}
                                </span>
                            </div>

                            <button
                                type="submit"
                                className="w-full rounded-full bg-leaf py-3 font-semibold text-forest shadow-md transition hover:bg-leaf/90"
                            >
                                Confirm Booking with Vizitorz
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}