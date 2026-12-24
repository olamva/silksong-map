import { type AreaId, areaIds, areas } from "./areas.ts";
import { categories, type Category, categoryIds, type Item } from "./items.ts";

export type Tab = "type" | "area";
export type Group = Category | AreaId | "marker";
export type Place = Tab | Group;

export interface Section {
  name: string;
  icon?: string;
  items: Item[];
}

const colors = { red: "Red Tools", blue: "Blue Tools", yellow: "Yellow Tools" };

export const isTab = (place: Place): place is Tab =>
  place === "type" || place === "area";

export const isArea = (place: string): place is AreaId =>
  Object.hasOwn(areas, place);

export const tabOf = (place: Place): Tab =>
  place === "area" || isArea(place) ? "area" : "type";

export const isPlace = (place: string): place is Place =>
  ["type", "area", "marker"].includes(place) ||
  isArea(place) ||
  Object.hasOwn(categories, place);

export const groupName = (group: Group) => {
  if (group === "marker") return "My markers";
  return isArea(group) ? areas[group].name : categories[group].name;
};

export const inPlace = ({ cat, area }: Item, place: Place) =>
  isTab(place) || cat === place || area === place;

export const groupsOf = (tab: Tab) => (tab === "type" ? categoryIds : areaIds);

export const sectionsOf = (items: Item[], place: Place): Section[] => {
  if (isArea(place)) return [{ name: "", items }];
  const sections: Section[] =
    place === "tool"
      ? Object.entries(colors).map(([color, name]) => ({
          name,
          icon: `slots-${color}`,
          items: items.filter((item) => item.color === color),
        }))
      : areaIds.map((id) => ({
          name: areas[id].name,
          items: items.filter((item) => item.area === id),
        }));
  return sections.filter((section) => section.items.length);
};
