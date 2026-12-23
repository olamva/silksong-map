import type { Item } from "./items.ts";

export interface Placement {
  x: number;
  y: number;
  column: number;
  row: number;
}

const sameSpot = 9;

export const placeMarkers = (items: Item[]) => {
  const groups: Item[][] = [];
  for (const item of items) {
    const group = groups.find(
      ([first]) => Math.hypot(first!.x - item.x, first!.y - item.y) < sameSpot,
    );
    if (group) group.push(item);
    else groups.push([item]);
  }
  return new Map<string, Placement>(
    groups.flatMap((group) => {
      const columns = Math.ceil(Math.sqrt(group.length));
      const rows = Math.ceil(group.length / columns);
      return group.map((item, index) => [
        item.id,
        {
          x: group[0]!.x,
          y: group[0]!.y,
          column: (index % columns) - (columns - 1) / 2,
          row: Math.floor(index / columns) - (rows - 1) / 2,
        },
      ]);
    }),
  );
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
