export interface Point {
  x: number;
  y: number;
}

export const markerScale = (zoom: number) => {
  const near = Math.max(zoom, 0.7);
  return Math.min(40, 8 + near * 34) / 40 / near;
};

export const labelScale = (zoom: number) =>
  Math.min(1.25, 0.6 + zoom * 0.5) / zoom;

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
