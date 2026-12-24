import { useEffect, useState } from "react";
import { type ShadeKind, shadePose, shadeVisit } from "../shade.ts";
import { type Tendril, tendrilPath } from "../tendril.ts";

const slate =
  "M272 0H183Q190 7 184 13Q191 20 185 26Q191 34 184 40Q188 44 183 48H272Z";

const tendril = (
  x: number,
  length: number,
  width: number,
  lean: number,
  hook: number,
  wave: number,
  period: number,
): Tendril => ({ x, length, width, lean, hook, wave, period });

const tendrils = [
  tendril(191, 38, 4.8, 0.1, -2.7, 0.3, 5.3),
  tendril(196, 25, 3.6, 0.1, 2.7, 0.35, 4.1),
  tendril(202, 31, 1.7, -0.2, 0.9, 0.9, 6.7),
  tendril(207, 15, 2.6, -0.3, -2.2, 0.3, 3.7),
  tendril(247, 16, 2.6, 0.4, 2.2, 0.3, 3.9),
  tendril(253, 32, 1.7, 0.1, -0.9, 0.9, 7.3),
  tendril(257, 27, 3.8, -0.1, -2.8, 0.35, 4.7),
  tendril(264, 38, 5, -0.35, 2.8, 0.3, 5.9),
];

const threads = [
  { x: 190, length: 9 },
  { x: 195, length: 15 },
  { x: 213, length: 8 },
  { x: 217, length: 12 },
  { x: 241, length: 11 },
  { x: 246, length: 7 },
  { x: 268, length: 12 },
];

const drops = [
  { x: 199, r: 1.3 },
  { x: 209, r: 0.9 },
  { x: 222, r: 1 },
  { x: 249, r: 1.5 },
  { x: 268, r: 1.1 },
];

const heads: Record<ShadeKind, string> = {
  knight:
    "M0 7C-4.8 7 -7 4 -7 0.2C-7 -2.6 -6.4 -4.4 -5.6 -5.4C-7.2 -8.4 -7.2 -12.6 -4.9 -15.2Q-4 -15.8 -3.5 -14.9L-4 -13.4Q-3.2 -13.3 -3.3 -12.5Q-4.6 -9.6 -2.8 -6.2Q0 -6.9 2.8 -6.2Q4.6 -9.6 3.3 -12.5Q3.2 -13.3 4 -13.4L3.5 -14.9Q4 -15.8 4.9 -15.2C7.2 -12.6 7.2 -8.4 5.6 -5.4C6.4 -4.4 7 -2.6 7 0.2C7 4 4.8 7 0 7Z",
  crown:
    "M0 7C-4.6 7 -6.4 4.4 -6.6 1C-8.8 0 -9.8 -2.6 -9 -6Q-8 -3.8 -6.6 -4Q-6.8 -8.6 -3.4 -11Q-4 -6.6 -1.6 -5.6Q0 -5.2 1.6 -5.6Q4 -6.6 3.4 -11Q6.8 -8.6 6.6 -4Q8 -3.8 9 -6C9.8 -2.6 8.8 0 6.6 1C6.4 4.4 4.6 7 0 7Z",
  cap: "M0 7C-4 7 -5.8 4.6 -6 1.2Q-6.4 0.2 -7 1.2Q-7.2 2.4 -8 2.8C-10.2 1.8 -10.4 -1.6 -8.6 -4C-6.2 -7 -3 -7.8 0 -7.8C3 -7.8 6.2 -7 8.6 -4C10.4 -1.6 10.2 1.8 8 2.8Q7.2 2.4 7 1.2Q6.4 0.2 6 1.2C5.8 4.6 4 7 0 7Z",
  ram: "M0 7C-4.4 7 -6 4.4 -6.2 1C-7.8 -1 -8 -4.4 -6.2 -7Q-4.8 -9 -5.8 -12Q-2.6 -9.8 -3.6 -6.8Q-4.4 -4.8 -2.6 -4Q0 -3.4 2.6 -4Q4.4 -4.8 3.6 -6.8Q2.6 -9.8 5.8 -12Q4.8 -9 6.2 -7C8 -4.4 7.8 -1 6.2 1C6 4.4 4.4 7 0 7Z",
};

interface ShadeProps {
  kind: ShadeKind;
  x: number;
  y: number;
  scale?: number;
  fill?: string;
  rim?: string;
  time: number;
}

const Shade = ({
  kind,
  x,
  y,
  scale = 1,
  fill = "#000",
  rim,
  time,
}: ShadeProps) => {
  const { sink, stretch, tilt, gazeX, gazeY, open, flutter } = shadePose(time);
  const outline = { stroke: rim, strokeWidth: 0.7, paintOrder: "stroke" };

  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale}) translate(0 ${sink}) scale(${2 - stretch} ${stretch})`}
      fill={fill}
    >
      <path
        {...outline}
        d={`M-2.6 4C-3 8 -4.6 9.6 ${-9 - flutter} ${9 + flutter * 2}Q-7 ${11 + flutter} -5.4 12L-7 40H7L5.4 12Q7 ${11 - flutter} ${9 - flutter} ${9 - flutter * 2}C4.6 9.6 3 8 2.6 4Z`}
      />
      <g transform={`rotate(${tilt} 0 6)`}>
        <path {...outline} d={heads[kind]} />
        <g fill="#fff">
          {[-3.1, 3.1].map((side) => (
            <ellipse
              key={side}
              cx={side + gazeX}
              cy={1 + gazeY}
              rx="2"
              ry={2.6 * open}
            />
          ))}
        </g>
      </g>
    </g>
  );
};

const useClock = (running: boolean) => {
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!running || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const start = performance.now();
    const timer = setInterval(
      () => setNow((performance.now() - start) / 1000),
      1000 / 15,
    );
    return () => clearInterval(timer);
  }, [running]);

  return now;
};

export const Void = ({ active }: { active: boolean }) => {
  const now = useClock(active);
  const [delay] = useState(() => 1 + Math.random() * 60);
  const visit = shadeVisit(now, delay);

  return (
    <>
      <clipPath id="void">
        <path d={slate} />
      </clipPath>
      <g clipPath="url(#void)">
        <path fill="#3c424c" d={slate} />
        <ellipse cx="232" cy="46" rx="48" ry="28" fill="#4d545f" />
        <ellipse cx="236" cy="46" rx="36" ry="16" fill="#68707b" />
        {threads.map(({ x, length }, index) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path
              className="thread"
              d={`M-1 0L0 ${length}L1 0Z`}
              style={{ animationDelay: `${index * -1.3}s` }}
            />
          </g>
        ))}
        {visit !== null && (
          <>
            <Shade
              kind="crown"
              x={215}
              y={39}
              scale={0.42}
              fill="#1d2025"
              time={visit - 0.9}
            />
            <Shade
              kind="cap"
              x={229}
              y={40.5}
              scale={0.3}
              fill="#2b2f37"
              time={(visit - 2) * 1.15}
            />
            <Shade
              kind="ram"
              x={240}
              y={39.5}
              scale={0.36}
              fill="#1d2025"
              time={(visit - 1.4) * 0.95}
            />
          </>
        )}
      </g>
      <g
        className="transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{
          transform: `scaleY(${active ? 1 : 0})`,
          transformOrigin: "0 49px",
        }}
      >
        {tendrils.map((shape) => (
          <path key={shape.x} d={tendrilPath(shape, now)} />
        ))}
      </g>
      <g clipPath="url(#void)">
        {visit !== null && (
          <Shade kind="knight" x={257} y={31} rim="#68707b" time={visit} />
        )}
        {drops.map(({ x, r }, index) => (
          <circle
            key={x}
            className="drop"
            cx={x}
            cy="44"
            r={r}
            style={{ animationDelay: `${index * -1.9}s` }}
          />
        ))}
        <path
          className="wave"
          d="M156 50V43q6 -1.6 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0V50Z"
        />
      </g>
    </>
  );
};
