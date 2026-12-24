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
  "M184 50C187 42 181 37 187 29C187 37 194 41 193 50Z",
  "M200 50C204 43 199 40 204 35C204 41 210 44 209 50Z",
  "M243 50C242 44 248 41 248 35C253 40 248 43 252 50Z",
  "M258 50C257 41 264 37 263 27C270 36 264 41 269 50Z",
  "M214 -2C215 5 210 7 213 13C218 8 219 4 221 -2Z",
  "M236 -2C237 4 242 6 240 11C247 7 245 3 244 -2Z",
];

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
      <path
        fill="#474b57"
        d="M272 0H183Q190 7 184 13Q191 20 185 26Q191 34 184 40Q188 44 183 48H272Z"
      />
      <g
        className={cn(
          "transition-transform duration-300 ease-out motion-reduce:transition-none",
          act < 3 && "scale-y-150",
        )}
        style={{ transformOrigin: "227px 24px" }}
      >
        {tendrils.map((d, index) => (
          <path
            key={d}
            className="tendril"
            d={d}
            style={{
              transformOrigin: d.includes(" -2C") ? "top" : "bottom",
              animationDelay: `${index * -1.3}s`,
            }}
          />
        ))}
        <path d="M181 50Q187 43 197 43Q208 42 214 46Q217 35 227 35Q237 35 240 46Q257 38 274 43V50Z" />
        <g className="eyes" fill="#fff">
          <ellipse cx="224" cy="41.5" rx="1.5" ry="2.2" />
          <ellipse cx="230" cy="41.5" rx="1.5" ry="2.2" />
        </g>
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
            id > act && "text-muted-foreground",
          )}
        >
          Act {id}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  </div>
);
