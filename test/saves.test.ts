import assert from "node:assert/strict";
import test from "node:test";
import {
  adoptGuests,
  createSave,
  foundIds,
  liveSaves,
  mergeSaves,
  type Save,
  type Saves,
} from "../src/saves.ts";

const toSaves = (...saves: Save[]): Saves =>
  Object.fromEntries(saves.map((save) => [save.id, save]));

test("edits from two devices combine, and the newest edit of an item wins", () => {
  const save = createSave("Act 3");
  const phone = {
    ...save,
    name: "Steel Soul",
    at: save.at + 1,
    marks: {
      compass: { found: true, at: 1 },
      "mask-1": { found: true, at: 1 },
    },
  };
  const laptop = {
    ...save,
    marks: {
      compass: { found: false, at: 2 },
      "spool-1": { found: true, at: 1 },
    },
  };
  for (const merged of [
    mergeSaves(toSaves(phone), toSaves(laptop)),
    mergeSaves(toSaves(laptop), toSaves(phone)),
  ]) {
    assert.equal(merged[save.id]!.name, "Steel Soul");
    assert.deepEqual(foundIds(merged[save.id]!).toSorted(), [
      "mask-1",
      "spool-1",
    ]);
  }
});

test("a deleted save does not come back from another device", () => {
  const save = createSave("Act 3");
  const deleted = toSaves({ ...save, deleted: true });
  const edited = toSaves({ ...save, at: save.at + 1000 });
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
