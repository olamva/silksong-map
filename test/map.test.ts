import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import {
  type Address,
  type Preferences,
  readAddress,
  writeAddress,
} from "../src/address.ts";
import { areaIds } from "../src/areas.ts";
import { fillHubs } from "../src/hubs.ts";
import { items, paysIn, stacks } from "../src/items.ts";
import { frameOf, visibleTiles } from "../src/layout.ts";
import { pins } from "../src/pins.ts";
import { inPlace, isPlace, sectionsOf } from "../src/places.ts";
import { clearZoom, placeOf, spots } from "../src/placements.ts";
import {
  gamePercent,
  crestSlots,
  inGame,
  isLocked,
  matches,
  maxPercent,
  missingWithRequired,
  parseProgress,
  resolveFound,
  toggleFound,
  withoutRivals,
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

test("the maximum adds what the chosen act offers to what is found", () => {
  const max = (act: number, found: string[] = [], unknown = {}) =>
    maxPercent(items, act, new Set(found), unknown);
  assert.equal(max(3), 107);
  assert.ok(max(1) < max(2));
  assert.ok(max(2) < max(3));
  const late = items.filter(({ act }) => act === 3).map(({ id }) => id);
  assert.equal(max(2, late), 107);
});

test("Berry Picking proves only 3 of the 7 Mossberries", () => {
  const { found, unknown } = resolveFound(items, ["wish-berry-picking"], {});
  assert.deepEqual([...found], ["wish-berry-picking", "druids-eye"]);
  assert.deepEqual(unknown, { mossberry: 3 });
});

test("the relics sell for the totals of the game", () => {
  const sum = (sold: typeof items) =>
    sold.reduce((total, item) => total + paysIn(item, 3), 0);
  const relics = items.filter(({ cat }) => cat === "relic");
  const [scrounge, cardinius] = [false, true].map((cylinder) =>
    relics.filter(
      ({ icon }) => (icon === "extras-psalm-cylinder") === cylinder,
    ),
  );
  assert.equal(sum(scrounge!.filter(({ dlc }) => !dlc)), 2760);
  assert.equal(sum(scrounge!), 3030);
  assert.equal(sum(cardinius!), 1520);
});

test("a player can own only one quill", () => {
  const left = (...marked: string[]) =>
    withoutRivals(items, marked)
      .map(({ id }) => id)
      .filter((id) => id.startsWith("quill"));
  assert.deepEqual(left("compass"), ["quill", "quill-red", "quill-purple"]);
  assert.deepEqual(left("quill-red"), ["quill-red"]);
  assert.equal(withoutRivals(items, ["quill"]).length, items.length - 2);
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
    const open = all(game.filter((item) => !isLocked(item, found, {})));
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
      {},
    );
  assert.ok(locked("boss-shakra"));
  assert.ok(!locked("boss-shakra", "wish-trails-end"));
  assert.ok(!locked("boss-shakra", "boss-shakra"));
  assert.ok(locked("rune-rage", "key-of-apostate"));
  assert.ok(!locked("rune-rage", "key-of-apostate", "key-of-heretic"));
});

test("an item needs its missing requirements, but not those of a found one", () => {
  const needle = items.filter(({ id }) => id === "needle-3");
  const needs = (...found: string[]) =>
    missingWithRequired(items, needle, new Set(found)).map(({ id }) => id);
  assert.ok(needs().includes("vintage-nectar"));
  assert.ok(!needs("vintage-nectar").includes("vintage-nectar"));
  assert.ok(!needs("wish-great-taste-of-pharloom").includes("vintage-nectar"));
  assert.deepEqual(needs("needle-3"), []);
});

test("crests and lockets open slots for Eva", () => {
  const crests = items.filter(({ openSlots }) => openSlots);
  const slots = (owned: typeof items, lockets: number) =>
    crestSlots(all(owned), { "memory-locket": lockets });
  assert.equal(slots(crests, 8), 32);
  const early = crests.filter(({ act, dlc }) => act < 3 && !dlc);
  assert.equal(slots(early, 15), 32);
  const wanderer = crests.filter(({ id }) => id === "wanderer-crest");
  assert.equal(slots(wanderer, 20), 7);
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
  for (const { id, icon, rewardIcon = icon } of items)
    for (const name of [icon, rewardIcon])
      assert.ok(existsSync(`public/icons/${name}.webp`), id);
});

test("a later act and the DLC open more of the map", () => {
  const names = (act: number, dlc: boolean) =>
    areaIds.filter((id) => onMap(id, areaAct(id), { act, dlc }));
  assert.ok(!names(1, true).includes("cradle"));
  assert.ok(!names(1, true).includes("pharloom-bay"));
  assert.ok(names(2, true).includes("pharloom-bay"));
  assert.ok(!names(2, true).includes("abyss"));
  assert.ok(!names(3, false).includes("pharloom-bay"));
  assert.ok(names(3, false).includes("bellhart"));
  assert.deepEqual(names(3, true), areaIds);
});

test("each act has its land map", () => {
  for (const act of [1, 2, 3])
    assert.ok(existsSync(`public/map/${landView(act)}/base.webp`), `${act}`);
});

test("a frame shows each of its spots, also when there is only one", () => {
  const spots = [
    { x: 100, y: 900 },
    { x: 2100, y: 1000 },
  ];
  for (const list of [spots, spots.slice(1)]) {
    const { x, y, k } = frameOf(list, 390, 300);
    for (const spot of list) {
      const [left, top] = [x + spot.x * k, y + spot.y * k];
      assert.ok(left > 0 && left < 390 && top > 0 && top < 300);
    }
  }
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

test("a place lists each of its items once, in named sections", () => {
  for (const place of ["type", "area", "tool", "flea", "greymoor"] as const) {
    const own = items.filter((item) => inPlace(item, place));
    const listed = sectionsOf(own, place).flatMap((section) => section.items);
    assert.ok(own.length, place);
    assert.equal(listed.length, own.length, place);
    assert.deepEqual(all(listed), all(own), place);
  }
});

test("a link opens only a place that exists", () => {
  for (const id of ["type", "area", "marker", "flea", "greymoor"])
    assert.ok(isPlace(id), id);
  for (const id of ["", "sea", "constructor", "toString"])
    assert.ok(!isPlace(id), id);
});

const stored: Preferences = { act: 1, percentOnly: true, hidden: ["bench"] };

test("a link shows the same screen, whatever the browser stored", () => {
  const plain: Address = {
    act: 3,
    steel: false,
    dlc: true,
    percentOnly: false,
    hidden: [],
    place: "type",
    search: "",
    item: null,
  };
  const full: Address = {
    act: 2,
    steel: true,
    dlc: false,
    percentOnly: true,
    hidden: ["found", "shop"],
    place: "greymoor",
    search: "hunter's & 50%, #1",
    item: "hub-1103-1152.2",
  };
  for (const address of [plain, full])
    assert.deepEqual(readAddress(writeAddress(address), stored), address);
});

test("a URL without a valid act keeps the stored filters", () => {
  for (const query of ["", "?place=flea", "?act=4&place=flea&hide=shop"]) {
    const { act, percentOnly, hidden } = readAddress(query, stored);
    assert.deepEqual({ act, percentOnly, hidden }, stored);
  }
  const broken = readAddress("?act=2&place=nowhere&hide=x,shop", stored);
  assert.equal(broken.place, "type");
  assert.deepEqual(broken.hidden, ["shop"]);
});

test("search finds an item by its name, type and area", () => {
  const ids = (search: string) =>
    items.filter((item) => matches(item, search)).map(({ id }) => id);
  const fleas = items.filter(({ cat }) => cat === "flea").map(({ id }) => id);
  const march = items
    .filter(({ area }) => area === "hunters-march")
    .map(({ id }) => id);
  assert.ok(ids(" MASK SHARD 17 ").includes("mask-17"));
  assert.ok(fleas.every((id) => ids("lost fleas").includes(id)));
  assert.ok(march.every((id) => ids("hunter's march").includes(id)));
  assert.deepEqual(ids("no such item"), []);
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
