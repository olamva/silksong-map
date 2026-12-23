import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { world } from "../src/areas.ts";
import { groupings } from "../src/groups.ts";
import { items, stacks } from "../src/items.ts";
import { placeMarkers, visibleTiles } from "../src/layout.ts";
import {
  gamePercent,
  inGame,
  matches,
  noFilters,
  parseProgress,
  resolveFound,
  toggleFound,
} from "../src/progress.ts";

const all = (list = items) => new Set(list.map((item) => item.id));

test("the items add up to the totals of the game", () => {
  assert.equal(all().size, items.length);
  assert.equal(gamePercent(items, all()), 107);
  assert.equal(
    gamePercent(
      items.filter((item) => !item.dlc),
      all(),
    ),
    100,
  );
});

test("only complete masks and spools add percent", () => {
  const percent = (...ids: string[]) => gamePercent(items, new Set(ids));
  assert.equal(percent("mask-1", "mask-2", "mask-3", "spool-1"), 0);
  assert.equal(percent("mask-1", "mask-2", "mask-3", "mask-4", "compass"), 2);
});

test("a count adds percent without known items", () => {
  const { found, unknown } = resolveFound(items, ["mask-1", "mask-2"], {
    "mask-shard": 8,
  });
  assert.equal(found.size, 2);
  assert.deepEqual(unknown, { "mask-shard": 6 });
  assert.equal(gamePercent(items, found, unknown), 2);
});

test("a full count finds each item, and one correction keeps the others", () => {
  const counts = { "simple-key": 5 };
  assert.equal(resolveFound(items, [], counts).found.size, 5);
  const key = items.find((item) => item.id === "simple-key-2")!;
  const next = toggleFound(items, key, { found: [], counts });
  assert.deepEqual(next.counts, { "simple-key": 4 });
  const { found, unknown } = resolveFound(items, next.found, next.counts);
  assert.equal(found.size, 4);
  assert.ok(!found.has("simple-key-2"));
  assert.deepEqual(unknown, {});
});

test("an item in a fully counted and fully marked stack can be unmarked", () => {
  const keys = items.filter((item) => item.stack === "simple-key");
  const next = toggleFound(items, keys[0]!, {
    found: keys.map((item) => item.id),
    counts: { "simple-key": 5 },
  });
  const { found, unknown } = resolveFound(items, next.found, next.counts);
  assert.ok(!found.has(keys[0]!.id));
  assert.equal(found.size, 4);
  assert.deepEqual(unknown, {});
});

test("each stack has a name and each quest item has its wish", () => {
  for (const { id, stack, wish } of items) {
    assert.ok(!stack || stacks[stack], id);
    assert.ok(!wish || items.some((item) => item.id === wish), id);
  }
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
      .filter((item) => inGame(item, { dlc: true, steel }))
      .map((item) => item.id);
  assert.deepEqual(
    ids(true).filter((id) => !ids(false).includes(id)),
    ["boss-summoned-saviour", "wish-a-vassal-lost"],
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
  assert.deepEqual(parseProgress('{"found":["compass","x",1]}', items), {
    found: ["compass"],
    counts: {},
    markers: [],
  });
  const progress = {
    found: ["compass"],
    counts: { "lost-flea": 12 },
    markers: [{ id: "1", x: 5, y: 6, icon: "marker-a", note: "Bench" }],
  };
  assert.deepEqual(parseProgress(JSON.stringify(progress), items), progress);
  assert.throws(() => parseProgress("[]", items), /not a progress file/);
  assert.throws(() => parseProgress("null", items), /not a progress file/);
});
