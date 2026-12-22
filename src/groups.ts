import { areaIds, areas } from "./areas.ts";
import { categories, categoryIds, type Item } from "./items.ts";

export interface Group {
  name: string;
  icon?: string;
  has: (item: Item) => boolean;
}

export type Grouping = "area" | "type";

export const groupings: Record<Grouping, Group[]> = {
  area: areaIds.map((id): Group => ({
    name: areas[id].name,
    has: (item) => item.area === id,
  })),
  type: [
    {
      name: "Red Tools",
      icon: "slots-red",
      has: (item: Item) => item.color === "red",
    },
    {
      name: "Blue Tools",
      icon: "slots-blue",
      has: (item: Item) => item.color === "blue",
    },
    {
      name: "Yellow Tools",
      icon: "slots-yellow",
      has: (item: Item) => item.color === "yellow",
    },
    ...categoryIds
      .filter((id) => id !== "tool")
      .map((id): Group => ({
        name: categories[id].name,
        has: (item) => item.cat === id,
      })),
  ],
};
