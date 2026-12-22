import { areaIds, areas } from "./areas.ts";
import { categories, categoryIds, type Item } from "./items.ts";

export interface Group {
  name: string;
  has: (item: Item) => boolean;
}

export const groupings = {
  area: areaIds.map((id): Group => ({
    name: areas[id].name,
    has: (item) => item.area === id,
  })),
  type: [
    { name: "Red Tools", has: (item: Item) => item.color === "red" },
    { name: "Blue Tools", has: (item: Item) => item.color === "blue" },
    { name: "Yellow Tools", has: (item: Item) => item.color === "yellow" },
    ...categoryIds
      .filter((id) => id !== "tool")
      .map((id): Group => ({
        name: categories[id].name,
        has: (item) => item.cat === id,
      })),
  ],
};

export type Grouping = keyof typeof groupings;
