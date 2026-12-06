import fs from "node:fs";
import path from "node:path";

const inputPath = path.resolve(
  "public/data/maharashtra-districts.geojson"
);

const outputPath = path.resolve(
  "data/maharashtra-districts-36.geojson"
);

console.log("Reading district GeoJSON...");

const data = JSON.parse(fs.readFileSync(inputPath, "utf8"));

console.log("Total features:", data.features.length);

const maharashtra = data.features.filter(
  (feature) => String(feature.properties.stcode) === "27"
);

const output = {
  ...data,
  features: maharashtra
};

fs.writeFileSync(outputPath, JSON.stringify(output));

console.log("Extraction completed!");
console.log("Maharashtra districts:", maharashtra.length);
console.log("Output:", outputPath);

console.log(
  "District names:",
  maharashtra.map((f) => f.properties.district)
);