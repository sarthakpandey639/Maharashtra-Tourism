"use client";

import { useEffect, useRef, useState } from "react";
import { API_ROOT } from "../utils/apiConfig";


const DESTINATIONS_API =
  `${API_ROOT}/destinations/list.php`;

const OSRM_API = "https://router.project-osrm.org/route/v1/driving";

export default function TripRouteMap({ tripPlan, selectedMode }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  const [unavailableStops, setUnavailableStops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    if (!containerRef.current || !tripPlan?.origin) return;

    let cancelled = false;

    async function initializeMap() {
      const leafletModule = await import("leaflet");
      const L = leafletModule.default;
      setLoading(true);
      setApiError("");
      setUnavailableStops([]);

      try {
        // Fetch destinations from MySQL through PHP API.
        const response = await fetch(DESTINATIONS_API);

        if (!response.ok) {
          throw new Error(`Destination API returned ${response.status}`);
        }

        const result = await response.json();

        if (!result.success || !Array.isArray(result.data?.destinations)) {
          throw new Error("Invalid destinations API response.");
        }

        if (cancelled) return;

        const destinations = result.data.destinations;

        const destinationMap = new Map(
          destinations.map((destination) => [
            String(destination.slug).toLowerCase(),
            destination,
          ])
        );

        const originLat = Number(tripPlan.origin.lat);
        const originLng = Number(tripPlan.origin.lng);

        if (!Number.isFinite(originLat) || !Number.isFinite(originLng)) {
          throw new Error("Starting location has invalid coordinates.");
        }

        const startPoint = [originLat, originLng];

        // Match trip stops against the MySQL destinations.
        const validStops = [];
        const unavailable = [];

        (tripPlan.legs || []).forEach((leg) => {
          const destination = destinationMap.get(
            String(leg.toSlug || "").toLowerCase()
          );

          const lat = Number(destination?.latitude);
          const lng = Number(destination?.longitude);

          const hasValidCoordinates =
            destination &&
            destination.location_status === "verified" &&
            destination.latitude !== null &&
            destination.longitude !== null &&
            destination.latitude !== "" &&
            destination.longitude !== "" &&
            Number.isFinite(lat) &&
            Number.isFinite(lng) &&
            lat >= -90 &&
            lat <= 90 &&
            lng >= -180 &&
            lng <= 180;

          if (hasValidCoordinates) {
            validStops.push({
              ...leg,
              latitude: lat,
              longitude: lng,
              destination,
            });
          } else {
            unavailable.push(
              leg.toName || destination?.name || leg.toSlug || "Unknown destination"
            );
          }
        });

        if (cancelled) return;

        setUnavailableStops(unavailable);

        // Remove the previous map.
        if (mapRef.current) {
          mapRef.current.remove();
          mapRef.current = null;
        }

        const map = L.map(containerRef.current, {
          scrollWheelZoom: false,
        });

        mapRef.current = map;

        L.tileLayer(
          "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            attribution: "Â© OpenStreetMap contributors",
          }
        ).addTo(map);

        const createBadge = (label, bg, textColor = "#ffffff") =>
          L.divIcon({
            className: "custom-trip-pin",
            html: `
              <div style="
                background:${bg};
                color:${textColor};
                padding:4px 9px;
                border-radius:9999px;
                font-weight:700;
                font-size:12px;
                white-space:nowrap;
                border:2px solid #fff;
                box-shadow:0 2px 8px rgba(0,0,0,0.25);
              ">${label}</div>
            `,
            iconSize: [110, 28],
            iconAnchor: [55, 14],
          });

        // Starting point.
        L.marker(startPoint, {
          icon: createBadge(
            `Start: ${tripPlan.origin.name}`,
            "#16372f",
            "#bddd8c"
          ),
        })
          .addTo(map)
          .bindPopup(
            `<strong>Starting Point:</strong> ${tripPlan.origin.name}`
          );

        const routePoints = [startPoint];

        // Add only verified destinations to the map.
        validStops.forEach((stop, index) => {
          const point = [stop.latitude, stop.longitude];

          routePoints.push(point);

          L.marker(point, {
            icon: createBadge(
              `${index + 1}. ${stop.toName || stop.destination.name}`,
              "#bddd8c",
              "#16372f"
            ),
          })
            .addTo(map)
            .bindPopup(`
              <strong>Stop ${index + 1}: ${stop.toName || stop.destination.name
              }</strong>
              <br/>
              <span style="font-size:12px">
                ${stop.destination.district || ""}
              </span>
              <br/>
              <span style="font-size:12px">
                Coordinates verified
              </span>
            `);
        });

        const routeStyle =
          selectedMode === "airways"
            ? {
              color: "#16372f",
              weight: 3,
              dashArray: "8 8",
            }
            : selectedMode === "railways"
              ? {
                color: "#2563eb",
                weight: 4,
                dashArray: "4 6",
              }
              : {
                color: "#16372f",
                weight: 4,
              };

        let boundsPoints = [...routePoints];

        // Add the starting point at the end for round trips.
        if (tripPlan.roundTrip && routePoints.length > 1) {
          boundsPoints.push(startPoint);
        }

        // Draw real road geometry for road travel.
        if (
          selectedMode !== "airways" &&
          selectedMode !== "railways" &&
          routePoints.length > 1
        ) {
          const routeCoordinates = [...routePoints];

          if (tripPlan.roundTrip) {
            routeCoordinates.push(startPoint);
          }

          const coordinates = routeCoordinates
            .map(([lat, lng]) => `${lng},${lat}`)
            .join(";");

          try {
            const routeResponse = await fetch(
              `${OSRM_API}/${coordinates}?overview=full&geometries=geojson`
            );

            if (!routeResponse.ok) {
              throw new Error("Road route service unavailable.");
            }

            const routeData = await routeResponse.json();

            if (
              cancelled ||
              !routeData.routes ||
              !routeData.routes.length
            ) {
              throw new Error("No road route found.");
            }

            const roadCoordinates =
              routeData.routes[0].geometry.coordinates.map(
                ([lng, lat]) => [lat, lng]
              );

            L.polyline(roadCoordinates, routeStyle).addTo(map);
          } catch (error) {
            if (cancelled) return;

            // Fallback if OSRM cannot return road geometry.
            L.polyline(boundsPoints, {
              ...routeStyle,
              dashArray: "8 6",
              opacity: 0.7,
            }).addTo(map);
          }
        } else if (routePoints.length > 1) {
          // Air and rail modes retain the existing schematic route line.
          L.polyline(boundsPoints, routeStyle).addTo(map);
        }

        // Show all available map points.
        const bounds = L.latLngBounds(boundsPoints);

        if (bounds.isValid()) {
          map.fitBounds(bounds, {
            padding: [45, 45],
            maxZoom: 12,
          });
          requestAnimationFrame(() => {
            map.invalidateSize({ pan: false });
          });
        } else {
          map.setView(startPoint, 8);
        }
      } catch (error) {
        console.error("Trip map error:", error);

        if (!cancelled) {
          setApiError(
            "Unable to load destination locations. Please check the API."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    initializeMap();

    return () => {
      cancelled = true;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [tripPlan, selectedMode]);

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        style={{
          height: "380px",
          minHeight: "380px",
          width: "100%",
          position: "relative",
        }}
        className="w-full overflow-hidden rounded-2xl border border-forest/15 shadow-sm"
      />

      {loading && (
        <p className="text-sm text-gray-500">
          Loading destination locations...
        </p>
      )}

      {apiError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {apiError}
        </p>
      )}

      {unavailableStops.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
          <p className="text-sm font-semibold text-amber-800">
            Map locations not verified
          </p>

          <p className="mt-1 text-sm text-amber-700">
            These selected destinations are not displayed on the map because
            their coordinates have not been verified:
          </p>

          <ul className="mt-2 list-inside list-disc text-sm text-amber-700">
            {unavailableStops.map((name, index) => (
              <li key={`${name}-${index}`}>{name}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
