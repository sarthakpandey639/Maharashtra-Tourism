import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  const type = searchParams.get("type");

  try {
    // SEARCH DESTINATIONS
    if (type === "search") {
      const query = searchParams.get("q");

      if (!query || query.trim().length < 2) {
        return NextResponse.json([]);
      }

      const url = new URL(
        "https://nominatim.openstreetmap.org/search"
      );

      url.searchParams.set("q", query);
      url.searchParams.set("format", "jsonv2");
      url.searchParams.set("limit", "8");
      url.searchParams.set("addressdetails", "1");
      url.searchParams.set("polygon_geojson", "0");

      const response = await fetch(url, {
        headers: {
          "User-Agent": "VizitorzMaharashtraTourism/1.0",
          "Accept-Language": "en",
        },
        next: { revalidate: 3600 },
      });

      if (!response.ok) {
        throw new Error("Destination search failed.");
      }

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
        }))
      );
    }

    // NEARBY ATTRACTIONS
    if (type === "nearby") {
      const latitude = Number(searchParams.get("lat"));
      const longitude = Number(searchParams.get("lon"));
      const radius = Math.min(
        Math.max(Number(searchParams.get("radius")) || 5000, 1000),
        20000
      );

      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        return NextResponse.json(
          { error: "Valid coordinates are required." },
          { status: 400 }
        );
      }

      const query = `
        [out:json][timeout:25];
        (
          nwr(around:${radius},${latitude},${longitude})["tourism"];
          nwr(around:${radius},${latitude},${longitude})["historic"];
          nwr(around:${radius},${latitude},${longitude})["natural"];
          nwr(around:${radius},${latitude},${longitude})["amenity"="place_of_worship"];
          nwr(around:${radius},${latitude},${longitude})["leisure"="park"];
        );
        out center tags;
      `;

      const response = await fetch(
        "https://overpass-api.de/api/interpreter",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({ data: query }),
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error("Nearby attractions are temporarily unavailable.");
      }

      const result = await response.json();

      const places = result.elements
        .filter((item) => item.tags?.name)
        .map((item) => ({
          id: `${item.type}-${item.id}`,
          name: item.tags.name,
          category:
            item.tags.tourism ||
            item.tags.historic ||
            item.tags.natural ||
            item.tags.amenity ||
            item.tags.leisure ||
            "Attraction",
          latitude: item.lat ?? item.center?.lat,
          longitude: item.lon ?? item.center?.lon,
          address:
            item.tags["addr:full"] ||
            item.tags["addr:street"] ||
            "",
        }))
        .filter(
          (item) =>
            Number.isFinite(item.latitude) &&
            Number.isFinite(item.longitude)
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
          { status: 400 }
        );
      }

      const url = new URL(
        "https://api.open-meteo.com/v1/forecast"
      );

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
        ].join(",")
      );

      url.searchParams.set(
        "daily",
        [
          "temperature_2m_max",
          "temperature_2m_min",
          "precipitation_probability_max",
        ].join(",")
      );

      url.searchParams.set("timezone", "auto");
      url.searchParams.set("forecast_days", "3");

      const response = await fetch(url, {
        next: { revalidate: 1800 },
      });

      if (!response.ok) {
        throw new Error("Weather information is unavailable.");
      }

      const weather = await response.json();

      return NextResponse.json(weather);
    }

    return NextResponse.json(
      { error: "Invalid request type." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Travel API error:", error);

    return NextResponse.json(
      { error: error.message || "Something went wrong." },
      { status: 500 }
    );
  }
}