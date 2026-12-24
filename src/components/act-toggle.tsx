import { cn } from "cn";
import { useEffect, useRef, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { tendrilPath } from "../tendril.ts";

const acts = [1, 2, 3];

const spores = [
  { x: 6, y: 33 },
  { x: 15, y: 38 },
  { x: 23, y: 34 },
  { x: 66, y: 39 },
  { x: 78, y: 33 },
];

const tendrils = [
  {
    x: 189,
    length: 38,
    width: 4.8,
    lean: -0.2,
    hook: 3,
    wave: 0.3,
    period: 5.3,
  },
  {
    x: 195,
    length: 25,
    width: 3.6,
    lean: 0.15,
    hook: 2.7,
    wave: 0.35,
    period: 4.1,
  },
  {
    x: 201,
    length: 31,
    width: 1.7,
    lean: -0.1,
    hook: 0.9,
    wave: 0.9,
    period: 6.7,
  },
  {
    x: 206,
    length: 15,
    width: 2.6,
    lean: 0.4,
    hook: 2.2,
    wave: 0.3,
    period: 3.7,
  },
  {
    x: 248,
    length: 16,
    width: 2.6,
    lean: -0.4,
    hook: -2.2,
    wave: 0.3,
    period: 3.9,
  },
  {
    x: 254,
    length: 32,
    width: 1.7,
    lean: 0.1,
    hook: -0.9,
    wave: 0.9,
    period: 7.3,
  },
  {
    x: 259,
    length: 27,
    width: 3.8,
    lean: 0.1,
    hook: -2.8,
    wave: 0.35,
    period: 4.7,
  },
  {
    x: 267,
    length: 39,
    width: 5,
    lean: 0.05,
    hook: -2.9,
    wave: 0.3,
    period: 5.9,
  },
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

const slate =
  "M272 0H183Q190 7 184 13Q191 20 185 26Q191 34 184 40Q188 44 183 48H272Z";

const past = (dim: boolean) =>
  cn(
    "fill-muted transition-opacity duration-300 motion-reduce:transition-none",
    dim ? "opacity-65" : "opacity-0",
  );

const Tendrils = ({ active }: { active: boolean }) => {
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const grown = useRef(active ? 1 : 0);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = performance.now();
    const draw = (now: number) => {
      const target = active ? 1 : 0;
      grown.current += (target - grown.current) * (1 - 0.99 ** (now - last));
      if (still || Math.abs(target - grown.current) < 0.01)
        grown.current = target;
      last = now;
      tendrils.forEach((tendril, index) =>
        paths.current[index]?.setAttribute(
          "d",
          tendrilPath(tendril, still ? 0 : now / 1000, grown.current),
        ),
      );
      if (!still && (active || grown.current))
        frame = requestAnimationFrame(draw);
    };
    draw(last);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  return tendrils.map(({ x }, index) => (
    <path
      key={x}
      ref={(path) => {
        paths.current[index] = path;
      }}
    />
  ));
};

interface ShadeProps {
  x: number;
  y: number;
  scale?: number;
  fill?: string;
  delay: number;
}

const rim = { stroke: "#68707b", strokeWidth: 1.4, paintOrder: "stroke" };

const Shade = ({ x, y, scale = 1, fill = "#000", delay }: ShadeProps) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} fill={fill}>
    <g className="shade" style={{ animationDelay: `${delay}s` }}>
      <path d="M-2.4 4L-5.5 18H5.5L2.4 4Z" {...rim} />
      <path
        {...rim}
        d="M0 6.5C-4.4 6.5 -6.8 4 -6.8 0.4C-6.8 -2.6 -8.2 -4.4 -8.2 -8.4C-8.2 -12.4 -6.4 -15.4 -3.8 -17.4C-4.3 -15.6 -4.3 -14.4 -3.6 -13.2L-4.9 -12.6C-5.2 -9.6 -4.6 -7 -3.4 -5.2Q0 -6.2 3.4 -5.2C4.6 -7 5.2 -9.6 4.9 -12.6L3.6 -13.2C4.3 -14.4 4.3 -15.6 3.8 -17.4C6.4 -15.4 8.2 -12.4 8.2 -8.4C8.2 -4.4 6.8 -2.6 6.8 0.4C6.8 4 4.4 6.5 0 6.5Z"
      />
      <g className="gaze" style={{ animationDelay: `${delay}s` }}>
        <g className="eyes" fill="#fff" style={{ animationDelay: `${delay}s` }}>
          <ellipse cx="-3.1" cy="1.2" rx="1.9" ry="2.6" />
          <ellipse cx="3.1" cy="1.2" rx="1.9" ry="2.6" />
        </g>
      </g>
    </g>
  </g>
);

const Shades = () => {
  const [delay] = useState(() => Math.random() * 60);

  return (
    <>
      <Shade x={217} y={39} scale={0.4} fill="#1d2025" delay={delay + 0.6} />
      <Shade x={237} y={40} scale={0.32} fill="#1d2025" delay={delay + 1.1} />
      <Shade x={258} y={31} delay={delay} />
    </>
  );
};

interface CogProps {
  x: number;
  y: number;
  small?: boolean;
}

const Cog = ({ x, y, small }: CogProps) => (
  <g transform={`translate(${x} ${y}) scale(${small ? 0.5 : 1})`}>
    <g className={small ? "cog cog-small" : "cog"}>
      <circle
        r="24.5"
        fill="none"
        stroke="#694c1b"
        strokeWidth={small ? 8 : 4}
        pathLength={small ? 16 : 32}
        strokeDasharray="1"
        strokeDashoffset={small ? 1 : 0}
      />
      <circle r={small ? 21 : 23} fill="#694c1b" />
      <circle r="17" fill="#2c200c" />
      <path
        d="M-18 0H18M-9 -15.6L9 15.6M9 -15.6L-9 15.6"
        stroke="#694c1b"
        strokeWidth="3"
      />
      <circle r="6" fill="#694c1b" />
    </g>
  </g>
);

interface ActToggleProps {
  act: number;
  onAct: (act: number) => void;
}

export const ActToggle = ({ act, onAct }: ActToggleProps) => (
  <div className="relative mb-1 h-12 rounded-lg bg-muted">
    <svg
      aria-hidden
      viewBox="0 0 272 48"
      preserveAspectRatio="none"
      className="absolute inset-0 size-full transition-[clip-path] duration-300 ease-out motion-reduce:transition-none"
      style={{
        clipPath: `inset(0 ${((3 - act) / 3) * 100}% 0 0 round var(--radius))`,
      }}
    >
      <path fill="#2c200c" d="M80 0H200V48H80Z" />
      <Cog x={136} y={24} />
      <Cog x={102} y={38} small />
      <Cog x={170} y={10} small />
      <path className={past(act > 2)} d="M80 0H200V48H80Z" />
      <path
        fill="#1f3a26"
        d="M0 0H98Q92 6 96 12Q90 18 95 25Q91 32 97 38Q93 43 98 48H0Z"
      />
      <path
        className="moss"
        fill="#3f7a45"
        d="M0 0H98Q92 6 89 5Q85 12 79 6Q73 9 69 4Q62 8 57 4Q50 13 44 5Q37 8 32 4Q26 10 20 6Q14 14 8 6Q4 8 0 5Z"
      />
      <path
        className="moss moss-floor"
        fill="#3f7a45"
        d="M0 48V38Q6 34 12 39Q19 35 25 41Q33 37 39 42Q46 38 53 42Q60 37 67 41Q74 35 81 39Q88 35 91 42Q95 44 96 48Z"
      />
      {spores.map(({ x, y }, index) => (
        <circle
          key={x}
          className="spore"
          cx={x}
          cy={y}
          r="1.3"
          fill="#c9f2b4"
          style={{ animationDelay: `${index * -1.7}s` }}
        />
      ))}
      <path
        className={past(act > 1)}
        d="M0 0H98Q92 6 96 12Q90 18 95 25Q91 32 97 38Q93 43 98 48H0Z"
      />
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
      </g>
      <Tendrils active={act === 3} />
      <g clipPath="url(#void)">
        {act === 3 && <Shades />}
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
    </svg>
    <ToggleGroup
      spacing={0}
      aria-label="Act"
      className="relative size-full"
      value={[`${act}`]}
      onValueChange={([next]) => next && onAct(Number(next))}
    >
      {acts.map((id) => (
        <ToggleGroupItem
          key={id}
          value={`${id}`}
          className={cn(
            "h-full flex-1 rounded-lg! bg-transparent! duration-300",
            id !== act && "text-muted-foreground",
          )}
        >
          Act {id}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  </div>
);
