export interface Tendril {
  x: number;
  length: number;
  width: number;
  lean: number;
  hook: number;
  wave: number;
  period: number;
}

const steps = 48;

const ease = (from: number, to: number, value: number) => {
  const part = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return part * part * (3 - 2 * part);
};

const lash = (phase: number) =>
  ease(0.62, 0.8, phase) * -0.7 +
  ease(0.8, 0.84, phase) * 1.9 -
  ease(0.84, 1, phase) * 1.2;

export const tendrilPath = (
  { x, length, width, lean, hook, wave, period }: Tendril,
  time: number,
  grown: number,
) => {
  const side = Math.sign(hook);
  const outer: string[] = [];
  const inner: string[] = [];
  let px = x;
  let py = 49;

  for (let step = 0; step <= steps; step++) {
    const s = step / steps;
    const phase = (((time - s * 0.22) / period + x * 0.37) % 1) + 1;
    const angle =
      lean +
      hook * s ** 2.4 +
      side * lash(phase % 1) * s +
      wave * s * Math.sin(5.5 * s - time * 1.9 + x);
    const barb = s > 0.4 && s < 0.88 ? (((s - 0.4) % 0.16) / 0.16) ** 2 : 0;
    const half = (width * (1 - s) ** 0.75 * (1 + 0.25 * Math.sin(s * 3))) / 2;
    const out = side * (half + barb * width * 0.36);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    outer.push(`${(px - out * cos).toFixed(2)} ${(py - out * sin).toFixed(2)}`);
    inner.push(
      `${(px + side * half * cos).toFixed(2)} ${(py + side * half * sin).toFixed(2)}`,
    );
    px += (sin * length * grown) / steps;
    py -= (cos * length * grown) / steps;
  }

  return `M${outer.join("L")}L${inner.reverse().join("L")}Z`;
};
