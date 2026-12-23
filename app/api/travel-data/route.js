import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MAX_DISTANCE_KM = 10;
const CACHE_TTL_MS = 15 * 60 * 1000;

const OVERPASS_MIRRORS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];

const LUXURY_HOTEL_RE =
  /\b(taj|oberoi|trident|four seasons|st\.?\s*regis|itc|marriott|jw\s*marriott|hyatt|hilton|intercontinental|sofitel|leela|westin|vivanta|president|sahara star|lalit|radisson|novotel|ritz|conrad|sheraton|palace|grand)\b/i;

const FINE_DINING_RE =
  /\b(taj|oberoi|trident|wasabi|shamiana|sea lounge|golden dragon|masala kraft|souk|vetro|fenix|zia|celini|peshawri|dum pukht|yauatcha|hakkasan|tresind|bombay canteen|o pedro|table|indigo|leopold|britannia|khyber|trishna|bastian)\b/i;

function getCache() {
  if (!globalThis.__vizitorzTravelCacheV3) {
    globalThis.__vizitorzTravelCacheV3 = new Map();
  }
  return globalThis.__vizitorzTravelCacheV3;
}

function getCached(key) {
  const entry = getCache().get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL_MS) {
    getCache().delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data) {
  const cache = getCache();
  if (cache.size > 200) {
    const firstKey = cache.keys().next().value;
    cache.delete(firstKey);
  }
  cache.set(key, { ts: Date.now(), data });
}

function calcHaversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return Number(
    (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2),
  );
}

function getAreaPricing(lat, lng) {
  // Mumbai / Navi Mumbai / Thane metro
  if (lat >= 18.88 && lat <= 19.32 && lng >= 72.75 && lng <= 73.12) {
    return { areaLabel: "Mumbai Metro", multiplier: 1.55 };
  }
  // Pune / PCMC metro
  if (lat >= 18.42 && lat <= 18.68 && lng >= 73.72 && lng <= 73.98) {
    return { areaLabel: "Pune Metro", multiplier: 1.25 };
  }
  // Lonavala / Mahabaleshwar / Panchgani / Matheran / Alibaug resort zones
  if (
    (lat >= 18.65 && lat <= 18.82 && lng >= 73.32 && lng <= 73.5) ||
    (lat >= 17.85 && lat <= 18.02 && lng >= 73.6 && lng <= 73.85) ||
    (lat >= 18.58 && lat <= 18.74 && lng >= 72.82 && lng <= 72.95)
  ) {
    return { areaLabel: "Resort & Hill Zone", multiplier: 1.35 };
  }
  return { areaLabel: "Maharashtra Regional", multiplier: 1.0 };
}

function classifyMeals(tags = {}) {
  const amenity = (tags.amenity || "").toLowerCase();
  const cuisine = (tags.cuisine || "").toLowerCase();
  const meals = [];

  if (
    amenity === "cafe" ||
    amenity === "bakery" ||
    cuisine.includes("breakfast") ||
    cuisine.includes("coffee") ||
    cuisine.includes("south_indian") ||
    cuisine.includes("tea")
  ) {
    meals.push("breakfast");
  }
  if (
    amenity === "restaurant" ||
    amenity === "fast_food" ||
    amenity === "food_court"
  ) {
    meals.push("lunch");
  }
  if (amenity === "restaurant" || amenity === "bar" || amenity === "pub") {
    meals.push("dinner");
  }
  return meals.length > 0 ? meals : ["breakfast", "lunch", "dinner"];
}

async function fetchOverpassFast(query) {
  const attempts = OVERPASS_MIRRORS.map(async (mirror) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    try {
      const res = await fetch(mirror, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "VizitorzMaharashtraTourism/2.0",
        },
        body: new URLSearchParams({ data: query }),
        signal: controller.signal,
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Mirror HTTP " + res.status);
      const text = await res.text();
      if (!text || text.trim().startsWith("<")) {
        throw new Error("Non-JSON response from mirror");
      }
      return JSON.parse(text);
    } finally {
      clearTimeout(timer);
    }
  });

  return Promise.any(attempts);
}

async function fetchNominatimFallback(keyword, lat, lon) {
  const delta = 0.09; // ~10 km
  const viewbox = [lon - delta, lat + delta, lon + delta, lat - delta].join(
    ",",
  );
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", keyword);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "40");
  url.searchParams.set("bounded", "1");
  url.searchParams.set("viewbox", viewbox);
  url.searchParams.set("addressdetails", "1");

  const res = await fetch(url, {
    headers: {
      "User-Agent": "VizitorzMaharashtraTourism/2.0",
      "Accept-Language": "en",
    },
    cache: "no-store",
  });
  if (!res.ok) return [];
  const rows = await res.json();
  return Array.isArray(rows) ? rows : [];
}

function normalizeNameKey(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/^the\s+/, "")
    .replace(/[^a-z0-9]/g, "");
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  try {
    // SEARCH DESTINATIONS / STARTING CITIES
    if (type === "search") {
      const query = searchParams.get("q");
      if (!query || query.trim().length < 2) {
        return NextResponse.json([]);
      }

      const url = new URL("https://nominatim.openstreetmap.org/search");
      url.searchParams.set("q", query);
      url.searchParams.set("format", "jsonv2");
      url.searchParams.set("limit", "8");
      url.searchParams.set("addressdetails", "1");
      url.searchParams.set("polygon_geojson", "0");

      const response = await fetch(url, {
        headers: {
          "User-Agent": "VizitorzMaharashtraTourism/2.0",
          "Accept-Language": "en",
        },
        next: { revalidate: 3600 },
      });

      if (!response.ok) throw new Error("Destination search failed.");
      const results = await response.json();

      return NextResponse.json(
        results.map((place) => ({
          id: place.place_id,
          name: place.name || place.display_name,
          address: place.display_name,
          latitude: Number(place.lat),
          longitude: Number(place.lon),
          type: place.type,
          category: place.category,
        })),
      );
    }

    // NEARBY ATTRACTIONS
    if (type === "nearby") {
      const latitude = Number(searchParams.get("lat"));
      const longitude = Number(searchParams.get("lon"));
      const radius = Math.min(
        Math.max(Number(searchParams.get("radius")) || 5000, 1000),
        10000,
      );

      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        return NextResponse.json(
          { error: "Valid coordinates are required." },
          { status: 400 },
        );
      }

      const query = `
        [out:json][timeout:15];
        (
          nwr(around:${radius},${latitude},${longitude})["tourism"]["name"];
          nwr(around:${radius},${latitude},${longitude})["historic"]["name"];
          nwr(around:${radius},${latitude},${longitude})["natural"]["name"];
        );
        out center tags 60;
      `;

      const result = await fetchOverpassFast(query);
      const places = (result.elements || [])
        .filter((item) => item.tags?.name)
        .map((item) => ({
          id: `${item.type}-${item.id}`,
          name: item.tags.name,
          category:
            item.tags.tourism ||
            item.tags.historic ||
            item.tags.natural ||
            "Attraction",
          latitude: item.lat ?? item.center?.lat,
          longitude: item.lon ?? item.center?.lon,
          address: item.tags["addr:full"] || item.tags["addr:street"] || "",
        }))
        .filter(
          (item) =>
            Number.isFinite(item.latitude) && Number.isFinite(item.longitude),
        );

      return NextResponse.json(places);
    }

    // LIVE WEATHER
    if (type === "weather") {
      const latitude = Number(searchParams.get("lat"));
      const longitude = Number(searchParams.get("lon"));

      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        return NextResponse.json(
          { error: "Valid coordinates are required." },
          { status: 400 },
        );
      }

      const url = new URL("https://api.open-meteo.com/v1/forecast");
      url.searchParams.set("latitude", latitude);
      url.searchParams.set("longitude", longitude);
      url.searchParams.set(
        "current",
        [
          "temperature_2m",
          "relative_humidity_2m",
          "apparent_temperature",
          "precipitation",
          "weather_code",
          "wind_speed_10m",
        ].join(","),
      );
      url.searchParams.set(
        "daily",
        [
          "temperature_2m_max",
          "temperature_2m_min",
          "precipitation_probability_max",
        ].join(","),
      );
      url.searchParams.set("timezone", "auto");
      url.searchParams.set("forecast_days", "3");

      const response = await fetch(url, { next: { revalidate: 1800 } });
      if (!response.ok) throw new Error("Weather information is unavailable.");
      return NextResponse.json(await response.json());
    }

    // LIVE DINING (<= 10 KM, WAYS/RELATIONS FIRST SO MAJOR RESTAURANTS ARE NEVER DROPPED)
    if (type === "dining") {
      const latitude = Number(searchParams.get("lat"));
      const longitude = Number(searchParams.get("lon"));
      const radius = Math.min(
        Math.max(Number(searchParams.get("radius")) || 10000, 1000),
        10000,
      );

      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        return NextResponse.json(
          { error: "Valid coordinates are required." },
          { status: 400 },
        );
      }

      const cacheKey = `dining:${latitude.toFixed(3)}:${longitude.toFixed(3)}:${radius}`;
      const cached = getCached(cacheKey);
      if (cached) return NextResponse.json(cached);

      const { areaLabel, multiplier } = getAreaPricing(latitude, longitude);

      const query = `
        [out:json][timeout:15];
        (
          way(around:${radius},${latitude},${longitude})["amenity"~"^(restaurant|cafe|fast_food|food_court|bakery)$"]["name"];
          relation(around:${radius},${latitude},${longitude})["amenity"~"^(restaurant|cafe|fast_food|food_court|bakery)$"]["name"];
        );
        out center tags 80;
        (
          node(around:${radius},${latitude},${longitude})["amenity"~"^(restaurant|cafe|fast_food|food_court|bakery)$"]["name"];
        );
        out body 180;
      `;

      let elements = [];
      try {
        const result = await fetchOverpassFast(query);
        elements = result.elements || [];
      } catch {
        const fallback = await fetchNominatimFallback(
          "restaurant",
          latitude,
          longitude,
        );
        elements = fallback.map((p) => ({
          type: "nom",
          id: p.place_id,
          lat: Number(p.lat),
          lon: Number(p.lon),
          tags: {
            name: p.name || (p.display_name || "").split(",")[0],
            amenity: "restaurant",
            "addr:street": p.display_name,
          },
        }));
      }

      const dedup = new Map();

      for (const item of elements) {
        const tags = item.tags || {};
        const lat = item.lat ?? item.center?.lat;
        const lon = item.lon ?? item.center?.lon;
        if (!tags.name || !Number.isFinite(lat) || !Number.isFinite(lon))
          continue;

        const distanceKm = calcHaversineKm(latitude, longitude, lat, lon);
        if (distanceKm > MAX_DISTANCE_KM) continue;

        const amenity = (tags.amenity || "restaurant").toLowerCase();
        const isFine =
          FINE_DINING_RE.test(tags.name) ||
          tags["diet:fine_dining"] === "yes" ||
          tags.stars >= 4 ||
          /fine|lounge|bistro|grill|kitchen|bar/i.test(tags.name);

        let baseTwo = 600;
        if (amenity === "fast_food" || amenity === "bakery") baseTwo = 320;
        else if (amenity === "cafe" || amenity === "food_court") baseTwo = 500;
        else if (isFine) baseTwo = 1600;

        const costForTwo = Math.round((baseTwo * multiplier) / 50) * 50;
        const priceTier =
          costForTwo <= Math.round(550 * multiplier)
            ? "budget"
            : costForTwo >= Math.round(1300 * multiplier)
              ? "luxury"
              : "mid";

        const record = {
          id: `${item.type}-${item.id}`,
          name: tags.name,
          amenity,
          cuisine: tags.cuisine
            ? tags.cuisine.replace(/;/g, ", ")
            : "Local & Multi-Cuisine",
          meals: classifyMeals(tags),
          costForTwo,
          estimatedCostForTwo: costForTwo,
          approxCostForTwo: costForTwo,
          avgCostForTwo: costForTwo,
          priceForTwo: costForTwo,
          price: costForTwo,
          priceTier,
          costTier: priceTier,
          areaLabel,
          areaTier: areaLabel,
          openingHours: tags.opening_hours || "Timings vary",
          vegetarian: tags["diet:vegetarian"] || "",
          phone: tags.phone || tags["contact:phone"] || "",
          website: tags.website || tags["contact:website"] || "",
          address:
            [tags["addr:housenumber"], tags["addr:street"], tags["addr:city"]]
              .filter(Boolean)
              .join(", ") || "Near main viewpoint",
          latitude: lat,
          longitude: lon,
          distanceKm,
        };

        const key = normalizeNameKey(record.name);
        const existing = dedup.get(key);
        if (!existing || record.distanceKm < existing.distanceKm) {
          dedup.set(key, record);
        }
      }

      const dining = Array.from(dedup.values()).sort(
        (a, b) => a.distanceKm - b.distanceKm,
      );
      setCached(cacheKey, dining);
      return NextResponse.json(dining);
    }

    // LIVE HOTELS (<= 10 KM, WAYS/RELATIONS FIRST SO TAJ, OBEROI, TRIDENT ALWAYS APPEAR)
    if (type === "hotels") {
      const latitude = Number(searchParams.get("lat"));
      const longitude = Number(searchParams.get("lon"));
      const radius = Math.min(
        Math.max(Number(searchParams.get("radius")) || 10000, 1000),
        10000,
      );

      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        return NextResponse.json(
          { error: "Valid coordinates are required." },
          { status: 400 },
        );
      }

      const cacheKey = `hotels:${latitude.toFixed(3)}:${longitude.toFixed(3)}:${radius}`;
      const cached = getCached(cacheKey);
      if (cached) return NextResponse.json(cached);

      const { areaLabel, multiplier } = getAreaPricing(latitude, longitude);

      const query = `
        [out:json][timeout:15];
        (
          way(around:${radius},${latitude},${longitude})["tourism"~"^(hotel|resort|guest_house|hostel|motel|apartment)$"]["name"];
          relation(around:${radius},${latitude},${longitude})["tourism"~"^(hotel|resort|guest_house|hostel|motel|apartment)$"]["name"];
          way(around:${radius},${latitude},${longitude})["building"="hotel"]["name"];
          relation(around:${radius},${latitude},${longitude})["building"="hotel"]["name"];
        );
        out center tags 120;
        (
          node(around:${radius},${latitude},${longitude})["tourism"~"^(hotel|resort|guest_house|hostel|motel|apartment)$"]["name"];
        );
        out body 160;
      `;

      let elements = [];
      try {
        const result = await fetchOverpassFast(query);
        elements = result.elements || [];
      } catch {
        const fallback = await fetchNominatimFallback(
          "hotel",
          latitude,
          longitude,
        );
        elements = fallback.map((p) => ({
          type: "nom",
          id: p.place_id,
          lat: Number(p.lat),
          lon: Number(p.lon),
          tags: {
            name: p.name || (p.display_name || "").split(",")[0],
            tourism: "hotel",
            "addr:street": p.display_name,
          },
        }));
      }

      const dedup = new Map();

      for (const item of elements) {
        const tags = item.tags || {};
        const lat = item.lat ?? item.center?.lat;
        const lon = item.lon ?? item.center?.lon;
        if (!tags.name || !Number.isFinite(lat) || !Number.isFinite(lon))
          continue;

        const distanceKm = calcHaversineKm(latitude, longitude, lat, lon);
        if (distanceKm > MAX_DISTANCE_KM) continue;

        const propType = (
          tags.tourism || (tags.building === "hotel" ? "hotel" : "hotel")
        ).toLowerCase();
        const isLuxuryBrand = LUXURY_HOTEL_RE.test(tags.name);
        const parsedStars = Number(tags.stars);
        const stars =
          Number.isFinite(parsedStars) && parsedStars > 0
            ? Math.min(5, Math.round(parsedStars))
            : isLuxuryBrand
              ? 5
              : propType === "resort"
                ? 4
                : propType === "hostel" || propType === "guest_house"
                  ? 2
                  : 3;

        let baseNight = 2200;
        if (stars >= 5 || isLuxuryBrand) baseNight = 11500;
        else if (stars === 4 || propType === "resort") baseNight = 5200;
        else if (propType === "hostel") baseNight = 900;
        else if (propType === "guest_house" || stars <= 2) baseNight = 1500;

        const pricePerNight = Math.round((baseNight * multiplier) / 100) * 100;
        const priceTier =
          pricePerNight <= Math.round(2200 * multiplier)
            ? "budget"
            : pricePerNight >= Math.round(6500 * multiplier)
              ? "luxury"
              : "mid";

        const amenities = [];
        if (tags.internet_access === "wlan" || tags.internet_access === "yes")
          amenities.push("Free Wi-Fi");
        if (tags.air_conditioning === "yes") amenities.push("AC Rooms");
        if (tags.swimming_pool === "yes" || stars >= 5) amenities.push("Pool");
        if (tags.parking === "yes" || tags["parking:fee"] === "no")
          amenities.push("Parking");
        if (tags.restaurant === "yes" || stars >= 4)
          amenities.push("In-house Dining");
        if (amenities.length === 0)
          amenities.push("24x7 Front Desk", "Room Service");

        const record = {
          id: `${item.type}-${item.id}`,
          name: tags.name,
          propertyType: propType.replace("_", " "),
          stars,
          pricePerNight,
          priceTier,
          costTier: priceTier,
          areaLabel,
          areaTier: areaLabel,
          isLandmark: isLuxuryBrand || stars >= 5,
          amenities,
          checkInTime: tags["check_in"] || "12:00 PM",
          checkOutTime: tags["check_out"] || "11:00 AM",
          phone: tags.phone || tags["contact:phone"] || "",
          website: tags.website || tags["contact:website"] || "",
          email: tags.email || tags["contact:email"] || "",
          address:
            [tags["addr:housenumber"], tags["addr:street"], tags["addr:city"]]
              .filter(Boolean)
              .join(", ") || "Near main viewpoint",
          latitude: lat,
          longitude: lon,
          distanceKm,
        };

        const key = normalizeNameKey(record.name);
        const existing = dedup.get(key);
        if (
          !existing ||
          record.stars > existing.stars ||
          (record.stars === existing.stars &&
            record.distanceKm < existing.distanceKm)
        ) {
          dedup.set(key, record);
        }
      }

      const hotels = Array.from(dedup.values()).sort(
        (a, b) => a.distanceKm - b.distanceKm,
      );
      setCached(cacheKey, hotels);
      return NextResponse.json(hotels);
    }

    // LIVE MULTI-STOP ROAD ROUTE (OSRM)
    if (type === "route") {
      const coords = searchParams.get("coords");
      if (!coords) {
        return NextResponse.json(
          { error: "coords parameter is required." },
          { status: 400 },
        );
      }

      const osrmRes = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${coords}?overview=false`,
        { cache: "no-store" },
      );
      if (!osrmRes.ok) throw new Error("Routing service unavailable.");

      const osrmData = await osrmRes.json();
      const route = osrmData.routes?.[0];
      if (!route) throw new Error("No driving route found.");

      return NextResponse.json({
        totalDistanceKm: Math.round(route.distance / 1000),
        totalDurationHours: Number((route.duration / 3600).toFixed(2)),
        legs: (route.legs || []).map((leg) => ({
          distanceKm: Math.max(1, Math.round(leg.distance / 1000)),
          durationHours: Number((leg.duration / 3600).toFixed(2)),
        })),
      });
    }

    return NextResponse.json(
      { error: "Invalid request type." },
      { status: 400 },
    );
  } catch (error) {
    console.error("Travel API error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong." },
      { status: 500 },
    );
  }
}
