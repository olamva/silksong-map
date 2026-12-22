import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { world } from "../src/areas.ts";
import { groupings } from "../src/groups.ts";
import { items } from "../src/items.ts";
import { placeMarkers, visibleTiles } from "../src/layout.ts";
import {
  gamePercent,
  inGame,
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

test("items at the same spot get separate cells near that spot", () => {
  const placed = placeMarkers(items);
  const cells = new Set(
    [...placed.values()].map((cell) => Object.values(cell).join()),
  );
  assert.equal(cells.size, items.length);
  for (const item of items) {
    const { x, y } = placed.get(item.id)!;
    assert.ok(Math.hypot(x - item.x, y - item.y) < 9, item.id);
    assert.ok(x > 0 && x < world.width && y > 0 && y < world.height, item.id);
  }
});

test("each item has its icon file", () => {
  for (const { id, icon } of items)
    assert.ok(existsSync(`public/icons/${icon}.webp`), id);
});

test("only the tiles in view load", () => {
  assert.deepEqual(
    visibleTiles({ left: 900, top: 100, right: 1700, bottom: 900 }),
    [{ column: 1, row: 0 }],
  );
  assert.equal(
    visibleTiles({ left: -50, top: -50, right: 4000, bottom: 2000 }).length,
    8,
  );
});

test("Steel Soul adds only its exclusive items", () => {
  const ids = (steel: boolean) =>
    items
      .filter((item) => inGame(item, { content: "all", steel }))
      .map((item) => item.id);
  assert.deepEqual(
    ids(true).filter((id) => !ids(false).includes(id)),
    ["boss-summoned-saviour"],
  );
});

test("each grouping shows each item once", () => {
  for (const groups of Object.values(groupings))
    for (const item of items)
      assert.equal(groups.filter(({ has }) => has(item)).length, 1, item.id);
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
