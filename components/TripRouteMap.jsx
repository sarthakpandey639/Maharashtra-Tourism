"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import { DESTINATION_TRIP_META } from "../data/tripPlannerData";

export default function TripRouteMap({ tripPlan, selectedMode }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !tripPlan) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current, { scrollWheelZoom: false });
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);

    const createBadge = (label, bg, textColor = "#ffffff") =>
      L.divIcon({
        className: "custom-trip-pin",
        html: `<div style="background:${bg};color:${textColor};padding:4px 9px;border-radius:9999px;font-weight:700;font-size:12px;white-space:nowrap;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.25);">${label}</div>`,
        iconSize: [110, 28],
        iconAnchor: [55, 14],
      });

    const startPoint = [tripPlan.origin.lat, tripPlan.origin.lng];
    L.marker(startPoint, {
      icon: createBadge(`Start: ${tripPlan.origin.name}`, "#16372f", "#bddd8c"),
    })
      .addTo(map)
      .bindPopup(`<strong>Starting Point:</strong> ${tripPlan.origin.name}`);

    const outboundCoords = [startPoint];

    // Plot numbered destinations and food stops per leg
    tripPlan.legs.forEach((leg, idx) => {
      leg.foodStops.forEach((stop) => {
        const stopPt = [stop.lat, stop.lng];
        if (selectedMode !== "airways") outboundCoords.push(stopPt);

        L.marker(stopPt, { icon: createBadge("Food Stop", "#d97706", "#ffffff") })
          .addTo(map)
          .bindPopup(
            `<div style="min-width:180px">
              <strong>${stop.name}</strong><br/>
              <span style="font-size:12px;color:#555">Leg ${leg.legNumber}: ${stop.legLabel}</span><br/>
              <span style="font-size:12px"><strong>Try:</strong> ${stop.specialty}</span><br/>
              <span style="font-size:12px"><strong>Avg:</strong> ₹${stop.avgCost}/person</span>
            </div>`
          );
      });

      const meta = DESTINATION_TRIP_META[leg.toSlug];
      if (meta) {
        const destPt = [meta.lat, meta.lng];
        outboundCoords.push(destPt);

        L.marker(destPt, {
          icon: createBadge(`${idx + 1}. ${leg.toName}`, "#bddd8c", "#16372f"),
        })
          .addTo(map)
          .bindPopup(
            `<strong>Stop ${idx + 1}: ${leg.toName}</strong><br/>
             <span style="font-size:12px">Leg distance: ${leg.roadKm} km (${leg.roadEta})</span>`
          );
      }
    });

    const lineStyle =
      selectedMode === "airways"
        ? { color: "#16372f", weight: 3, dashArray: "8 8" }
        : selectedMode === "railways"
          ? { color: "#2563eb", weight: 4, dashArray: "4 6" }
          : { color: "#16372f", weight: 4 };

    const mainLine = L.polyline(outboundCoords, lineStyle).addTo(map);
    let bounds = mainLine.getBounds();

    // Dashed return leg back to origin if round trip
    if (tripPlan.roundTrip && outboundCoords.length > 1) {
      const returnLine = L.polyline(
        [outboundCoords[outboundCoords.length - 1], startPoint],
        { color: "#64748b", weight: 2.5, dashArray: "6 8", opacity: 0.75 }
      ).addTo(map);
      bounds = bounds.extend(returnLine.getBounds());
    }

    map.fitBounds(bounds, { padding: [45, 45] });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [tripPlan, selectedMode]);

  return (
    <div
      ref={containerRef}
      className="h-[380px] w-full overflow-hidden rounded-2xl border border-forest/15 shadow-sm"
    />
  );
}