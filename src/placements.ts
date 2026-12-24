import { fillHubs, sameSpot } from "./hubs.ts";
import { items } from "./items.ts";
import type { Point } from "./layout.ts";
import { pins } from "./pins.ts";

export const clearZoom = 3;

const hubs = fillHubs(items);
const hubAt = (spot: Point) => hubs.find((hub) => sameSpot(hub, spot));

export const pinId = ([layer, x, y]: (typeof pins)[number]) =>
  `${layer}-${x}-${y}`;

export const pinSpots = pins.map((pin) => {
  const [layer, x, y, area, act, name] = pin;
  return { id: pinId(pin), layer, x, y, area, act, name };
});

export const spots = [
  ...hubs.map(({ id, x, y }) => ({ id, x, y, size: 40 })),
  ...items
    .filter((item) => !hubAt(item))
    .map(({ id, x, y }) => ({ id, x, y, size: 40 })),
  ...pins
    .filter(([layer, x, y]) => layer !== "shop" || !hubAt({ x, y }))
    .map((pin) => ({ id: pinId(pin), x: pin[1], y: pin[2], size: 28 })),
];

const spread = () => {
  const placed = spots.map((spot) => ({ ...spot }));
  for (let pass = 0, moved = true; moved && pass < 200; pass++) {
    moved = false;
    placed.forEach((a, index) => {
      for (const b of placed.slice(0, index)) {
        const gap = (a.size + b.size + 2) / 2 / clearZoom;
        const x = gap - Math.abs(a.x - b.x);
        const y = gap - Math.abs(a.y - b.y);
        if (x < 0.01 || y < 0.01) continue;
        const axis = x < y ? "x" : "y";
        const push = (Math.min(x, y) / 2) * (a[axis] < b[axis] ? -1 : 1);
        a[axis] += push;
        b[axis] -= push;
        moved = true;
      }
    });
  }
  return new Map(placed.map(({ id, x, y }) => [id, { x, y }]));
};

const places = spread();

export const placeOf = (id: string, spot: Point): Point =>
  places.get(id) ?? places.get(hubAt(spot)?.id ?? "") ?? spot;
