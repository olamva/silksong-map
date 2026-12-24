import type { MapLayer } from "./pins.ts";
import type { Filters, MapMarker, Progress } from "./progress.ts";

export interface Settings extends Filters {
  percentOnly: boolean;
  hidden: MapLayer[];
}

export interface Stamped<T> {
  value: T;
  at: number;
}

type Entries<T> = Record<string, Stamped<T>>;

export interface Save extends Partial<Settings> {
  id: string;
  name: string;
  steel: boolean;
  dlc: boolean;
  createdAt: number;
  at: number;
  found: Entries<boolean>;
  counts: Entries<number>;
  markers: Entries<MapMarker | null>;
  deleted?: boolean;
}

export type Saves = Record<string, Save>;

export const maxSaves = 4;

const nothing = { found: {}, counts: {}, markers: {} };

export const createSave = (name: string): Save => ({
  id: crypto.randomUUID(),
  name,
  act: 1,
  steel: false,
  dlc: true,
  percentOnly: false,
  hidden: [],
  createdAt: Date.now(),
  at: Date.now(),
  ...nothing,
});

export const deleteSave = (save: Save): Save => ({
  ...save,
  ...nothing,
  deleted: true,
});

export const liveSaves = (saves: Saves) =>
  Object.values(saves)
    .filter((save) => !save.deleted)
    .toSorted((a, b) => a.createdAt - b.createdAt);

export const lastUsed = ({ at, found, counts, markers }: Save) =>
  Math.max(
    at,
    ...[found, counts, markers].flatMap((entries) =>
      Object.values(entries).map((entry) => entry.at),
    ),
  );

export const progressOf = ({ found, counts, markers }: Save): Progress => ({
  found: Object.keys(found).filter((id) => found[id]!.value),
  counts: Object.fromEntries(
    Object.entries(counts)
      .filter(([, { value }]) => value)
      .map(([stack, { value }]) => [stack, value]),
  ),
  markers: Object.values(markers).flatMap(({ value }) => value ?? []),
});

const stamp = <T>(
  entries: Entries<T>,
  next: Record<string, T>,
  empty: T,
): Entries<T> => {
  const at = Date.now();
  const changed = Object.keys({ ...entries, ...next })
    .map((id) => [id, next[id] ?? empty] as const)
    .filter(([id, value]) => (entries[id]?.value ?? empty) !== value);
  return {
    ...entries,
    ...Object.fromEntries(changed.map(([id, value]) => [id, { value, at }])),
  };
};

export const withProgress = (save: Save, next: Progress): Save => ({
  ...save,
  found: stamp(
    save.found,
    Object.fromEntries(next.found.map((id) => [id, true])),
    false,
  ),
  counts: stamp(save.counts, next.counts, 0),
  markers: stamp<MapMarker | null>(
    save.markers,
    Object.fromEntries(next.markers.map((marker) => [marker.id, marker])),
    null,
  ),
});

const mergeRecords = <T>(
  a: Record<string, T>,
  b: Record<string, T>,
  merge: (a: T, b: T) => T,
): Record<string, T> => ({
  ...a,
  ...Object.fromEntries(
    Object.entries(b).map(([id, value]) => [
      id,
      Object.hasOwn(a, id) ? merge(a[id]!, value) : value,
    ]),
  ),
});

const newest = <T extends { at: number }>(a: T, b: T) => (a.at > b.at ? a : b);

const mergeSave = (a: Save, b: Save): Save => {
  if (a.deleted) return a;
  if (b.deleted) return b;
  return {
    ...newest(a, b),
    found: mergeRecords(a.found, b.found, newest),
    counts: mergeRecords(a.counts, b.counts, newest),
    markers: mergeRecords(a.markers, b.markers, newest),
  };
};

export const mergeSaves = (a: Saves, b: Saves): Saves =>
  mergeRecords(a, b, mergeSave);

export const adoptGuests = (saves: Saves, guests: Saves) => {
  const waiting = liveSaves(guests).filter(({ id }) => !saves[id]);
  const adopted = waiting.slice(
    0,
    Math.max(0, maxSaves - liveSaves(saves).length),
  );
  const toRecord = (list: Save[]): Saves =>
    Object.fromEntries(list.map((save) => [save.id, save]));
  return {
    saves: { ...saves, ...toRecord(adopted) },
    guests: toRecord(waiting.slice(adopted.length)),
    adopted: adopted.length > 0,
  };
};
