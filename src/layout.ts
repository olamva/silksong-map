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

export interface Frame extends Point {
  k: number;
}

export const startOf = (width: number, height: number): Frame => {
  const k = width > height ? width / 2620 : height / 1950;
  return {
    k,
    x: width / 2 - k * (width < 600 ? 850 : 1290),
    y: height / 2 - k * 930,
  };
};

export const frameOf = (
  spots: Point[],
  width: number,
  height: number,
): Frame => {
  const xs = spots.map(({ x }) => x);
  const ys = spots.map(({ y }) => y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const k = Math.min(
    width / (right - left + 200),
    height / (bottom - top + 200),
    1.5,
  );
  return {
    k,
    x: width / 2 - (k * (left + right)) / 2,
    y: height / 2 - (k * (top + bottom)) / 2,
  };
};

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
