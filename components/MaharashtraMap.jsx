"use client";

import { useEffect, useState } from "react";

import {
  MapContainer,
  TileLayer,
  ZoomControl,
  ScaleControl,
  GeoJSON,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";

import L from "leaflet";

import tourismPlaces from "../data/tourismPlaces";

// Category colors
const categoryColors = {
  Forts: "#dc2626",
  Caves: "#7c3aed",
  Beaches: "#0284c7",
  "Hill Stations": "#16a34a",
  Wildlife: "#ca8a04",
  "National Parks": "#15803d",
  Temples: "#ea580c",
  Heritage: "#475569",
  Other: "#2563eb",
};

// Marker icon
function createMarkerIcon(color, selected = false) {
  const size = selected ? 28 : 18;

  return L.divIcon({
    className: "",
    html: `
      <div style="
        background:${color};
        width:${size}px;
        height:${size}px;
        border:3px solid white;
        border-radius:50%;
        box-shadow:0 2px 8px rgba(0,0,0,0.5);
      "></div>
    `,
    iconSize: [size + 6, size + 6],
    iconAnchor: [(size + 6) / 2, (size + 6) / 2],
  });
}

// Red marker icon
function createRedMarkerIcon() {
  return L.divIcon({
    className: "",
    html: `
      <div style="
        width:30px;
        height:30px;
        background:#dc2626;
        border:3px solid white;
        border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        box-shadow:0 2px 8px rgba(0,0,0,0.5);
        position:relative;
      ">
        <div style="
          width:10px;
          height:10px;
          background:white;
          border-radius:50%;
          position:absolute;
          top:7px;
          left:7px;
        "></div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
  });
}

// Check actual polygon boundary
function isValidBoundary(geometry) {
  return (
    geometry &&
    (
      geometry.type === "Polygon" ||
      geometry.type === "MultiPolygon"
    )
  );
}

// Map controller
function MapController({ selectedPlace, boundaryData, highlightData }) {
  const map = useMap();

  useEffect(() => {
    const dataToShow = boundaryData || highlightData;

    if (dataToShow) {
      const layer = L.geoJSON(dataToShow);
      const bounds = layer.getBounds();

      if (bounds.isValid()) {
        map.flyToBounds(bounds, {
          padding: [40, 40],
          maxZoom: 10,
          duration: 1.5,
        });

        return;
      }
    }

    if (selectedPlace) {
      map.flyTo(
        [selectedPlace.latitude, selectedPlace.longitude],
        12,
        { duration: 1.5 }
      );
    }
  }, [selectedPlace, boundaryData, highlightData, map]);

  return null;
}

export default function MaharashtraMap() {
  const [districtData, setDistrictData] = useState(null);
  const [error, setError] = useState("");

  const [searchText, setSearchText] = useState("");
  const [selectedPlace, setSelectedPlace] = useState(null);

  const [showSuggestions, setShowSuggestions] = useState(false);

  const [apiPlaces, setApiPlaces] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [boundaryData, setBoundaryData] = useState(null);

  const [highlightData, setHighlightData] = useState(null);
  const [mapHighlight, setMapHighlight] = useState("");

  // Load Maharashtra districts
  useEffect(() => {
    async function loadDistricts() {
      try {
        const response = await fetch(
          "/data/maharashtra-districts-36.geojson"
        );

        if (!response.ok) {
          throw new Error("District file could not be loaded.");
        }

        const data = await response.json();
        setDistrictData(data);

      } catch (error) {
        console.error(error);
        setError(error.message);
      }
    }

    loadDistricts();
  }, []);


  useEffect(() => {
    async function loadHighlight() {
      const params = new URLSearchParams(window.location.search);
      const highlight = params.get("mapHighlight");
      setMapHighlight(highlight || "");
      setHighlightData(null);
      if (highlight === "state") {
        const response = await fetch("/maps/maharashtra.geojson");

        if (!response.ok) {
          throw new Error("Maharashtra boundary file not found.");
        }

        const data = await response.json();
        setHighlightData(data);
      }
      if (highlight === "coast") {
        const response = await fetch("/data/maharashtra-coastline.geojson");
        if (response.ok) {
          const data = await response.json();
          setHighlightData(data);
        }
      }
    }
    loadHighlight().catch(console.error);
  }, []);

  // Search API
  useEffect(() => {
    if (searchText.trim().length < 2 || !showSuggestions) {
      setApiPlaces([]);
      setSearchLoading(false);
      setSearchError("");
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setSearchLoading(true);
        setSearchError("");

        const response = await fetch(
          `/api/search?q=${encodeURIComponent(searchText.trim())}`,
          { signal: controller.signal }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Search failed.");
        }

        setApiPlaces(Array.isArray(data) ? data : []);

      } catch (error) {
        if (error.name !== "AbortError") {
          console.error(error);
          setApiPlaces([]);
          setSearchError("Unable to search locations.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };

  }, [searchText, showSuggestions]);

  // Local tourist places
  const localPlaces = tourismPlaces.filter((place) =>
    place.name.toLowerCase().includes(searchText.trim().toLowerCase())
  );

  // Convert API results
  const convertedApiPlaces = apiPlaces
    .filter((place) => {
      return (
        place.lat &&
        place.lon &&
        !localPlaces.some(
          (local) =>
            local.name.toLowerCase() ===
            (place.name || "").toLowerCase()
        )
      );
    })
    .map((place) => ({
      id: `api-${place.osm_type}-${place.osm_id}`,
      name: place.name || place.display_name,
      latitude: Number(place.lat),
      longitude: Number(place.lon),
      description: place.display_name,
      category: "Other",
      geojson: isValidBoundary(place.geojson)
        ? place.geojson
        : null,
    }));

  // Combined results
  const filteredPlaces = [
    ...localPlaces,
    ...convertedApiPlaces,
  ];

  // Select place
  function handleSelectPlace(place) {
    setSelectedPlace(place);
    setSearchText(place.name);
    setShowSuggestions(false);
    setApiPlaces([]);

    setBoundaryData(
      isValidBoundary(place.geojson)
        ? place.geojson
        : null
    );
  }

  // District style
  const districtStyle = {
    color: "#1e40af",
    weight: 1.5,
    opacity: 0.9,
    fillColor: "#60a5fa",
    fillOpacity: 0.12,
  };

  // District popup
  const onEachDistrict = (feature, layer) => {
    const districtName =
      feature.properties.district || "Unknown District";

    layer.bindPopup(`
      <h3 style="font-weight:bold;font-size:16px;">
        ${districtName}
      </h3>
      <p>Maharashtra District</p>
    `);

    layer.on({
      mouseover: (event) => {
        event.target.setStyle({
          weight: 3,
          color: "#1d4ed8",
          fillOpacity: 0.35,
        });
      },

      mouseout: (event) => {
        event.target.setStyle(districtStyle);
      },
    });
  };

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">

      {/* LEFT SIDE */}
      <div className="w-full">

        {/* Search */}
        <div className="relative z-[1000]">

          <h2 className="mb-2 text-lg font-bold text-gray-800">
            Explore Maharashtra
          </h2>

          <input
            type="text"
            value={searchText}
            placeholder="Search any place..."
            onChange={(event) => {
              setSearchText(event.target.value);
              setShowSuggestions(true);
              setSelectedPlace(null);
              setBoundaryData(null);
            }}
            onFocus={() => setShowSuggestions(true)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && filteredPlaces.length > 0) {
                handleSelectPlace(filteredPlaces[0]);
              }

              if (event.key === "Escape") {
                setShowSuggestions(false);
              }
            }}
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />

          {/* Suggestions */}
          {showSuggestions && searchText.trim() !== "" && (
            <div className="absolute left-0 right-0 top-full mt-1 max-h-64 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-xl">

              {searchLoading && (
                <p className="p-4 text-sm text-blue-600">
                  Searching Maharashtra...
                </p>
              )}

              {!searchLoading && searchError && (
                <p className="p-4 text-sm text-red-600">
                  {searchError}
                </p>
              )}

              {!searchLoading &&
                !searchError &&
                filteredPlaces.length > 0 &&
                filteredPlaces.slice(0, 8).map((place) => (
                  <button
                    key={place.id}
                    onClick={() => handleSelectPlace(place)}
                    className="block w-full border-b border-gray-100 px-4 py-3 text-left hover:bg-blue-50"
                  >
                    <span className="block font-semibold text-gray-800">
                      {place.name}
                    </span>

                    <span className="text-sm text-gray-500">
                      {place.category}
                    </span>
                  </button>
                ))}

              {!searchLoading &&
                !searchError &&
                searchText.trim().length >= 2 &&
                filteredPlaces.length === 0 && (
                  <p className="p-4 text-sm text-gray-500">
                    No places found in Maharashtra.
                  </p>
                )}

            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <p className="mt-3 text-sm text-red-600">
            District loading error: {error}
          </p>
        )}

        {/* Selected Place Details */}
        {selectedPlace && (
          <div className="mt-5 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

            <h3 className="font-bold text-gray-800">
              📍 {selectedPlace.name}
            </h3>

            <p className="mt-2 text-sm text-gray-600">
              {selectedPlace.description}
            </p>

            <div className="mt-3">

              <div className="mt-3">

                {boundaryData ? (
                  <p className="text-sm font-medium text-green-700">
                    ✓ Actual geographical boundary displayed in red.
                  </p>
                ) : (
                  <p className="text-sm text-gray-600">
                    Actual boundary is not available for this search result.
                  </p>
                )}

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${selectedPlace.latitude},${selectedPlace.longitude}`)}`}
                  target="\_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block rounded-lg bg-lime-600 px-4 py-2 text-sm font-semibold text-white no-underline transition hover\:bg-lime-700"

                >

                  Open in Google Maps ↗


                  &#x20;</a>

              </div>


            </div>

          </div>
        )}

      </div>

      {/* RIGHT SIDE MAP */}
      <div className="w-full">

        <div className="h-[480px] w-full overflow-hidden rounded-2xl border border-gray-300 shadow-md lg:h-[520px]">

          <MapContainer
            center={[19.7515, 75.7139]}
            zoom={6}
            minZoom={5}
            maxZoom={18}
            scrollWheelZoom={true}
            zoomControl={false}
            className="h-full w-full"
          >

            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={19}
            />

            <MapController
              selectedPlace={selectedPlace}
              boundaryData={boundaryData}
              highlightData={highlightData}
            />

            {/* District Boundaries */}
            {districtData && (
              <GeoJSON
                data={districtData}
                style={districtStyle}
                onEachFeature={onEachDistrict}
              />
            )}

            {/* Maharashtra State / Coastline Highlight */}
            {highlightData && (
              <GeoJSON
                key={mapHighlight}
                data={highlightData}
                style={{
                  color: "#ff0000",
                  weight: 5,
                  opacity: 1,
                  fillOpacity: 0,
                }}
              />
            )}

            {/* Selected Place Red Boundary Only */}
            {boundaryData && (
              <GeoJSON
                key={selectedPlace?.id}
                data={boundaryData}
                style={{
                  color: "#ff0000",
                  weight: 4,
                  opacity: 1,
                  fillOpacity: 0,
                }}
              />
            )}

            {/* Saved Tourist Places */}
            {tourismPlaces.map((place) => {
              const isSelected = selectedPlace?.id === place.id;

              return (
                <Marker
                  key={place.id}
                  position={[
                    place.latitude,
                    place.longitude,
                  ]}
                  icon={createMarkerIcon(
                    categoryColors[place.category] || "#2563eb",
                    isSelected
                  )}
                  zIndexOffset={isSelected ? 1000 : 0}
                >
                  <Popup>
                    <div style={{ minWidth: "190px" }}>

                      <h3 className="text-base font-bold">
                        {place.name}
                      </h3>

                      <p
                        className="mt-1 text-sm font-semibold"
                        style={{
                          color: categoryColors[place.category] || "#2563eb",
                        }}
                      >
                        {place.category}
                      </p>

                      <p className="mt-2 text-sm text-gray-700">
                        {place.description}
                      </p>

                      {selectedPlace?.name && (
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            `${place.latitude},${place.longitude}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-block rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white"
                        >
                          Open in Google Maps ↗
                        </a>
                      )}

                    </div>
                  </Popup>
                </Marker>
              );
            })}

            {/* Selected API Marker */}
            {selectedPlace &&
              typeof selectedPlace.id === "string" &&
              selectedPlace.id.startsWith("api-") && (
                <Marker
                  position={[
                    selectedPlace.latitude,
                    selectedPlace.longitude,
                  ]}
                  icon={createRedMarkerIcon()}
                  zIndexOffset={2000}
                >
                  <Popup>
                    <div>
                      <h3 className="font-bold">
                        {selectedPlace.name}
                      </h3>

                      <p className="mt-2 text-sm text-gray-600">
                        {selectedPlace.description}
                      </p>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          `${selectedPlace.latitude},${selectedPlace.longitude}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-block rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white"
                      >
                        Open in Google Maps ↗
                      </a>
                    </div>
                  </Popup>
                </Marker>
              )}

            <ZoomControl position="bottomright" />
            <ScaleControl position="bottomleft" />

          </MapContainer>

        </div>

      </div>

    </div>
  );
}