import type { AreaId } from "./areas.ts";
import data from "./pins.json" with { type: "json" };

export const layers = {
  bench: "Benches",
  bellway: "Bellways",
  ventrica: "Ventricas",
  seaswimmer: "Seaswimmers",
  shop: "Shops",
};

export type Layer = keyof typeof layers;

export const mapLayers = {
  found: "Found items",
  marker: "My markers",
  ...layers,
};

export type MapLayer = keyof typeof mapLayers;

export const pins = data as [
  layer: Layer,
  x: number,
  y: number,
  area: AreaId,
  act: number,
  name?: string,
][];
