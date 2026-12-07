import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query || query.trim().length < 2) {
      return NextResponse.json(
        { error: "Please enter a valid place name." },
        { status: 400 }
      );
    }

    const params = new URLSearchParams({
      q: `${query.trim()}, Maharashtra, India`,
      format: "jsonv2",
      limit: "8",
      countrycodes: "in",
      addressdetails: "1",
      polygon_geojson: "1",
      viewbox: "72.5,22.1,80.9,15.5",
      bounded: "1",
    });

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?${params}`,
      {
        headers: {
          "User-Agent": "MaharashtraTourismMap/1.0",
          "Accept-Language": "en",
        },
        next: {
          revalidate: 86400,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Location search service unavailable.");
    }

    const results = await response.json();

    return NextResponse.json(results);

  } catch (error) {
    console.error("Search API error:", error);

    return NextResponse.json(
      { error: "Unable to search location right now." },
      { status: 500 }
    );
  }
}