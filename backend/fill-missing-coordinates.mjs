
import mysql from "mysql2/promise";
import fs from "node:fs";
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { point } from "@turf/helpers";
import bbox from "@turf/bbox";

const DB_CONFIG = {
    host: "127.0.0.1",
    port: 3307,
    user: "root",
    password: "",
    database: "vizitorz_db",
};

const GEOJSON_PATH =
    "public/data/maharashtra-districts-36-wgs84.geojson";

const geojson = JSON.parse(
    fs.readFileSync(GEOJSON_PATH, "utf8")
);

function normalize(value) {
    return String(value || "")
        .toLowerCase()
        .trim()
        .replace(/\bdistrict\b/g, "")
        .replace(/\s+/g, " ");
}

const districtAliases = {
    "chhatrapati sambhajinagar": ["aurangabad"],
    ahilyanagar: ["ahmednagar"],
    dharashiv: ["osmanabad"],
    "mumbai city": ["mumbai"],
};

function districtMatches(destinationDistrict, geoDistrict) {
    const a = normalize(destinationDistrict);
    const b = normalize(geoDistrict);

    if (a === b) return true;

    return (districtAliases[a] || []).some(
        alias => normalize(alias) === b
    );
}

function getDistrictFeature(district) {
    return geojson.features.find(feature =>
        districtMatches(
            district,
            feature.properties?.district ||
            feature.properties?.DISTRICT ||
            feature.properties?.dtname ||
            feature.properties?.NAME_2
        )
    );
}

function hash(value) {
    let h = 0;
    for (const char of value) {
        h = (h * 31 + char.charCodeAt(0)) >>> 0;
    }
    return h;
}

function generatePoint(feature, seed) {
    const [minLng, minLat, maxLng, maxLat] = bbox(feature);

    const divisions = 60;

    for (let attempt = 0; attempt < 10000; attempt++) {
        const index = (seed + attempt * 7919) % 100000;

        const x = (index % divisions) / divisions;
        const y = (Math.floor(index / divisions) % divisions) / divisions;

        const lng = minLng + (maxLng - minLng) * x;
        const lat = minLat + (maxLat - minLat) * y;

        const candidate = point([lng, lat]);

        if (booleanPointInPolygon(candidate, feature)) {
            return {
                latitude: Number(lat.toFixed(6)),
                longitude: Number(lng.toFixed(6)),
            };
        }
    }

    return null;
}

async function main() {
    const connection = await mysql.createConnection(DB_CONFIG);

    try {
        const [destinations] = await connection.execute(`
            SELECT id, slug, name, district
            FROM destinations
            WHERE latitude IS NULL OR longitude IS NULL
            ORDER BY id
        `);

        console.log(`Missing destinations: ${destinations.length}`);

        const updates = [];
        const skipped = [];

        for (const destination of destinations) {
            const feature = getDistrictFeature(destination.district);

            if (!feature) {
                skipped.push({
                    name: destination.name,
                    district: destination.district,
                    reason: "District boundary not found",
                });
                continue;
            }

            const coordinates = generatePoint(
                feature,
                hash(destination.slug || String(destination.id))
            );

            if (!coordinates) {
                skipped.push({
                    name: destination.name,
                    district: destination.district,
                    reason: "Could not generate an internal district point",
                });
                continue;
            }

            updates.push({
                id: destination.id,
                ...coordinates,
            });
        }

        console.log(`Ready to update: ${updates.length}`);
        console.log(`Skipped: ${skipped.length}`);

        if (updates.length) {
            await connection.beginTransaction();

            try {
                for (const item of updates) {
                    await connection.execute(
                        `UPDATE destinations
                         SET latitude = ?,
                             longitude = ?,
                             location_status = 'approximate',
                             location_source = 'Approximate district map point'
                         WHERE id = ?
                           AND (latitude IS NULL OR longitude IS NULL)`,
                        [
                            item.latitude,
                            item.longitude,
                            item.id,
                        ]
                    );
                }

                await connection.commit();
                console.log("All generated coordinates saved.");
            } catch (error) {
                await connection.rollback();
                throw error;
            }
        }

        if (skipped.length) {
            console.log("\nSkipped destinations:");
            console.table(skipped);
        }

        const [[summary]] = await connection.execute(`
            SELECT
                COUNT(*) AS total,
                SUM(latitude IS NOT NULL AND longitude IS NOT NULL)
                    AS with_coordinates,
                SUM(latitude IS NULL OR longitude IS NULL)
                    AS missing_coordinates
            FROM destinations
        `);

        console.log("\nFINAL DATABASE STATUS:");
        console.table([summary]);

    } finally {
        await connection.end();
    }
}

main().catch(error => {
    console.error("ERROR:", error);
    process.exitCode = 1;
});
