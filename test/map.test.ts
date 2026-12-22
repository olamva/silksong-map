import assert from "node:assert/strict";
import test from "node:test";
import { areas } from "../src/areas.ts";
import { items } from "../src/items.ts";
import { markerRadius, placeMarkers } from "../src/layout.ts";
import {
  gamePercent,
  matches,
  noFilters,
  parseProgress,
} from "../src/progress.ts";

const byId = (...ids: string[]) =>
  items.filter((item) => ids.includes(item.id));

test("the items add up to the totals of the game", () => {
  assert.equal(new Set(items.map((item) => item.id)).size, items.length);
  assert.equal(gamePercent(items), 107);
  assert.equal(gamePercent(items.filter((item) => !item.dlc)), 100);
});

test("only complete masks and spools add percent", () => {
  assert.equal(gamePercent(byId("mask-1", "mask-2", "mask-3", "spool-1")), 0);
  assert.equal(
    gamePercent(byId("mask-1", "mask-2", "mask-3", "mask-4", "compass")),
    2,
  );
});

test("each marker stays in its area and overlaps no other marker", () => {
  const placed = [...placeMarkers(items)];
  assert.equal(placed.length, items.length);
  for (const [index, [id, point]] of placed.entries()) {
    const [x, y, width, height] =
      areas[items.find((item) => item.id === id)!.area].box;
    assert.ok(point.x - markerRadius > x && point.x + markerRadius < x + width);
    assert.ok(
      point.y - markerRadius > y && point.y + markerRadius < y + height,
    );
    for (const [other, { x: otherX, y: otherY }] of placed.slice(index + 1))
      assert.ok(
        Math.hypot(point.x - otherX, point.y - otherY) >= markerRadius * 2,
        `${id} overlaps ${other}`,
      );
  }
});

test("filters combine", () => {
  const ids = items
    .filter((item) =>
      matches(
        item,
        { ...noFilters, status: "missing", acts: [3], categories: ["mask"] },
        new Set(["mask-17"]),
        " bellhart ",
      ),
    )
    .map((item) => item.id);
  assert.deepEqual(ids, ["mask-18", "mask-20"]);
});

test("import keeps known items and rejects other files", () => {
  assert.deepEqual(parseProgress('{"found":["compass","x",1]}', items), [
    "compass",
  ]);
  assert.throws(() => parseProgress("[]", items), /not a progress file/);
  assert.throws(() => parseProgress("null", items), /not a progress file/);
});
