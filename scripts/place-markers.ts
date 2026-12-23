import { writeFileSync } from "node:fs";
import { areaIds, areas } from "../src/areas.ts";
import { fillHubs, sameSpot } from "../src/hubs.ts";
import { items } from "../src/items.ts";
import { markerScale } from "../src/layout.ts";
import { pins } from "../src/pins.ts";
import { pinId } from "../src/placements.ts";

interface Box {
  id: string;
  spotX: number;
  spotY: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

const box = (
  id: string,
  { x, y }: { x: number; y: number },
  width: number,
  height = width,
): Box => ({ id, spotX: x, spotY: y, x, y, width, height });

const apart = (distance: number, spotDistance: number, size: number) =>
  Math.abs(distance) >= size - 0.001 && distance * spotDistance >= 0;

const clear = (a: Box, b: Box) =>
  apart(a.x - b.x, a.spotX - b.spotX, (a.width + b.width) / 2) ||
  apart(a.y - b.y, a.spotY - b.spotY, (a.height + b.height) / 2);

const nearestFree = (target: Box, others: Box[]) => {
  const distance = ({ x, y }: Box) => Math.hypot(x - target.x, y - target.y);
  const taken = others.toSorted((a, b) => distance(a) - distance(b));
  const along = (axis: "x" | "y", size: "width" | "height") =>
    [
      target[axis],
      ...taken.flatMap((other) => {
        const gap = (target[size] + other[size]) / 2;
        return [other[axis] - gap, other[axis] + gap];
      }),
    ].toSorted(
      (a, b) => Math.abs(a - target[axis]) - Math.abs(b - target[axis]),
    );
  const ys = along("y", "height");
  let nearest: Box | null = null;
  let shortest = Infinity;
  for (const x of along("x", "width")) {
    if (Math.abs(x - target.x) >= shortest) break;
    for (const y of ys) {
      const option = { ...target, x, y };
      if (distance(option) >= shortest) break;
      if (!taken.every((other) => clear(option, other))) continue;
      nearest = option;
      shortest = distance(option);
    }
  }
  return nearest;
};

const hubs = fillHubs(items);
const inHub = (spot: { x: number; y: number }) =>
  hubs.some((hub) => sameSpot(hub, spot));
const maxScale = markerScale(0);
const names = areaIds.map((id) =>
  box(id, areas[id], areas[id].name.length * 12, 28),
);
let order = [
  ...hubs.map((hub) => box(hub.id, hub, 44 * maxScale)),
  ...pins
    .filter(([layer, x, y]) => layer !== "shop" || !inHub({ x, y }))
    .map((pin) => box(pinId(pin), { x: pin[1], y: pin[2] }, 30 * maxScale)),
  ...items
    .filter((item) => !inHub(item))
    .map((item) => box(item.id, item, 42 * maxScale)),
];

const drift = ({ x, y, spotX, spotY }: Box) => Math.hypot(x - spotX, y - spotY);

const settle = (placed: Box[]) => {
  for (let pass = 0; pass < 6; pass++)
    for (const next of placed.toSorted((a, b) => drift(b) - drift(a))) {
      const others = placed.filter(({ id }) => id !== next.id);
      const { x, y } = nearestFree({ ...next, x: next.spotX, y: next.spotY }, [
        ...names,
        ...others,
      ])!;
      Object.assign(next, { x, y });
    }
  return placed;
};

const solve = () => {
  for (let round = 1; round <= 200; round++) {
    const placed: Box[] = [];
    const stuck = order.find((next) => {
      const free = nearestFree(next, [...names, ...placed]);
      if (free) placed.push(free);
      return !free;
    });
    if (!stuck) return settle(placed);
    console.log(`round ${round}: no space for ${stuck.id}`);
    order = [stuck, ...order.filter((next) => next !== stuck)];
  }
  throw new Error("No layout found");
};

const placed = solve();
const moved = placed.map(drift).toSorted((a, b) => a - b);
console.log(
  `median ${moved[moved.length >> 1]!.toFixed()} p90 ${moved[Math.floor(moved.length * 0.9)]!.toFixed()} max ${moved.at(-1)!.toFixed()}`,
);
writeFileSync(
  "src/placements.json",
  JSON.stringify(
    Object.fromEntries(
      placed
        .map(({ id, x, y, spotX, spotY }) => [
          id,
          [
            +((x - spotX) / maxScale).toFixed(2),
            +((y - spotY) / maxScale).toFixed(2),
          ],
        ])
        .toSorted(([a], [b]) => (a! < b! ? -1 : 1)),
    ),
  ),
);
