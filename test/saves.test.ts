import assert from "node:assert/strict";
import test from "node:test";
import { items } from "../src/items.ts";
import { saveCompletion } from "../src/progress.ts";
import {
  adoptGuests,
  createSave,
  deleteSave,
  liveSaves,
  mergeSaves,
  progressOf,
  type Save,
  type Saves,
  withProgress,
} from "../src/saves.ts";

const toSaves = (...saves: Save[]): Saves =>
  Object.fromEntries(saves.map((save) => [save.id, save]));

const compass = { found: ["compass"], counts: {}, markers: [] };

test("edits from two devices combine, and the newest edit wins", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: 1000 });
  const marker = { id: "m", x: 1, y: 1, icon: "marker-a", note: "" };
  const start = withProgress(createSave("Act 3"), {
    ...compass,
    markers: [marker],
  });
  t.mock.timers.tick(1000);
  const phone = withProgress(start, {
    found: ["compass", "mask-1"],
    counts: { mask: 3 },
    markers: [{ ...marker, note: "Shop" }],
  });
  t.mock.timers.tick(1000);
  const laptop = {
    ...withProgress(start, { found: ["spool-1"], counts: {}, markers: [] }),
    name: "Steel Soul",
    at: Date.now(),
  };
  for (const merged of [
    mergeSaves(toSaves(phone), toSaves(laptop)),
    mergeSaves(toSaves(laptop), toSaves(phone)),
  ]) {
    const save = merged[start.id]!;
    const { found, counts, markers } = progressOf(save);
    assert.equal(save.name, "Steel Soul");
    assert.deepEqual(found.toSorted(), ["mask-1", "spool-1"]);
    assert.deepEqual(counts, { mask: 3 });
    assert.deepEqual(markers, []);
  }
});

test("an existing save gets both ends of each reward link", () => {
  for (const { id, gives } of items.filter((item) => item.gives))
    for (const marked of [id, gives!]) {
      const old = withProgress(createSave("Act 3"), {
        ...compass,
        found: [marked],
      });
      const { found } = saveCompletion(old);
      assert.ok(found.has(id) && found.has(gives!), marked);
    }
});

test("a deleted save does not come back from another device", () => {
  const save = createSave("Act 3");
  const deleted = toSaves(deleteSave(save));
  const edited = toSaves(withProgress(save, compass));
  assert.deepEqual(liveSaves(mergeSaves(deleted, edited)), []);
  assert.deepEqual(liveSaves(mergeSaves(edited, deleted)), []);
});

test("sign-in moves device saves to the account up to the limit", () => {
  const account = toSaves(...["1", "2", "3"].map(createSave));
  const guests = toSaves(createSave("4"), createSave("5"));
  const result = adoptGuests(account, guests);
  assert.equal(liveSaves(result.saves).length, 4);
  assert.equal(liveSaves(result.guests).length, 1);
  assert.equal(adoptGuests(result.saves, result.guests).adopted, false);
});
