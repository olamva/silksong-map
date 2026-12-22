import type { AreaId } from "./areas.ts";
import type { Category, Item } from "./items.ts";

export type Status = "all" | "missing" | "found";
export type Content = "all" | "base" | "dlc";

export interface Filters {
  status: Status;
  content: Content;
  acts: number[];
  categories: Category[];
  area: AreaId | "";
  steel: boolean;
}

export const noFilters: Filters = {
  status: "all",
  content: "all",
  acts: [],
  categories: [],
  area: "",
  steel: false,
};

export const inGame = (
  item: Item,
  { content, steel }: Pick<Filters, "content" | "steel">,
) =>
  (steel || !item.steel) &&
  (content === "all" || (content === "dlc") === !!item.dlc);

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
  (!filters.area || filters.area === item.area) &&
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

export const parseProgress = (text: string, items: Item[]) => {
  const known = new Set(items.map((item) => item.id));
  const found: unknown = JSON.parse(text)?.found;
  if (!Array.isArray(found)) throw new Error("This is not a progress file.");
  return found.filter((id): id is string => known.has(id));
};
