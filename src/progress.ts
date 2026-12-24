import { areas } from "./areas.ts";
import { categories, type Category, type Item, items } from "./items.ts";
import { progressOf, type Save } from "./saves.ts";

export interface Filters {
  act: number;
  dlc: boolean;
  steel: boolean;
}

export interface MapMarker {
  id: string;
  x: number;
  y: number;
  icon: string;
  note: string;
}

export interface Progress {
  found: string[];
  counts: Record<string, number>;
  markers: MapMarker[];
}

export const markerIcons = ["a", "b", "c", "d", "e"].map(
  (id) => `marker-${id}`,
);

export const inGame = (
  item: Item,
  { dlc, steel }: Pick<Filters, "dlc" | "steel">,
) => (steel || !item.steel) && (dlc || !item.dlc);

export const withoutRivals = (items: Item[], marked: string[]) => {
  const chosen = items.filter(({ id, oneOf }) => oneOf && marked.includes(id));
  return items.filter(
    (item) =>
      chosen.includes(item) ||
      !chosen.some(({ oneOf }) => oneOf === item.oneOf),
  );
};

export const crestSlots = (
  found: Set<string>,
  unknown: Record<string, number>,
) => {
  const owned = items.filter(({ id }) => found.has(id));
  const sum = (key: "openSlots" | "lockedSlots") =>
    owned.reduce((total, item) => total + (item[key] ?? 0), 0);
  const lockets =
    owned.filter(({ stack }) => stack === "memory-locket").length +
    (unknown["memory-locket"] ?? 0);
  return sum("openSlots") + Math.min(lockets, sum("lockedSlots"));
};

export const isLocked = (
  { id, after, needsSlots }: Item,
  found: Set<string>,
  unknown: Record<string, number>,
) =>
  !found.has(id) &&
  (after.some((needed) => !found.has(needed)) ||
    (!!needsSlots && crestSlots(found, unknown) < needsSlots));

export const missingWithRequired = (
  items: Item[],
  wanted: Item[],
  found: Set<string>,
) => {
  const missing = new Set(wanted.filter(({ id }) => !found.has(id)));
  for (const { id, after } of missing)
    for (const entry of items)
      if (
        !found.has(entry.id) &&
        (after.includes(entry.id) || entry.gives === id || entry.wish === id)
      )
        missing.add(entry);
  return [...missing];
};

export const matches = (
  { name, cat, place = "", area, hint }: Item,
  search: string,
) =>
  [name, categories[cat].name, place, areas[area].name, hint]
    .join(" ")
    .toLowerCase()
    .includes(search.trim().toLowerCase());

export const resolveFound = (
  items: Item[],
  marked: string[],
  entered: Record<string, number>,
): {
  found: Set<string>;
  unknown: Record<string, number>;
  counts: Record<string, number>;
} => {
  const found = new Set(marked);
  const counts = { ...entered };
  const unknown: Record<string, number> = {};
  for (const wish of items.filter(
    ({ id, cat }) => cat === "wish" && found.has(id),
  ))
    for (const { id, stack } of items.filter((item) => item.wish === wish.id))
      if (wish.needs && stack)
        counts[stack] = Math.max(counts[stack] ?? 0, wish.needs);
      else found.add(id);
  for (const { id, gives } of items)
    if (gives && found.has(id)) found.add(gives);
  for (const [stack, count] of Object.entries(counts)) {
    const all = items.filter((item) => item.stack === stack);
    const rest = all.filter((item) => !found.has(item.id));
    const left = count - (all.length - rest.length);
    if (left <= 0) continue;
    if (left >= rest.length) for (const { id } of rest) found.add(id);
    else unknown[stack] = left;
  }
  const rewarded = items.filter(
    ({ id, gives }) => gives && found.has(gives) && !found.has(id),
  );
  return rewarded.length
    ? resolveFound(items, [...found, ...rewarded.map(({ id }) => id)], entered)
    : { found, unknown, counts };
};

export const toggleFound = (
  items: Item[],
  item: Item,
  { found: marked, counts: entered }: Pick<Progress, "found" | "counts">,
) => {
  const { found, counts } = resolveFound(items, marked, entered);
  if (!found.has(item.id))
    return { found: [...marked, item.id], counts: entered };
  const linked = new Set([item]);
  for (const { id, gives, wish } of linked)
    for (const entry of items)
      if (
        found.has(entry.id) &&
        (entry.gives === id ||
          entry.id === gives ||
          (entry.id === wish && !entry.needs))
      )
        linked.add(entry);
  const dropped = [...linked];
  const full = dropped.flatMap(({ stack }) => {
    const same = items.filter((entry) => stack && entry.stack === stack);
    return stack && stack in counts && same.every(({ id }) => found.has(id))
      ? [{ stack, same }]
      : [];
  });
  const reopened = dropped.filter(
    ({ id, cat }) =>
      cat === "wish" &&
      id !== item.id &&
      (marked.includes(id) || dropped.some(({ wish }) => wish === id)),
  );
  const kept = [
    ...full.flatMap(({ same }) => same),
    ...items.filter(({ wish }) =>
      reopened.some(({ id, needs }) => id === wish && !needs),
    ),
  ];
  return {
    found: [...new Set([...marked, ...kept.map(({ id }) => id)])].filter(
      (id) => !dropped.some((entry) => entry.id === id),
    ),
    counts: {
      ...(reopened.some(({ needs }) => needs) ? counts : entered),
      ...Object.fromEntries(
        full.map(({ stack, same }) => [
          stack,
          Math.min(counts[stack]!, same.length - 1),
        ]),
      ),
    },
  };
};

const percentSteps: Partial<Record<Category, number>> = { mask: 1, spool: 1 };

export const gamePercent = (
  items: Item[],
  found: Set<string>,
  unknown: Record<string, number> = {},
) => {
  const sums = new Map<Category, number>();
  const left = { ...unknown };
  for (const item of items) {
    const counts =
      found.has(item.id) || (item.stack && (left[item.stack] ?? 0) > 0);
    if (!found.has(item.id) && item.stack && left[item.stack])
      left[item.stack]!--;
    if (counts) sums.set(item.cat, (sums.get(item.cat) ?? 0) + item.percent);
  }
  return [...sums].reduce(
    (total, [category, sum]) =>
      total + (percentSteps[category] ? Math.floor(sum) : sum),
    0,
  );
};

export const maxPercent = (
  items: Item[],
  act: number,
  found: Set<string>,
  unknown: Record<string, number>,
) => {
  const reachable = items.filter((item) => item.act <= act).map(({ id }) => id);
  return gamePercent(
    items,
    resolveFound(items, [...found, ...reachable], {}).found,
    unknown,
  );
};

const everything = new Set(items.map((item) => item.id));

export const completion = (
  counted: Item[],
  { found: marked, counts }: Pick<Progress, "found" | "counts">,
) => {
  const resolved = resolveFound(counted, marked, counts);
  const total = gamePercent(counted, everything);
  const percent = gamePercent(counted, resolved.found, resolved.unknown);
  return { ...resolved, total, percent, share: (percent / total) * 100 };
};

export const saveCompletion = (save: Save) =>
  completion(
    items.filter((item) => inGame(item, save)),
    progressOf(save),
  );

const isMarker = (value: MapMarker) =>
  typeof value?.id === "string" &&
  Number.isFinite(value.x) &&
  Number.isFinite(value.y) &&
  markerIcons.includes(value.icon) &&
  typeof value.note === "string";

export const parseProgress = (text: string, items: Item[]): Progress => {
  const file = JSON.parse(text);
  if (!Array.isArray(file?.found))
    throw new Error("This is not a progress file.");
  const known = new Set(items.map((item) => item.id));
  const stacks = new Set(items.map((item) => item.stack));
  return {
    found: file.found.filter((id: string) => known.has(id)),
    counts: Object.fromEntries(
      Object.entries(file.counts ?? {}).filter(
        (entry): entry is [string, number] =>
          stacks.has(entry[0]) && Number.isInteger(entry[1]),
      ),
    ),
    markers: Array.isArray(file.markers) ? file.markers.filter(isMarker) : [],
  };
};
