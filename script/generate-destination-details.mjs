import fs from "node:fs";
import path from "node:path";
import destinations from "../data/destinations.js";

const OUTPUT_JS = path.resolve("data/destinationDetails.js");
const OUTPUT_SQL = path.resolve("data/destination_details.sql");
const OLLAMA_URL = "http://127.0.0.1:11434/api/generate";
const OLLAMA_MODEL = "qwen3:8b";

function getLogistics(category = "", district = "Maharashtra") {
  const cat = category.toLowerCase();
  const dist = district || "Maharashtra";

  if (cat.includes("waterfall")) {
    return {
      bestTime: "July to October (Monsoon & Post-Monsoon)",
      duration: "Half Day – 1 Day",
      budget: "₹1,000 – ₹3,000",
      howToReach: {
        air: "Nearest major airports are Pune or Mumbai depending on your route.",
        rail: `Connected via the nearest railway junction serving ${dist}.`,
        road: `Best reached by private vehicle or cab via state highways in ${dist}; expect short walks near the trailhead.`,
      },
    };
  }
  if (cat.includes("hill")) {
    return {
      bestTime: "October to May (Cool & Pleasant)",
      duration: "2–3 Days",
      budget: "₹4,000 – ₹10,000",
      howToReach: {
        air: "Accessible via Pune, Mumbai, or Nagpur airports depending on the region.",
        rail: `Take a train to the closest railhead serving ${dist}, followed by a local taxi up the ghat.`,
        road: `Well-connected by MSRTC buses and scenic ghat roads across ${dist}.`,
      },
    };
  }
  if (cat.includes("coast") || cat.includes("beach")) {
    return {
      bestTime: "November to February",
      duration: "2–3 Days",
      budget: "₹3,500 – ₹8,500",
      howToReach: {
        air: "Nearest airports are Mumbai, Goa (Mopa/Dabolim), or Ratnagiri/Sindhudurg.",
        rail: `Konkan Railway stations provide direct connectivity to the ${dist} coastline.`,
        road: `Accessible via NH-66 (Mumbai–Goa Highway) and coastal state highways in ${dist}.`,
      },
    };
  }
  if (cat.includes("spiritual")) {
    return {
      bestTime: "October to March",
      duration: "1 Day",
      budget: "₹1,000 – ₹3,500",
      howToReach: {
        air: "Nearest major domestic airports are Mumbai, Pune, Aurangabad, or Nagpur.",
        rail: `Well-linked via nearby railway stations in ${dist}.`,
        road: `Frequent MSRTC buses, state highways, and local cabs serve ${dist}.`,
      },
    };
  }
  if (cat.includes("nature")) {
    return {
      bestTime: "October to March",
      duration: "1–2 Days",
      budget: "₹2,500 – ₹6,500",
      howToReach: {
        air: "Accessible via the closest regional airport in Maharashtra.",
        rail: `Nearest railhead in or around ${dist}, followed by local road transport.`,
        road: `Accessible by private cabs and state highways leading into ${dist}.`,
      },
    };
  }
  return {
    bestTime: "October to February",
    duration: "1 Day",
    budget: "₹1,500 – ₹4,500",
    howToReach: {
      air: "Nearest major airports are Pune, Mumbai, or Chhatrapati Sambhajinagar.",
      rail: `Connected via nearby railway stations serving ${dist}.`,
      road: `Accessible via state highways, MSRTC buses, and local cabs in ${dist}.`,
    },
  };
}

async function fetchWikiSummary(name) {
  const headers = { "User-Agent": "VizitorzMaharashtraTourism/1.0" };

  try {
    const directUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      name.replace(/\s+/g, "_")
    )}`;
    const res = await fetch(directUrl, { headers });
    if (res.ok) {
      const data = await res.json();
      if (data.extract && data.type !== "disambiguation") {
        return data.extract;
      }
    }

    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      `${name} Maharashtra`
    )}&format=json&srlimit=1`;
    const sRes = await fetch(searchUrl, { headers });
    if (sRes.ok) {
      const sData = await sRes.json();
      const topTitle = sData?.query?.search?.[0]?.title;
      if (topTitle) {
        const sumRes = await fetch(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
            topTitle.replace(/\s+/g, "_")
          )}`,
          { headers }
        );
        if (sumRes.ok) {
          const sumData = await sumRes.json();
          if (sumData.extract) return sumData.extract;
        }
      }
    }
  } catch {
    // Fall back to base description if Wikipedia is unreachable
  }
  return null;
}

async function rewriteWithOllama(place, wikiExtract) {
  const sourceFacts = wikiExtract
    ? `Verified Facts: ${wikiExtract}`
    : `Base Description: ${place.description}`;

  const prompt = `/no_think
You are a travel editor for a Maharashtra tourism website.
Write tailored travel copy for "${place.name}" (Category: ${place.category}, District: ${place.district || "Maharashtra"}).

${sourceFacts}

Rules:
- Use ONLY the facts provided above. Do NOT invent distances, railway station names, entry fees, or fake history.
- Return valid JSON with exactly these two keys:
  1. "about": A crisp, engaging 2-paragraph travel overview (around 90-130 words total, separated by \\n\\n).
  2. "highlights": An array of 4 short, specific highlight phrases (3-6 words each) based on the facts.
`;

  const res = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      format: "json",
      stream: false,
      think: false,
      options: { temperature: 0.3, num_predict: 300 },
    }),
  });

  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
  const data = await res.json();
  const parsed = JSON.parse(data.response);

  return {
    about:
      typeof parsed.about === "string" && parsed.about.trim()
        ? parsed.about.trim()
        : place.description,
    highlights:
      Array.isArray(parsed.highlights) && parsed.highlights.length > 0
        ? parsed.highlights.slice(0, 4).map(String)
        : [place.category, place.name, "Local Heritage", "Scenic Views"],
  };
}

function saveOutput(detailsMap) {
  const jsContent = `// Auto-generated tailored destination details (Wikipedia + local Ollama)
const destinationDetails = ${JSON.stringify(detailsMap, null, 2)};

export default destinationDetails;
`;
  fs.writeFileSync(OUTPUT_JS, jsContent, "utf8");

  const rows = Object.entries(detailsMap).map(([slug, d]) => {
    const esc = (v) =>
      `'${String(v ?? "").replace(/\\/g, "\\\\").replace(/'/g, "''")}'`;
    return `(${esc(slug)}, ${esc(d.about)}, ${esc(
      JSON.stringify(d.highlights || [])
    )}, ${esc(d.bestTime)}, ${esc(d.duration)}, ${esc(d.budget)}, ${esc(
      d.howToReach?.air
    )}, ${esc(d.howToReach?.rail)}, ${esc(d.howToReach?.road)})`;
  });

  if (rows.length > 0) {
    const sqlContent = `CREATE DATABASE IF NOT EXISTS vizitorz_db;
USE vizitorz_db;

CREATE TABLE IF NOT EXISTS destination_details (
  slug VARCHAR(150) PRIMARY KEY,
  about TEXT,
  highlights_json TEXT,
  best_time VARCHAR(120),
  duration VARCHAR(80),
  budget VARCHAR(80),
  reach_air TEXT,
  reach_rail TEXT,
  reach_road TEXT
);

REPLACE INTO destination_details
  (slug, about, highlights_json, best_time, duration, budget, reach_air, reach_rail, reach_road)
VALUES
${rows.join(",\n")};
`;
    fs.writeFileSync(OUTPUT_SQL, sqlContent, "utf8");
  }
}

async function main() {
  let existing = {};
  if (fs.existsSync(OUTPUT_JS)) {
    const mod = await import(`file://${OUTPUT_JS}?t=${Date.now()}`);
    existing = mod.default || {};
  }

  console.log(
    `Loaded ${destinations.length} destinations. Already generated: ${Object.keys(existing).length}`
  );

  for (let i = 0; i < destinations.length; i++) {
    const place = destinations[i];
    if (existing[place.slug]) continue;

    process.stdout.write(`[${i + 1}/${destinations.length}] ${place.name}... `);

    const wikiExtract = await fetchWikiSummary(place.name);
    const logistics = getLogistics(place.category, place.district);

    try {
      const aiCopy = await rewriteWithOllama(place, wikiExtract);
      existing[place.slug] = {
        ...aiCopy,
        ...logistics,
        source: wikiExtract ? "wikipedia+ollama" : "description+ollama",
      };
      console.log(wikiExtract ? "OK (Wiki + Ollama)" : "OK (Desc + Ollama)");
    } catch (err) {
      existing[place.slug] = {
        about: wikiExtract || place.description,
        highlights: [place.category, place.name, "Scenic Views", "Local Culture"],
        ...logistics,
        source: "fallback",
      };
      console.log(`Fallback (${err.message})`);
    }

    saveOutput(existing);
  }

  console.log(
    `\nDone! Saved ${Object.keys(existing).length} entries to data/destinationDetails.js and data/destination_details.sql`
  );
}

main();