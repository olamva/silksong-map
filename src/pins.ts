import data from "./pins.json" with { type: "json" };

export const layers = {
  bench: "Benches",
  bellway: "Bellways",
  ventrica: "Ventricas",
  seaswimmer: "Seaswimmers",
  shop: "Shops",
};

export type Layer = keyof typeof layers;

export const layerIds = Object.keys(layers) as Layer[];

export const pins = data as [Layer, number, number, string?][];
