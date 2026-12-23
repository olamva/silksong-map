import { areaIds, areas } from "./areas.ts";

export interface Point {
  x: number;
  y: number;
}

export interface Box extends Point {
  width: number;
  height: number;
}

export const overlaps = (a: Box, b: Box) =>
  Math.abs(a.x - b.x) < (a.width + b.width) / 2 - 0.001 &&
  Math.abs(a.y - b.y) < (a.height + b.height) / 2 - 0.001;

const nearestFree = (box: Box, others: Box[]) => {
  const taken = others
    .map((other) => ({
      other,
      distance: Math.hypot(other.x - box.x, other.y - box.y),
    }))
    .sort((a, b) => a.distance - b.distance)
    .map(({ other }) => other);
  let nearest = box;
  let shortest = Infinity;
  const consider = (x: number, y: number) => {
    const distance = Math.hypot(x - box.x, y - box.y);
    if (distance >= shortest) return;
    const option = { ...box, x, y };
    if (taken.some((other) => overlaps(option, other))) return;
    nearest = option;
    shortest = distance;
  };
  consider(box.x, box.y);
  for (const other of taken) {
    const width = (box.width + other.width) / 2;
    const height = (box.height + other.height) / 2;
    for (const side of [-1, 1]) {
      consider(other.x + side * width, box.y);
      consider(other.x + side * width, other.y);
      consider(box.x, other.y + side * height);
      consider(other.x, other.y + side * height);
    }
  }
  return nearest;
};

const spread = (boxes: Box[], fixed: Box[]) => {
  const taken = [...fixed];
  return boxes.map((box) => {
    const free = nearestFree(box, taken);
    taken.push(free);
    return free;
  });
};

export const markerScale = (zoom: number, smallest: number) => {
  const near = Math.max(zoom, 0.7);
  return Math.min(40, smallest + near * 34) / 40 / near;
};

export const labelScale = (zoom: number) =>
  Math.min(1.25, 0.6 + zoom * 0.5) / zoom;

export const placeMarkers = (
  pins: Point[],
  hubs: Point[],
  items: Point[],
  zoom: number,
  smallest: number,
) => {
  const label = labelScale(zoom);
  const marker = markerScale(zoom, smallest) * 42;
  const square = (size: number) => (point: Point) => ({
    x: point.x,
    y: point.y,
    width: size,
    height: size,
  });
  const labels = areaIds.map((id) => ({
    x: areas[id].x,
    y: areas[id].y,
    width: areas[id].name.length * 10 * label,
    height: 24 * label,
  }));
  const placed = spread(
    [
      ...pins.map(square(marker * 0.7)),
      ...hubs.map(square(marker * 1.2)),
      ...items.map(square(marker)),
    ],
    labels,
  );
  const loose = pins.length + hubs.length;
  return {
    labels,
    pins: placed.slice(0, pins.length),
    hubs: placed.slice(pins.length, loose),
    items: placed.slice(loose),
  };
};

export const tile = { width: 883, height: 1950 / 2, columns: 4, rows: 2 };

export interface View {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export const visibleTiles = (view: View) =>
  Array.from({ length: tile.columns * tile.rows }, (_, index) => ({
    column: index % tile.columns,
    row: Math.floor(index / tile.columns),
  })).filter(
    ({ column, row }) =>
      column * tile.width < view.right &&
      (column + 1) * tile.width > view.left &&
      row * tile.height < view.bottom &&
      (row + 1) * tile.height > view.top,
  );
