import fs from "node:fs";
import proj4 from "proj4";

proj4.defs(
  "EPSG:7755",
  "+proj=lcc +lat_0=24 +lon_0=80 +lat_1=12.472955 +lat_2=35.1728044444444 +x_0=4000000 +y_0=4000000 +datum=WGS84 +units=m +no_defs"
);

const inputPath = "data/maharashtra-districts-36.geojson";

const outputPath =
  "public/data/maharashtra-districts-36-wgs84.geojson";

const geojson = JSON.parse(
  fs.readFileSync(inputPath, "utf8")
);

function convertCoordinates(coordinates) {
  if (
    Array.isArray(coordinates) &&
    typeof coordinates[0] === "number"
  ) {
    const [longitude, latitude] = proj4(
      "EPSG:7755",
      "EPSG:4326",
      coordinates
    );

    return [longitude, latitude, ...coordinates.slice(2)];
  }

  return coordinates.map(convertCoordinates);
}

geojson.features = geojson.features.map((feature) => ({
  ...feature,
  geometry: {
    ...feature.geometry,
    coordinates: convertCoordinates(
      feature.geometry.coordinates
    ),
  },
}));

delete geojson.crs;

fs.writeFileSync(
  outputPath,
  JSON.stringify(geojson)
);

console.log("District conversion completed!");
console.log("Total districts:", geojson.features.length);
console.log("Output:", outputPath);