import type { AreaId } from "./areas.ts";
import { type Category, type Item, items } from "./items.ts";
import type { Save } from "./saves.ts";

export type Status = "all" | "missing" | "found";

export interface Filters {
  status: Status;
  dlc: boolean;
  acts: number[];
  categories: Category[];
  area: AreaId | "sea" | "";
  steel: boolean;
}

export const noFilters: Filters = {
  status: "all",
  dlc: true,
  acts: [],
  categories: [],
  area: "",
  steel: false,
};

export const inGame = (
  item: Item,
  { dlc, steel }: Pick<Filters, "dlc" | "steel">,
) => (steel || !item.steel) && (dlc || !item.dlc);

export const matches = (
  item: Item,
  filters: Filters,
  found: Set<string>,
  search: string,
) =>
  inGame(item, filters) &&
  (filters.status === "all" ||
    (filters.status === "found") === found.has(item.id)) &&
  (!filters.acts.length || filters.acts.includes(item.act)) &&
  (!filters.categories.length || filters.categories.includes(item.cat)) &&
  (!filters.area ||
    (filters.area === "sea" ? !!item.dlc : filters.area === item.area)) &&
  `${item.name} ${item.place ?? ""} ${item.area.replaceAll("-", " ")} ${item.hint}`
    .toLowerCase()
    .includes(search.trim().toLowerCase());

const percentSteps: Partial<Record<Category, number>> = { mask: 1, spool: 1 };

export const gamePercent = (items: Item[]) => {
  const sums = new Map<Category, number>();
  for (const item of items)
    sums.set(item.cat, (sums.get(item.cat) ?? 0) + item.percent);
  return [...sums].reduce(
    (total, [category, sum]) =>
      total + (percentSteps[category] ? Math.floor(sum) : sum),
    0,
  );
};

export const savePercent = (save: Save) =>
  gamePercent(
    items.filter((item) => inGame(item, save) && save.marks[item.id]?.found),
  );

export const parseProgress = (text: string, items: Item[]) => {
  const known = new Set(items.map((item) => item.id));
  const found: unknown = JSON.parse(text)?.found;
  if (!Array.isArray(found)) throw new Error("This is not a progress file.");
  return found.filter((id): id is string => known.has(id));
};
