import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { areaIds } from "../src/areas.ts";
import { groupings } from "../src/groups.ts";
import { fillHubs } from "../src/hubs.ts";
import { type Category, items, stacks } from "../src/items.ts";
import { visibleTiles } from "../src/layout.ts";
import { pins } from "../src/pins.ts";
import { clearZoom, placeOf, spots } from "../src/placements.ts";
import {
  gamePercent,
  inGame,
  isLocked,
  matches,
  maxPercent,
  noFilters,
  parseProgress,
  resolveFound,
  shows,
  toggleFound,
} from "../src/progress.ts";
import { areaAct, landView, onMap } from "../src/views.ts";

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

const hearts = items
  .filter((item) => item.stack === "pollip-heart")
  .map((item) => item.id);

test("a found wish finds its quest items, and undo restores them", () => {
  const wish = items.find((item) => item.id === "wish-rite-of-the-pollip")!;
  const start = { found: [hearts[0]!], counts: {} };
  const done = toggleFound(items, wish, start);
  const { found } = resolveFound(items, done.found, done.counts);
  assert.equal(hearts.length, 6);
  assert.ok(hearts.every((id) => found.has(id)));
  assert.deepEqual(toggleFound(items, wish, done), start);
});

test("a missing quest item reopens its wish and keeps the others", () => {
  const heart = items.find((item) => item.id === hearts[2])!;
  const next = toggleFound(items, heart, {
    found: ["wish-rite-of-the-pollip"],
    counts: {},
  });
  const { found } = resolveFound(items, next.found, next.counts);
  assert.deepEqual(
    [...found].toSorted(),
    hearts.filter((id) => id !== heart.id),
  );
});

test("a missing reward reopens its wish and keeps the quest items", () => {
  const without = (id: string, wish: string) => {
    const item = items.find((entry) => entry.id === id)!;
    const next = toggleFound(items, item, { found: [wish], counts: {} });
    return resolveFound(items, next.found, next.counts);
  };
  assert.deepEqual(
    [...without("pollip-pouch", "wish-rite-of-the-pollip").found].toSorted(),
    hearts,
  );
  const { found, unknown } = without("druids-eye", "wish-berry-picking");
  assert.equal(found.size, 0);
  assert.deepEqual(unknown, { mossberry: 3 });
});

test("a found reward finds its wish and boss, and unmarking any restores the start", () => {
  const nothing = { found: [], counts: {} };
  for (const source of items.filter(({ gives }) => gives)) {
    const reward = items.find(({ id }) => id === source.gives)!;
    const marked = toggleFound(items, reward, nothing);
    const { found } = resolveFound(items, marked.found, marked.counts);
    assert.ok(found.has(source.id), source.id);
    assert.deepEqual(toggleFound(items, source, marked), nothing, source.id);
    assert.deepEqual(toggleFound(items, reward, marked), nothing, source.id);
  }
});

test("a missing boss reopens the wish that needs its drop", () => {
  const boss = items.find(({ id }) => id === "boss-disgraced-chef-lugoli")!;
  const wish = "wish-great-taste-of-pharloom";
  const start = resolveFound(items, [wish], {}).found;
  assert.ok(start.has(boss.id));
  const next = toggleFound(items, boss, { found: [wish], counts: {} });
  assert.deepEqual(
    [...resolveFound(items, next.found, next.counts).found].toSorted(),
    [...start]
      .filter((id) => ![boss.id, boss.gives, wish, "needle-3"].includes(id))
      .toSorted(),
  );
});

test("a missing quest item also removes the marked reward of its wish", () => {
  const heart = items.find((item) => item.id === hearts[2])!;
  const next = toggleFound(items, heart, {
    found: ["pollip-pouch"],
    counts: {},
  });
  assert.deepEqual(
    [...resolveFound(items, next.found, next.counts).found].toSorted(),
    hearts.filter((id) => id !== heart.id),
  );
});

test("a full count finds the wishes of its rewards, and each can be unmarked", () => {
  const lockets = items.filter((item) => item.stack === "memory-locket");
  const start = { found: [], counts: { "memory-locket": lockets.length } };
  const wish = items.find((item) => item.id === "wish-reelers-rite")!;
  assert.ok(resolveFound(items, [], start.counts).found.has(wish.id));
  const next = toggleFound(items, wish, start);
  const { found, unknown } = resolveFound(items, next.found, next.counts);
  assert.ok(!found.has(wish.id));
  assert.equal(
    lockets.filter(({ id }) => found.has(id)).length,
    lockets.length - 1,
  );
  assert.ok(found.has("wish-volatile-flintbeetles"));
  assert.deepEqual(unknown, {});
});

test("the maximum adds what the filters show to what is found", () => {
  const max = (filters: Partial<typeof noFilters>, unknown = {}) =>
    maxPercent(
      items,
      { ...noFilters, ...filters },
      new Set(["compass"]),
      unknown,
    );
  const only = (cat: Category) => ({ shown: [cat] });
  assert.equal(max({}), 107);
  assert.equal(max({ status: "found" }), 107);
  assert.equal(max(only("heart")), 4);
  assert.equal(max(only("heart"), { "mask-shard": 8 }), 6);
  assert.ok(max(only("wish")) > 1);
});

test("Berry Picking proves only 3 of the 7 Mossberries", () => {
  const { found, unknown } = resolveFound(items, ["wish-berry-picking"], {});
  assert.deepEqual([...found], ["wish-berry-picking", "druids-eye"]);
  assert.deepEqual(unknown, { mossberry: 3 });
});

test("each stack has a name, and wishes link to items", () => {
  for (const { id, stack, wish, gives } of items) {
    assert.ok(!stack || stacks[stack], id);
    assert.ok(!wish || items.some((item) => item.id === wish), id);
    assert.ok(!gives || items.some((item) => item.id === gives), id);
  }
});

test("each item can be unlocked with and without the DLC and Steel Soul", () => {
  const reach = (
    game: typeof items,
    found = new Set<string>(),
  ): Set<string> => {
    const open = all(game.filter((item) => !isLocked(item, found)));
    return open.size === found.size ? found : reach(game, open);
  };
  for (const dlc of [true, false])
    for (const steel of [true, false]) {
      const game = items.filter((item) => inGame(item, { dlc, steel }));
      assert.deepEqual(reach(game), all(game));
    }
});

test("a requirement locks an item and its reward until it is found", () => {
  const locked = (id: string, ...found: string[]) =>
    isLocked(
      items.find((item) => item.id === id)!,
      new Set(found),
    );
  assert.ok(locked("boss-shakra"));
  assert.ok(!locked("boss-shakra", "wish-trails-end"));
  assert.ok(!locked("boss-shakra", "boss-shakra"));
  assert.ok(locked("rune-rage", "key-of-apostate"));
  assert.ok(!locked("rune-rage", "key-of-apostate", "key-of-heretic"));
});

test("markers stay near their spots and apart when zoomed in", () => {
  const placed = spots.map((spot) => ({ ...spot, ...placeOf(spot.id, spot) }));
  placed.forEach((one, index) => {
    const { x, y } = spots[index]!;
    assert.ok(Math.hypot(one.x - x, one.y - y) < 25, `${one.id} is too far`);
    const covered = placed
      .slice(0, index)
      .find(
        (other) =>
          Math.max(Math.abs(one.x - other.x), Math.abs(one.y - other.y)) <
          (one.size + other.size) / 2 / clearZoom,
      );
    assert.equal(covered, undefined, one.id);
  });
});

test("the hubs hold every shop and each giver and wishwall with 3 or more items", () => {
  const hubs = fillHubs(items);
  const crowded = Map.groupBy(items, ({ x, y }) => `hub-${x}-${y}`);
  const shops = new Set(
    pins
      .filter(([layer]) => layer === "shop")
      .map(([, x, y]) => `hub-${x}-${y}`),
  );
  assert.deepEqual(
    hubs.map(({ id }) => id).toSorted(),
    [...crowded]
      .filter(([id, { length }]) => length > 2 || shops.has(id))
      .filter(([, group]) => group.every(({ cat }) => cat !== "boss"))
      .map(([id]) => id)
      .toSorted(),
  );
  for (const { icon } of hubs)
    assert.ok(existsSync(`public/icons/${icon}.webp`), icon);
});

test("a filter that leaves one item opens its hub", () => {
  const one = items.filter(({ id }) => id === "multibinder");
  assert.deepEqual(fillHubs(one), []);
});

test("a hub lists a reward only when its wish is filtered out", () => {
  const masks = (list: typeof items) =>
    fillHubs(list)
      .find(({ id }) => id === "hub-1103-1152.2")!
      .items.filter(({ cat }) => cat === "mask")
      .map(({ id }) => id);
  assert.deepEqual(masks(items), []);
  assert.deepEqual(masks(items.filter(({ cat }) => cat !== "wish")), [
    "mask-9",
    "mask-18",
    "mask-20",
  ]);
});

test("each item has its icon file", () => {
  for (const { id, icon } of items)
    assert.ok(existsSync(`public/icons/${icon}.webp`), id);
});

test("a later act and the DLC open more of the map", () => {
  const names = (acts: number[], dlc: boolean) =>
    areaIds.filter((id) => onMap(id, areaAct(id), { acts, dlc }));
  assert.ok(!names([1], true).includes("cradle"));
  assert.ok(!names([1], true).includes("pharloom-bay"));
  assert.ok(names([2], true).includes("pharloom-bay"));
  assert.ok(!names([2], true).includes("abyss"));
  assert.ok(!names([], false).includes("pharloom-bay"));
  assert.ok(names([], false).includes("bellhart"));
  assert.deepEqual(names([], true), areaIds);
});

test("only Act 3 without Act 2 shows the fallen Cradle", () => {
  assert.deepEqual([[], [1], [1, 2], [3], [1, 3], [2, 3]].map(landView), [
    "all",
    "act-1",
    "act-2",
    "act-3",
    "act-3",
    "all",
  ]);
});

test("only the tiles in view load", () => {
  assert.deepEqual(
    visibleTiles({ left: 900, top: 100, right: 1700, bottom: 900 }),
    [{ sheet: "land", column: 1, row: 0 }],
  );
  assert.equal(
    visibleTiles({ left: -50, top: -50, right: 4000, bottom: 2000 }).length,
    10,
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

test("no checked category shows all, and a checked one shows only itself", () => {
  assert.ok(shows({ shown: [] }, "tool"));
  assert.ok(shows({ shown: [] }, "bench"));
  assert.ok(shows({ shown: ["bench"] }, "bench"));
  assert.ok(!shows({ shown: ["bench"] }, "tool"));
});

test("filters combine", () => {
  const ids = items
    .filter((item) =>
      matches(
        item,
        {
          ...noFilters,
          status: "missing",
          acts: [3],
          shown: ["mask"],
        },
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
