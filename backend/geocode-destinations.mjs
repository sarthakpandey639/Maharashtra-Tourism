import mysql from "mysql2/promise";
import fs from "node:fs";
import stringSimilarity from "string-similarity";

import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { point } from "@turf/helpers";

// =============================================
// CONFIGURATION
// =============================================

const DB_CONFIG = {
    host: "127.0.0.1",
    port: 3307,
    user: "root",
    password: "",
    database: "vizitorz_db",
};

const PHOTON_URL = "https://photon.komoot.io/api/";
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

const USER_AGENT =
    "VizitorzMaharashtraTourism/1.0 (https://github.com/sarthakpandey639/Maharashtra-Tourism)";

const DELAY_MS = 1200;
const TIMEOUT_MS = 20000;

// Strict automatic acceptance threshold.
const AUTO_ACCEPT_SCORE = 0.86;

// Cache
const CACHE_PATH = new URL("./geocode-cache.json", import.meta.url);

let cache = {};

if (fs.existsSync(CACHE_PATH)) {
    try {
        cache = JSON.parse(fs.readFileSync(CACHE_PATH, "utf8"));
    } catch {
        console.log("Cache file invalid. Starting with an empty cache.");
        cache = {};
    }
}

// Command-line arguments
const args = process.argv.slice(2);

const LIMIT = Number(
    args.find(arg => arg.startsWith("--limit="))?.split("=")[1] || 254
);

const TARGET_SLUG =
    args.find(arg => arg.startsWith("--slug="))?.split("=")[1] || null;

const WRITE_MODE = args.includes("--write");
const RETRY_REVIEW = args.includes("--retry-review");

// =============================================
// DATA
// =============================================

const GEOJSON_PATH =
    "public/data/maharashtra-districts-36-wgs84.geojson";

const districtGeoJSON = JSON.parse(
    fs.readFileSync(GEOJSON_PATH, "utf8")
);

console.log(
    `Loaded ${districtGeoJSON.features.length} district boundaries.`
);

// Only district-name compatibility aliases.
// No destination-specific aliases.
const districtAliases = {
    "chhatrapati sambhajinagar": ["aurangabad"],
    ahilyanagar: ["ahmednagar"],
    dharashiv: ["osmanabad"],
    "mumbai city": ["mumbai"],
};

// Generic words that should not decide place-name similarity.
const GENERIC_WORDS = new Set([
    "fort",
    "temple",
    "beach",
    "waterfall",
    "garden",
    "sanctuary",
    "wildlife",
    "forest",
    "lake",
    "dam",
    "hill",
    "hills",
    "mountain",
    "mountains",
    "caves",
    "cave",
    "park",
    "national",
    "reserve",
    "reservoir",
    "river",
    "point",
    "view",
    "viewpoint",
    "tourism",
    "place",
    "near",
    "village",
    "town",
    "maharashtra",
    "india",
]);

// Category words used for separate category validation.
const CATEGORY_GROUPS = {
    waterfall: ["waterfall", "falls"],
    beach: ["beach", "coast"],
    fort: ["fort", "fortress"],
    temple: ["temple", "mandir"],
    garden: ["garden", "gardens"],
    sanctuary: ["sanctuary", "wildlife", "wls"],
    forest: ["forest"],
    cave: ["cave", "caves"],
    lighthouse: ["lighthouse"],
    lake: ["lake"],
    dam: ["dam"],
    ashram: ["ashram"],
};

// =============================================
// GENERAL HELPERS
// =============================================

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function normalize(value = "") {
    return String(value)
        .normalize("NFC")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim();
}

function normalizeForSimilarity(value = "") {
    return normalize(value).replace(/\s+/g, "");
}

function getTokens(value = "") {
    return normalize(value)
        .split(/\s+/)
        .filter(Boolean);
}

function getImportantTokens(value = "") {
    return getTokens(value).filter(
        token => !GENERIC_WORDS.has(token) && token.length > 2
    );
}

function getCategory(value = "") {
    const tokens = new Set(getTokens(value));

    for (const [category, words] of Object.entries(CATEGORY_GROUPS)) {
        if (words.some(word => tokens.has(word))) {
            return category;
        }
    }

    return null;
}

function getNameSimilarity(destinationName, candidateNames) {
    const destination = normalizeForSimilarity(destinationName);

    if (!destination) return 0;

    const names = Array.isArray(candidateNames)
        ? candidateNames
        : [candidateNames];

    const scores = names.filter(Boolean).map(name => {
        const candidate = normalizeForSimilarity(name);

        if (!candidate) return 0;

        if (destination === candidate) return 1;

        return stringSimilarity.compareTwoStrings(
            destination,
            candidate
        );
    });

    return scores.length ? Math.max(...scores) : 0;
}

// =============================================
// SMART NAME MATCHING
// =============================================

function getTokenMatch(destinationName, candidateNames) {
    const destinationTokens = getImportantTokens(destinationName);

    if (!destinationTokens.length) {
        return 0;
    }

    const names = Array.isArray(candidateNames)
        ? candidateNames
        : [candidateNames];

    let bestScore = 0;

    for (const name of names) {
        const candidateTokens = getImportantTokens(name);

        if (!candidateTokens.length) continue;

        let matched = 0;

        for (const destinationToken of destinationTokens) {
            const found = candidateTokens.some(candidateToken => {
                if (destinationToken === candidateToken) {
                    return true;
                }

                // Small spelling differences are allowed.
                if (
                    destinationToken.length >= 5 &&
                    candidateToken.length >= 5
                ) {
                    return (
                        stringSimilarity.compareTwoStrings(
                            destinationToken,
                            candidateToken
                        ) >= 0.82
                    );
                }

                return false;
            });

            if (found) matched++;
        }

        const score = matched / destinationTokens.length;

        bestScore = Math.max(bestScore, score);
    }

    return bestScore;
}

function getCategoryMatch(destinationName, candidate) {
    const destinationCategory = getCategory(destinationName);

    if (!destinationCategory) {
        return {
            destinationCategory: null,
            candidateCategory: null,
            match: null,
            conflict: false,
        };
    }

    const candidateText = [
        ...(candidate.names || []),
        candidate.displayName || "",
        candidate.osmKey || "",
        candidate.osmValue || "",
        candidate.type || "",
        candidate.category || "",
    ].join(" ");

    const candidateCategory = getCategory(candidateText);

    // Provider did not supply enough category information.
    if (!candidateCategory) {
        return {
            destinationCategory,
            candidateCategory: null,
            match: null,
            conflict: false,
        };
    }

    return {
        destinationCategory,
        candidateCategory,
        match: destinationCategory === candidateCategory,
        conflict: destinationCategory !== candidateCategory,
    };
}

function calculateCandidateScore(destination, candidate) {
    const similarity = getNameSimilarity(
        destination.name,
        candidate.names
    );

    const tokenMatch = getTokenMatch(
        destination.name,
        candidate.names
    );

    const category = getCategoryMatch(
        destination.name,
        candidate
    );

    // Full-name similarity and important-token overlap.
    let score = similarity * 0.45 + tokenMatch * 0.55;

    // Category is supporting evidence, not a replacement for name matching.
    if (category.match === true) {
        score += 0.05;
    }

    if (category.conflict) {
        score -= 0.20;
    }

    score = Math.max(0, Math.min(1, score));

    return {
        nameSimilarity: similarity,
        tokenMatch,
        category,
        score,
    };
}

// =============================================
// DISTRICT VALIDATION
// =============================================

function getDistrictNames(properties = {}) {
    return [
        properties.district,
        properties.DISTRICT,
        properties.District,
        properties.dtname,
        properties.DTNAME,
        properties.name,
        properties.NAME_2,
        properties.DISTRICT_N,
    ]
        .filter(Boolean)
        .map(normalize);
}

function isDistrictMatch(destinationDistrict, properties) {
    const destination = normalize(destinationDistrict);

    const aliases = districtAliases[destination] || [];

    const acceptedNames = [
        destination,
        ...aliases.map(normalize),
    ];

    const featureNames = getDistrictNames(properties);

    return featureNames.some(featureName =>
        acceptedNames.some(acceptedName =>
            featureName === acceptedName ||
            featureName.includes(acceptedName) ||
            acceptedName.includes(featureName)
        )
    );
}

function isInsideDistrict(latitude, longitude, district) {
    const destinationPoint = point([longitude, latitude]);

    return districtGeoJSON.features.some(feature => {
        if (!isDistrictMatch(district, feature.properties || {})) {
            return false;
        }

        try {
            return booleanPointInPolygon(
                destinationPoint,
                feature
            );
        } catch {
            return false;
        }
    });
}

// =============================================
// COORDINATE / LOCATION VALIDATION
// =============================================

function validateLocation(candidate, destination) {
    const latitude = Number(candidate.latitude);
    const longitude = Number(candidate.longitude);

    const validCoordinates =
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= 15 &&
        latitude <= 23 &&
        longitude >= 72 &&
        longitude <= 81;

    const country = normalize(candidate.country || "");
    const state = normalize(candidate.state || "");

    const isIndia =
        country === "india" ||
        country === "in";

    const isMaharashtra =
        state === "maharashtra";

    const districtMatch =
        validCoordinates &&
        isInsideDistrict(
            latitude,
            longitude,
            destination.district
        );

    return {
        validCoordinates,
        isIndia,
        isMaharashtra,
        districtMatch,
    };
}

// =============================================
// HTTP REQUEST
// =============================================

async function fetchJSON(url) {
    const controller = new AbortController();

    const timeout = setTimeout(
        () => controller.abort(),
        TIMEOUT_MS
    );

    try {
        const response = await fetch(url, {
            signal: controller.signal,
            headers: {
                "User-Agent": USER_AGENT,
                Accept: "application/json",
            },
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        return await response.json();
    } finally {
        clearTimeout(timeout);
    }
}

// =============================================
// CACHE
// =============================================

function getCacheKey(provider, query) {
    return `${provider}:${query.toLowerCase().trim()}`;
}

function saveCache() {
    fs.writeFileSync(
        CACHE_PATH,
        JSON.stringify(cache, null, 2)
    );
}

async function cachedRequest(provider, query, requestFunction) {
    const key = getCacheKey(provider, query);

    if (cache[key]) {
        return cache[key];
    }

    const result = await requestFunction();

    cache[key] = result;
    saveCache();

    await sleep(DELAY_MS);

    return result;
}

// =============================================
// PHOTON SEARCH
// =============================================

async function searchPhoton(query) {
    const results = await cachedRequest("photon", query, async () => {
        const url = new URL(PHOTON_URL);

        url.searchParams.set("q", query);
        url.searchParams.set("limit", "10");
        url.searchParams.set("lang", "en");

        const data = await fetchJSON(url);

        return data.features || [];
    });

    // Support both old and new cache formats.
    if (Array.isArray(results)) {
        return results;
    }

    if (Array.isArray(results?.features)) {
        return results.features;
    }

    return [];
}

function convertPhotonResult(feature) {
    const properties = feature.properties || {};
    const coordinates = feature.geometry?.coordinates || [];

    return {
        provider: "Photon",

        latitude: Number(coordinates[1]),
        longitude: Number(coordinates[0]),

        country: properties.country || "",
        state: properties.state || "",

        names: [
            properties.name,
            properties.local_name,
        ].filter(Boolean),

        displayName:
            properties.name ||
            properties.city ||
            "Unnamed place",

        osmKey: properties.osm_key || "",
        osmValue: properties.osm_value || "",
        type: properties.type || "",
        category: properties.category || "",
    };
}

// =============================================
// NOMINATIM SEARCH
// =============================================

async function searchNominatim(query) {
    return cachedRequest("nominatim", query, async () => {
        const url = new URL(NOMINATIM_URL);

        url.searchParams.set("q", query);
        url.searchParams.set("format", "jsonv2");
        url.searchParams.set("limit", "10");
        url.searchParams.set("addressdetails", "1");
        url.searchParams.set("namedetails", "1");
        url.searchParams.set("extratags", "1");

        return await fetchJSON(url);
    });
}

function convertNominatimResult(result) {
    const address = result.address || {};
    const namedetails = result.namedetails || {};
    const extratags = result.extratags || {};

    const names = [
        result.name,
        namedetails.name,
        namedetails["name:en"],
        namedetails["name:mr"],
        namedetails.official_name,
        namedetails["official_name:en"],
    ].filter(Boolean);

    return {
        provider: "Nominatim",

        latitude: Number(result.lat),
        longitude: Number(result.lon),

        country: address.country || "",
        state: address.state || "",

        names: [...new Set(names)],

        displayName: result.display_name || result.name || "",

        osmKey: result.category || "",
        osmValue: result.type || "",
        type: result.type || "",
        category: result.category || "",

        extratags,
    };
}

// =============================================
// CANDIDATE VERIFICATION
// =============================================

function evaluateCandidate(destination, candidate) {
    const scoreData = calculateCandidateScore(
        destination,
        candidate
    );

    const location = validateLocation(
        candidate,
        destination
    );

    const hasDistinctiveNameMatch =
        scoreData.tokenMatch >= 0.67;

    const verified =
        location.validCoordinates &&
        location.isIndia &&
        location.isMaharashtra &&
        location.districtMatch &&
        hasDistinctiveNameMatch &&
        !scoreData.category.conflict &&
        scoreData.score >= AUTO_ACCEPT_SCORE;

    return {
        ...candidate,
        ...scoreData,
        ...location,
        hasDistinctiveNameMatch,
        verified,
    };
}

// =============================================
// REMOVE DUPLICATE CANDIDATES
// =============================================

function removeDuplicateCandidates(candidates) {
    const unique = new Map();

    for (const candidate of candidates) {
        if (
            !Number.isFinite(candidate.latitude) ||
            !Number.isFinite(candidate.longitude)
        ) {
            continue;
        }

        const key =
            `${candidate.latitude.toFixed(5)},` +
            `${candidate.longitude.toFixed(5)}`;

        const existing = unique.get(key);

        if (!existing || candidate.score > existing.score) {
            unique.set(key, candidate);
        }
    }

    return [...unique.values()];
}

// =============================================
// DISPLAY CANDIDATES
// =============================================

function displayCandidates(candidates, destination) {
    console.log("\nCandidate results:");

    if (!candidates.length) {
        console.log("No candidates found.");
        return;
    }

    const rows = candidates.map(candidate => ({
        Provider: candidate.provider,

        Name:
            candidate.names.join(" / ") ||
            candidate.displayName,

        Score: `${(candidate.score * 100).toFixed(1)}%`,

        TokenMatch:
            `${(candidate.tokenMatch * 100).toFixed(1)}%`,

        Category:
            candidate.category.conflict
                ? "CONFLICT"
                : candidate.category.match
                    ? "MATCH"
                    : "UNKNOWN",

        District: candidate.districtMatch ? "YES" : "NO",

        India: candidate.isIndia ? "YES" : "NO",

        Maharashtra: candidate.isMaharashtra ? "YES" : "NO",

        Verified: candidate.verified ? "YES" : "NO",

        Latitude: candidate.latitude,

        Longitude: candidate.longitude,
    }));

    console.table(rows);

    console.log(
        `Destination: ${destination.name} (${destination.district})`
    );
}

// =============================================
// GEOCODING
// =============================================

async function geocodeDestination(destination) {
    console.log(`\nSearching: ${destination.name}`);

    const queries = [
        `${destination.name}, ${destination.district}, Maharashtra, India`,
        `${destination.name}, Maharashtra, India`,
    ];

    const allCandidates = [];

    // Search Photon for both queries.
    for (const query of queries) {
        try {
            console.log(`Photon: ${query}`);

            const results = await searchPhoton(query);

            for (const feature of results) {
                allCandidates.push(
                    convertPhotonResult(feature)
                );
            }
        } catch (error) {
            console.log(`Photon error: ${error.message}`);
        }
    }

    // Search Nominatim for both queries.
    for (const query of queries) {
        try {
            console.log(`Nominatim: ${query}`);

            const results = await searchNominatim(query);

            for (const result of results) {
                allCandidates.push(
                    convertNominatimResult(result)
                );
            }
        } catch (error) {
            console.log(`Nominatim error: ${error.message}`);
        }
    }

    const uniqueCandidates =
        removeDuplicateCandidates(allCandidates);

    const evaluatedCandidates = uniqueCandidates
        .map(candidate =>
            evaluateCandidate(destination, candidate)
        )
        .sort((a, b) => b.score - a.score);

    displayCandidates(
        evaluatedCandidates,
        destination
    );

    const verifiedCandidates =
        evaluatedCandidates.filter(candidate => candidate.verified);

    // Do not automatically choose between multiple different verified places.
    if (verifiedCandidates.length > 1) {
        const first = verifiedCandidates[0];
        const second = verifiedCandidates[1];

        const sameLocation =
            Math.abs(first.latitude - second.latitude) < 0.0005 &&
            Math.abs(first.longitude - second.longitude) < 0.0005;

        if (!sameLocation) {
            console.log(
                "Multiple different high-confidence candidates. Manual review required."
            );

            return {
                verified: false,
                candidates: evaluatedCandidates,
            };
        }
    }

    if (verifiedCandidates.length === 1) {
        return {
            verified: true,
            candidate: verifiedCandidates[0],
            candidates: evaluatedCandidates,
        };
    }

    if (verifiedCandidates.length > 1) {
        return {
            verified: true,
            candidate: verifiedCandidates[0],
            candidates: evaluatedCandidates,
        };
    }

    return {
        verified: false,
        candidates: evaluatedCandidates,
    };
}

// =============================================
// MAIN
// =============================================

async function main() {
    console.log("\n=================================");
    console.log("VIZITORZ DESTINATION GEOCODING");
    console.log("=================================");

    console.log(
        WRITE_MODE
            ? "WRITE MODE: Database updates enabled."
            : "DRY RUN MODE: Database updates disabled."
    );

    const connection = await mysql.createConnection(DB_CONFIG);

    console.log("Connected to MySQL.");

    try {
        let sql = `
            SELECT id, slug, name, district,
                   latitude, longitude, location_status
            FROM destinations
            WHERE 1 = 1
        `;

        const params = [];

        if (TARGET_SLUG) {
            sql += " AND slug = ?";
            params.push(TARGET_SLUG);
        }

        if (RETRY_REVIEW) {
            sql += `
                AND (
                    location_status = 'needs_review'
                    OR latitude IS NULL
                    OR longitude IS NULL
                )
            `;
        }

        sql += " ORDER BY id ASC LIMIT ?";
        params.push(LIMIT);

        const [destinations] = await connection.execute(
            sql,
            params
        );

        console.log(
            `Found ${destinations.length} destinations.`
        );

        let total = 0;
        let alreadyGeocoded = 0;
        let newlyVerified = 0;
        let unverified = 0;
        let failed = 0;

        for (const destination of destinations) {
            total++;

            console.log("\n---------------------------------");
            console.log(
                `[${total}/${destinations.length}] ${destination.name}`
            );
            console.log("---------------------------------");

            // Never overwrite existing coordinates.
            if (
                destination.latitude !== null &&
                destination.longitude !== null
            ) {
                console.log(
                    `ALREADY HAS COORDINATES: ${destination.latitude}, ${destination.longitude}`
                );

                alreadyGeocoded++;
                continue;
            }

            try {
                const result = await geocodeDestination(
                    destination
                );

                if (result.verified) {
                    const candidate = result.candidate;

                    console.log(
                        `VERIFIED: ${candidate.latitude}, ${candidate.longitude}`
                    );

                    if (WRITE_MODE) {
                        await connection.execute(
                            `
                            UPDATE destinations
                            SET latitude = ?,
                                longitude = ?,
                                location_status = 'verified',
                                location_source = ?
                            WHERE id = ?
                              AND latitude IS NULL
                              AND longitude IS NULL
                            `,
                            [
                                candidate.latitude,
                                candidate.longitude,
                                candidate.provider,
                                destination.id,
                            ]
                        );
                    }

                    newlyVerified++;
                } else {
                    console.log(
                        "UNVERIFIED - Needs manual review."
                    );

                    if (WRITE_MODE) {
                        await connection.execute(
                            `
                            UPDATE destinations
                            SET location_status = 'needs_review',
                                location_source = 'Photon+Nominatim'
                            WHERE id = ?
                              AND latitude IS NULL
                              AND longitude IS NULL
                            `,
                            [destination.id]
                        );
                    }

                    unverified++;
                }
            } catch (error) {
                console.error(
                    `FAILED: ${error.message}`
                );

                failed++;
            }
        }

        console.log("\n========== SUMMARY ==========");
        console.log(`Total: ${total}`);
        console.log(`Already geocoded: ${alreadyGeocoded}`);
        console.log(`Newly verified: ${newlyVerified}`);
        console.log(`Needs review: ${unverified}`);
        console.log(`Failed: ${failed}`);
        console.log("==============================");

        console.log(
            `Cache entries: ${Object.keys(cache).length}`
        );

        saveCache();
    } finally {
        await connection.end();
    }
}

main().catch(error => {
    console.error("\nFATAL ERROR:", error);
    process.exit(1);
});