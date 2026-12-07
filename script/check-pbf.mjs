import { fileInfo } from "@tilemaker-rs/node";
import path from "node:path";
import fs from "node:fs";

async function main() {
  const pbfPath = path.resolve(
    "data/osm/western-zone-261205.osm.pbf"
  );

  console.log("Checking PBF file...");

  if (!fs.existsSync(pbfPath)) {
    console.log("ERROR: PBF file not found!");
    return;
  }

  console.log("File found!");

  try {
    const info = await fileInfo(pbfPath);

    console.log("\nPBF file successfully opened!");
    console.log("\nHeader information:");
    console.log(info.header);

    console.log("\nFile compression:");
    console.log(info.compression);

  } catch (error) {
    console.error("PBF reading error:", error);
  }
}

main();