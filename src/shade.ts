export type ShadeKind = "knight" | "crown" | "cap" | "ram";

type Track = [time: number, value: number][];

const rise: Track = [
  [0, 0],
  [0.35, 0.5],
  [1, 0.52],
  [1.2, 0.76],
  [2.3, 0.76],
  [2.8, 1],
  [6.3, 1],
  [7.5, 0],
];

const tilt: Track = [
  [3.2, 0],
  [3.5, -6],
  [4.1, -6],
  [4.6, 0],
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
  [5.7, -1.6],
  [5.9, 0],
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
  [6.7, 1],
  [7, 0],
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
  sink: (1 - at(rise, time)) * 30 + 0.4 * Math.sin(time * 1.7),
  tilt: at(tilt, time),
  gazeX: at(gazeX, time),
  gazeY: at(gazeY, time),
  open: at(open, time),
  flutter: 0.5 * Math.sin(time * 1.6),
});

export const shadeVisit = (now: number, delay: number) => {
  const time = (now - delay) % 60;
  return now >= delay && time < 10 ? time : null;
};
