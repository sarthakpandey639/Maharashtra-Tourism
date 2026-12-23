"use client";

import { useEffect, useRef } from "react";

export default function PlacesMap({
  viewpoint,
  places = [],
  secondaryPlaces = [],
  selectedPlaceId = null,
  onSelectPlace,
  kind = "hotel",
  height = "460px",
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const placesKey = places.map((p) => p.id).join(",");
  const secondaryKey = secondaryPlaces.map((p) => p.id).join(",");

  useEffect(() => {
    if (!containerRef.current || !viewpoint) return;
    let cancelled = false;

    async function renderMap() {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      const center = [Number(viewpoint.lat), Number(viewpoint.lng)];
      const map = L.map(containerRef.current, { scrollWheelZoom: false }).setView(center, 13);
      mapRef.current = map;

      // Keyless OpenStreetMap tiles (no API key required) with soft muted styling
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      const tilePane = map.getPane("tilePane");
      if (tilePane) {
        tilePane.style.filter = "saturate(0.7) brightness(1.03)";
      }

      const makePill = (label, bg, color = "#ffffff") =>
        L.divIcon({
          className: "vizitorz-place-pill",
          html: `<div style="display:inline-flex;align-items:center;gap:4px;background:${bg};color:${color};padding:4px 10px;border-radius:9999px;font-weight:700;font-size:11px;white-space:nowrap;border:2px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.28);transform:translate(-50%,-50%);">${label}</div>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });

      const makeDot = (num, bg) =>
        L.divIcon({
          className: "vizitorz-place-dot",
          html: `<div style="width:24px;height:24px;border-radius:9999px;background:${bg};color:#ffffff;font-weight:700;font-size:11px;display:flex;align-items:center;justify-content:center;border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.28);transform:translate(-50%,-50%);">${num}</div>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });

      const boundsPoints = [center];

      // Main Viewpoint Pin
      L.marker(center, {
        icon: makePill(`&#9733; ${viewpoint.name}`, "#16372f", "#bddd8c"),
        zIndexOffset: 1000,
      })
        .addTo(map)
        .bindPopup(`<strong>Main Viewpoint:</strong><br/>${viewpoint.name}`);

      // Build visible pins:
      // 1. Keep real 1-based list index for every place
      // 2. Show up to 30 compact numbered dots (first 20 + evenly sampled from the rest so 5-10km items appear too)
      // 3. ALWAYS include the currently selected place even if its list index is > 30 (fixes #26+ / >5km clicks!)
      const indexed = places.map((place, idx) => ({ place, num: idx + 1 }));
      const visibleMap = new Map();

      const maxDots = 30;
      if (indexed.length <= maxDots) {
        indexed.forEach((entry) => visibleMap.set(entry.place.id, entry));
      } else {
        indexed.slice(0, 20).forEach((entry) => visibleMap.set(entry.place.id, entry));
        const rest = indexed.slice(20);
        const step = Math.max(1, Math.floor(rest.length / 10));
        for (let i = 0; i < rest.length && visibleMap.size < maxDots; i += step) {
          visibleMap.set(rest[i].place.id, rest[i]);
        }
      }

      const selectedEntry = indexed.find((e) => e.place.id === selectedPlaceId);
      if (selectedEntry) {
        visibleMap.set(selectedEntry.place.id, selectedEntry);
      }

      let selectedCoords = null;

      visibleMap.forEach(({ place, num }) => {
        const pt = [Number(place.latitude), Number(place.longitude)];
        if (!Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) return;

        const isSelected = place.id === selectedPlaceId;
        const dotBg = kind === "hotel" ? "#2563eb" : "#059669";

        if (isSelected) {
          selectedCoords = pt;
        } else {
          boundsPoints.push(pt);
        }

        const shortName =
          place.name.length > 22 ? place.name.slice(0, 22) + "..." : place.name;

        const icon = isSelected
          ? makePill(`#${num} ${shortName}`, "#d97706", "#ffffff")
          : makeDot(num, dotBg);

        const marker = L.marker(pt, {
          icon,
          zIndexOffset: isSelected ? 950 : 100,
        }).addTo(map);

        const priceLine = place.pricePerNight
          ? `<br/><span style="font-size:12px;font-weight:700;">&#8377;${place.pricePerNight.toLocaleString("en-IN")}/night</span>`
          : place.costForTwo
            ? `<br/><span style="font-size:12px;font-weight:700;">~&#8377;${place.costForTwo.toLocaleString("en-IN")} for two</span>`
            : "";

        marker.bindPopup(`
          <strong>#${num} ${place.name}</strong><br/>
          <span style="font-size:12px;">${place.distanceKm} km from ${viewpoint.name}</span>
          ${priceLine}
          ${place.cuisine ? `<br/><span style="font-size:11px;color:#444;">${place.cuisine}</span>` : ""}
        `);

        marker.on("click", () => {
          if (onSelectPlace) onSelectPlace(place);
        });

        if (isSelected) {
          L.polyline([center, pt], {
            color: "#d97706",
            weight: 3,
            dashArray: "6 6",
          }).addTo(map);
        }
      });

      secondaryPlaces.slice(0, 12).forEach((spot, idx) => {
        const pt = [Number(spot.latitude), Number(spot.longitude)];
        if (!Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) return;
        boundsPoints.push(pt);

        L.marker(pt, {
          icon: makeDot(idx + 1, "#059669"),
          zIndexOffset: 50,
        })
          .addTo(map)
          .bindPopup(
            `<strong>${spot.name}</strong><br/><span style="font-size:12px;">${spot.cuisine || "Dining"} &middot; ${spot.distanceKm} km away</span>`
          );
      });

      // If a place is selected, always make sure both Viewpoint & Selected Place fit cleanly in view
      if (selectedCoords) {
        map.fitBounds(L.latLngBounds([center, selectedCoords]), {
          padding: [70, 70],
          maxZoom: 15,
        });
      } else if (boundsPoints.length > 1) {
        map.fitBounds(L.latLngBounds(boundsPoints), {
          padding: [45, 45],
          maxZoom: 15,
        });
      }

      requestAnimationFrame(() => map.invalidateSize({ pan: false }));
    }

    renderMap();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [viewpoint?.lat, viewpoint?.lng, viewpoint?.name, placesKey, secondaryKey, selectedPlaceId, kind]);

  return (
    <div
      ref={containerRef}
      style={{ height, minHeight: height, width: "100%", position: "relative" }}
      className="w-full overflow-hidden rounded-2xl border border-forest/15 shadow-sm"
    />
  );
}
