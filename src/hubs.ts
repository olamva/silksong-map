import type { Item } from "./items.ts";
import type { Point } from "./layout.ts";

const places: [string, string, number, number][] = [
  ["Wishwall", "wishes-wayfarer", 1103, 1152.2],
  ["Wishwall", "wishes-wayfarer", 1597.4, 466.5],
  ["Wishwall", "wishes-wayfarer", 627.4, 1383.1],
  ["Wishwall", "wishes-wayfarer", 2320.8, 811.3],
  ["Tipp and Pill", "wishes-delivery", 1099.2, 1139.9],
  ["Saltservant Scratch", "wishes-catch", 2802, 1368.5],
  ["Halfway Home", "wishes-learn", 1529.9, 1076.3],
  ["Alchemist Zylotol", "wishes-gather", 304, 1202.2],
  ["Greyroot", "wishes-gather", 829.5, 1110.2],
  ["Eva", "arts-sylphsong", 765.8, 1508.4],
  ["Shakra", "pins-shop", 707.5, 1299],
  ["Frey", "pins-shop", 1108.1, 1150.7],
  ["Jubilana", "pins-shop", 1603, 464.6],
  ["Twelfth Architect", "pins-shop", 1375.7, 768.8],
  ["Grindle", "pins-shop", 395.8, 822],
  ["Pebb", "pins-shop", 619.9, 1381.4],
  ["Forge Daughter", "pins-shop", 1438.9, 1425.7],
  ["Mort", "pins-shop", 1848.6, 1295.3],
  ["Mottled Skarr", "pins-shop", 1436.2, 1216.1],
  ["Squill", "pins-shop", 2329.6, 809.6],
];

export interface Hub extends Point {
  id: string;
  name: string;
  icon: string;
  items: Item[];
}

export const sameSpot = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

export const fillHubs = (items: Item[]): Hub[] =>
  places
    .map(([name, icon, x, y]) => ({
      id: `hub-${x}-${y}`,
      name,
      icon,
      x,
      y,
      items: items.filter((item) => sameSpot(item, { x, y })),
    }))
    .filter((hub) => hub.items.length > 1)
    .map((hub) => ({
      ...hub,
      items: hub.items.filter(
        ({ id }) => !hub.items.some(({ gives }) => gives === id),
      ),
    }));
