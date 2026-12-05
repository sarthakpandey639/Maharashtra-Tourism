const test = require("node:test");
const assert = require("node:assert/strict");
const destinations = require("./destinations.js");

test("destination catalog has unique slugs and required display data", () => {
  const slugs = destinations.map((destination) => destination.slug);

  assert.equal(destinations.length, 13);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const destination of destinations) {
    assert.ok(destination.name);
    assert.ok(destination.image);
    assert.ok(destination.description);
    assert.ok(destination.category);
  }
});
