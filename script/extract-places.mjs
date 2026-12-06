import { writeGeoJSONSeq } from "@tilemaker-rs/node";
import path from "node:path";
import fs from "node:fs";

async function main() {
  const pbfPath = path.resolve(
    "data/osm/western-zone-261205.osm.pbf"
  );

  const outputPath = path.resolve(
    "data/osm/maharashtra-tourism-raw.geojsonl"
  );

  if (!fs.existsSync(pbfPath)) {
    console.log("PBF file not found!");
    return;
  }

  console.log("Starting tourist places extraction...");
  console.log("Please wait...");

  try {
    const result = await writeGeoJSONSeq(pbfPath, {
      output: outputPath,

      bbox: [72.5, 15.5, 80.9, 22.1],

      filters: [
        "n/tourism=attraction,museum,viewpoint,zoo,theme_park",
        "a/tourism=attraction,museum,viewpoint,zoo,theme_park",

        "n/historic=castle,fort,monument,memorial,archaeological_site,ruins",
        "a/historic=castle,fort,monument,memorial,archaeological_site,ruins",

        "n/natural=beach,cave,waterfall",
        "a/natural=beach,cave,waterfall",

        "n/amenity=place_of_worship",
        "a/amenity=place_of_worship",

        "n/leisure=nature_reserve,park",
        "a/leisure=nature_reserve,park"
      ],

      enrich: {
        labelPoint: true
      },

      onProgress: (progress) => {
        console.log("Processing:", progress);
      }
    });

    console.log("\nExtraction completed!");
    console.log("Output:", outputPath);
    console.log("Result:", result);

  } catch (error) {
    console.error("Extraction failed:", error);
  }
}

main();