import test from "node:test";
import assert from "node:assert/strict";
import destinations from "./destinations.js";

test("destination catalog has unique slugs and required display data", () => {
  assert.ok(Array.isArray(destinations));
  assert.ok(destinations.length > 0);

  const slugs = destinations.map((destination) => destination.slug);

  assert.equal(new Set(slugs).size, slugs.length);

  for (const destination of destinations) {
    assert.ok(destination.slug, "Destination must have a slug");
    assert.ok(destination.name, "Destination must have a name");
    assert.ok(destination.image, "Destination must have an image");
    assert.ok(destination.description, "Destination must have a description");
    assert.ok(destination.category, "Destination must have a category");
  }
});