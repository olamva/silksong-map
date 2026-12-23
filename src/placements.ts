import data from "./placements.json" with { type: "json" };
import { fillHubs, sameSpot } from "./hubs.ts";
import { items } from "./items.ts";
import type { Point } from "./layout.ts";
import type { pins } from "./pins.ts";

const offsets = data as unknown as Record<string, [number, number]>;
const hubs = fillHubs(items);

export const pinId = ([layer, x, y]: (typeof pins)[number]) =>
  `${layer}-${x}-${y}`;

export const offsetOf = (id: string, spot: Point) =>
  offsets[id] ??
  offsets[hubs.find((hub) => sameSpot(hub, spot))?.id ?? ""] ?? [0, 0];
