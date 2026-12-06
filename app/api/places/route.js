const OVERPASS_URL = "https://overpass-api.de/api/interpreter";

export const revalidate = 86400;

const query = `
[out:json][timeout:90];

area["name"="Maharashtra"]["boundary"="administrative"]["admin_level"="4"]->.maharashtra;

(
  nwr["tourism"~"attraction|museum|viewpoint|zoo|theme_park|artwork"]["name"](area.maharashtra);

  nwr["historic"~"castle|fort|monument|memorial|archaeological_site|ruins"]["name"](area.maharashtra);

  nwr["natural"~"cave|beach"]["name"](area.maharashtra);

  nwr["leisure"="nature_reserve"]["name"](area.maharashtra);

  nwr["amenity"="place_of_worship"]["name"](area.maharashtra);
);

out center tags;
`;

function getCategory(tags) {
    if (tags.historic === "castle" || tags.historic === "fort") {
        return "Forts";
    }

    if (tags.natural === "cave") {
        return "Caves";
    }

    if (tags.natural === "beach") {
        return "Beaches";
    }

    if (tags.leisure === "nature_reserve" || tags.tourism === "zoo") {
        return "Wildlife";
    }

    if (tags.amenity === "place_of_worship") {
        return "Temples";
    }

    if (tags.historic || tags.tourism === "museum") {
        return "Heritage";
    }

    if (tags.tourism === "viewpoint") {
        return "Hill Stations";
    }

    return "Heritage";
}

export async function GET() {
    try {
        const response = await fetch(OVERPASS_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "Accept": "application/json",
                "User-Agent": "MaharashtraTourismMap/1.0 (local development project)",
            },

            body: new URLSearchParams({
                data: query,
            }).toString(),

            next: {
                revalidate: 86400,
            },
        });

        if (!response.ok) {
            throw new Error(`Overpass API error: ${response.status}`);
        }

        const result = await response.json();

        if (!Array.isArray(result.elements)) {
            throw new Error("Invalid data received from Overpass API");
        }

        const places = result.elements
            .map((element) => {
                const tags = element.tags || {};

                const latitude = element.lat ?? element.center?.lat;
                const longitude = element.lon ?? element.center?.lon;

                if (
                    !tags.name ||
                    latitude === undefined ||
                    longitude === undefined
                ) {
                    return null;
                }

                return {
                    id: `${element.type}-${element.id}`,
                    name: tags.name,
                    category: getCategory(tags),
                    latitude,
                    longitude,
                    description:
                        tags.description ||
                        tags.tourism ||
                        tags.historic ||
                        "Tourist destination in Maharashtra.",
                    osmId: element.id,
                    osmType: element.type,
                };
            })
            .filter(Boolean);

        return Response.json({
            success: true,
            total: places.length,
            source: "OpenStreetMap",
            places,
        });
    } catch (error) {
        console.error("Tourism API error:", error);

        return Response.json(
            {
                success: false,
                message: "Tourism places load nahi ho paye.",
                error: error.message,
            },
            { status: 500 }
        );
    }
}