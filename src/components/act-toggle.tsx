import { cn } from "cn";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const acts = [1, 2, 3];

const spores = [
  { x: 6, y: 33 },
  { x: 15, y: 38 },
  { x: 23, y: 34 },
  { x: 66, y: 39 },
  { x: 78, y: 33 },
];

const tendrils = [
  { x: 190, y: 46, size: 7, turn: -4 },
  { x: 203, y: 47, size: 5, turn: 8 },
  { x: 250, y: 47, size: 6, turn: -10 },
  { x: 263, y: 46, size: 7, turn: 6 },
  { x: 209, y: -2, size: 4, turn: 172 },
  { x: 246, y: -2, size: 5, turn: 188 },
];

const wisps = [
  { x: 197, r: 1.6 },
  { x: 211, r: 1.1 },
  { x: 243, r: 1.3 },
  { x: 257, r: 1.8 },
];

const slate =
  "M272 0H183Q190 7 184 13Q191 20 185 26Q191 34 184 40Q188 44 183 48H272Z";

interface TendrilProps {
  size: number;
  offset: number;
  depth?: number;
}

const Tendril = ({ size, offset, depth = 0 }: TendrilProps) => {
  const base = (size - depth) * 0.42;
  const tip = base - 0.35;

  return (
    <g
      className="tendril"
      style={{ animationDelay: `${offset + depth * 0.25}s` }}
    >
      <path d={`M${-base} 0L${-tip} -3.8H${tip}L${base} 0Z`} />
      <circle cy="-3.8" r={tip} />
      {depth + 1 < size && (
        <g transform="translate(0 -3.8)">
          <Tendril size={size} offset={offset} depth={depth + 1} />
        </g>
      )}
    </g>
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
      <path
        fill="#1f3a26"
        d="M0 0H98Q92 6 96 12Q90 18 95 25Q91 32 97 38Q93 43 98 48H0Z"
      />
      <path
        className="moss"
        fill="#3f7a45"
        d="M0 0H98Q95 7 89 5Q85 12 79 6Q73 9 69 4Q62 8 57 4Q50 13 44 5Q37 8 32 4Q26 10 20 6Q14 14 8 6Q4 8 0 5Z"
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
      <clipPath id="void">
        <path d={slate} />
      </clipPath>
      <path fill="#474b57" d={slate} />
      {tendrils.map(({ x, y, size, turn }, index) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <g
            className="transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"
            style={{
              transform: `scale(${act < 3 ? 0 : 1})`,
              transitionDelay: act < 3 ? "0s" : `${0.1 + index * 0.05}s`,
            }}
          >
            <Tendril size={size} offset={index * -1.1 - 3} />
          </g>
        </g>
      ))}
      <g clipPath="url(#void)">
        <path
          className="wave wave-back"
          fill="#23252d"
          d="M156 50V42q6 -4 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0V50Z"
        />
        {wisps.map(({ x, r }, index) => (
          <circle
            key={x}
            className="wisp"
            cx={x}
            cy="45"
            r={r}
            style={{ animationDelay: `${index * -1.1}s` }}
          />
        ))}
        {act === 3 && (
          <g className="shade">
            <path d="M214 60V44Q216 34.5 227 34.5Q238 34.5 240 44V60Z" />
            <g className="gaze">
              <g className="eyes" fill="#fff">
                <ellipse cx="224" cy="40.5" rx="1.5" ry="2.2" />
                <ellipse cx="230" cy="40.5" rx="1.5" ry="2.2" />
              </g>
            </g>
          </g>
        )}
        <path
          className="wave"
          d="M156 50V45q6 -4 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0V50Z"
        />
      </g>
    </svg>
    <span
      aria-hidden
      className="absolute inset-y-0 left-0 grid w-1/3 place-items-center transition-transform duration-300 ease-out motion-reduce:transition-none"
      style={{ transform: `translateX(${(act - 1) * 100}%)` }}
    >
      <span className="h-6 w-14 rounded-full bg-primary" />
    </span>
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
            id > act && "text-muted-foreground",
            id === act && "text-primary-foreground!",
          )}
        >
          Act {id}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  </div>
);
