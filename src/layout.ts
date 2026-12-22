import { type AreaId, areaIds, areas } from "./areas.ts";
import type { Item } from "./items.ts";

export interface Point {
  x: number;
  y: number;
}

export const markerRadius = 14;
const spacing = 33;

const jitter = (seed: number) => {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
};

export const center = (id: AreaId): Point => {
  const [x, y, width, height] = areas[id].box;
  return { x: x + width / 2, y: y + height / 2 };
};

const slots = (id: AreaId): Point[] => {
  const [x, y, width, height] = areas[id].box;
  const columns = Math.floor((width - 56) / spacing) + 1;
  const rows = Math.floor((height - 72) / spacing) + 1;
  const left = x + (width - (columns - 1) * spacing) / 2;
  const top = y + 48 + (height - 72 - (rows - 1) * spacing) / 2;
  return Array.from({ length: columns * rows }, (_, index) => ({
    x: left + (index % columns) * spacing,
    y: top + Math.floor(index / columns) * spacing,
  }));
};

const target = (id: AreaId, side: string): Point => {
  const [x, y, width, height] = areas[id].box;
  const across = side.includes("w") ? 0 : side.includes("e") ? 1 : 0.5;
  const down = side.includes("n") ? 0 : side.includes("s") ? 1 : 0.5;
  return { x: x + width * across, y: y + 40 + (height - 40) * down };
};

export const placeMarkers = (items: Item[]) => {
  const free = Object.fromEntries(areaIds.map((id) => [id, slots(id)]));
  const positions = new Map<string, Point>();
  for (const item of items.toSorted(
    (a, b) => b.side.length - a.side.length || a.side.localeCompare(b.side),
  )) {
    const goal = target(item.area, item.side);
    const distance = (point: Point) =>
      Math.hypot(point.x - goal.x, point.y - goal.y);
    const [slot] = free[item.area]!.sort((a, b) => distance(a) - distance(b));
    if (!slot) throw new Error(`No free slot in ${item.area}.`);
    free[item.area]!.shift();
    positions.set(item.id, slot);
  }
  return positions;
};

export const outline = (id: AreaId) => {
  const [x, y, width, height] = areas[id].box;
  const seed = areaIds.indexOf(id) * 97 + 1;
  const count = Math.round((width + height) / 17);
  const points = Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    const inset = 1 - jitter(seed + index) * 0.055;
    const round = (value: number) =>
      Math.sign(value) * Math.abs(value) ** 0.32 * inset;
    return {
      x: x + (width / 2) * (1 + round(Math.cos(angle))),
      y: y + (height / 2) * (1 + round(Math.sin(angle))),
    };
  });
  const middle = (index: number) => {
    const a = points[index % count]!;
    const b = points[(index + 1) % count]!;
    return `${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}`;
  };
  return `M${middle(0)}${points
    .map((_, index) => {
      const next = points[(index + 1) % count]!;
      return `Q${next.x.toFixed(1)} ${next.y.toFixed(1)} ${middle(index + 1)}`;
    })
    .join("")}Z`;
};
