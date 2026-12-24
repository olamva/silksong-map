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

export const sheets = {
  land: { left: 0, tile: 867, columns: 3 },
  sea: { left: 1953, tile: 788, columns: 2 },
};

export type Sheet = keyof typeof sheets;

export const tileHeight = 1950 / 2;

export const landWidth = sheets.land.tile * sheets.land.columns;

export interface View {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export const visibleTiles = (view: View) =>
  (Object.keys(sheets) as Sheet[]).flatMap((sheet) => {
    const { left, tile, columns } = sheets[sheet];
    return Array.from({ length: columns * 2 }, (_, index) => ({
      sheet,
      column: index % columns,
      row: Math.floor(index / columns),
    })).filter(
      ({ column, row }) =>
        left + column * tile < view.right &&
        left + (column + 1) * tile > view.left &&
        row * tileHeight < view.bottom &&
        (row + 1) * tileHeight > view.top,
    );
  });
