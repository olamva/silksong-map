export type ShadeKind = "knight" | "crown" | "cap" | "ram";

type Track = [time: number, value: number][];

const rise: Track = [
  [0, 0],
  [0.35, 0.5],
  [1, 0.52],
  [1.2, 0.76],
  [2.3, 0.74],
  [2.5, 1.06],
  [2.7, 0.97],
  [2.9, 1],
  [6.2, 1],
  [6.45, 1.04],
  [6.8, 0.6],
  [7.1, 0],
];

const stretch: Track = [
  [2.3, 1],
  [2.42, 1.1],
  [2.62, 0.94],
  [2.8, 1],
  [6.45, 1],
  [6.75, 1.08],
];

const tilt: Track = [
  [1.2, 0],
  [1.4, -5],
  [1.8, -5],
  [1.95, 6],
  [2.3, 6],
  [2.5, 0],
  [3.2, 0],
  [3.4, -8],
  [4.1, -7],
  [4.4, 0],
  [4.7, 5],
  [6.2, 4],
  [6.8, -5],
];

const gazeX: Track = [
  [1.4, 0],
  [1.45, -1.1],
  [1.8, -1.1],
  [1.85, 1.1],
  [2.2, 1.1],
  [2.3, 0],
  [3.3, 0],
  [3.35, -1.1],
  [4.1, -1.1],
  [4.15, 0],
];

const gazeY: Track = [
  [4.6, 0],
  [4.7, -1.6],
  [6.1, -1.6],
  [6.2, 0.6],
];

const open: Track = [
  [1.1, 0],
  [1.25, 1],
  [2.3, 1],
  [2.35, 0.1],
  [2.45, 1],
  [4.15, 1],
  [4.2, 0.1],
  [4.35, 1],
  [5.5, 1],
  [5.55, 0.1],
  [5.65, 1],
  [6.4, 1],
  [6.6, 0.2],
];

const at = (track: Track, time: number) => {
  const next = track.findIndex(([start]) => start > time);
  if (next === 0) return track[0][1];
  if (next < 0) return track[track.length - 1][1];
  const [from, a] = track[next - 1];
  const [to, b] = track[next];
  const part = (time - from) / (to - from);
  return a + (b - a) * part * part * (3 - 2 * part);
};

export const shadePose = (time: number) => ({
  sink:
    (1 - at(rise, time)) * 30 +
    0.4 * Math.sin(time * 1.7) +
    0.3 * Math.sin(time * 2.9),
  stretch: at(stretch, time),
  tilt: at(tilt, time) + 1.2 * Math.sin(time * 2.3),
  gazeX: at(gazeX, time),
  gazeY: at(gazeY, time),
  open: at(open, time),
  flutter: Math.sin(time * 5) * 0.8 + Math.sin(time * 8.3) * 0.5,
});

export const shadeVisit = (now: number, delay: number) => {
  const time = (now - delay) % 60;
  return now >= delay && time < 10 ? time : null;
};
