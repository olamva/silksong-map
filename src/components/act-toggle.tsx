import { type PointerEvent, useRef, useState } from "react";
import { cn } from "cn";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Void } from "./void.tsx";

const acts = [1, 2, 3];

const spores = [
  { x: 6, y: 33 },
  { x: 15, y: 38 },
  { x: 23, y: 34 },
  { x: 66, y: 39 },
  { x: 78, y: 33 },
];

const past = (dim: boolean) =>
  cn(
    "fill-muted transition-opacity duration-300 motion-reduce:transition-none",
    dim ? "opacity-65" : "opacity-0",
  );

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
        stroke="#a06e1f"
        strokeWidth={small ? 8 : 4}
        pathLength={small ? 16 : 32}
        strokeDasharray="1"
        strokeDashoffset={small ? 1 : 0}
      />
      <circle r={small ? 21 : 23} fill="#a06e1f" />
      <circle r="17" fill="#46300d" />
      <path
        d="M-18 0H18M-9 -15.6L9 15.6M9 -15.6L-9 15.6"
        stroke="#a06e1f"
        strokeWidth="3"
      />
      <circle r="6" fill="#a06e1f" />
    </g>
  </g>
);

interface ActToggleProps {
  act: number;
  onAct: (act: number) => void;
}

export const ActToggle = ({ act, onAct }: ActToggleProps) => {
  const [dragged, setDragged] = useState<number | null>(null);
  const pressX = useRef<number | null>(null);
  const suppressClick = useRef(false);
  const edge = dragged ?? act;
  const shown = Math.round(edge);

  const press = ({ button, isPrimary, clientX }: PointerEvent) => {
    if (button !== 0 || !isPrimary) return;
    pressX.current = clientX;
    suppressClick.current = false;
  };

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (pressX.current === null || !event.isPrimary) return;
    const moved = event.clientX - pressX.current;
    if (dragged === null && Math.abs(moved) < 4) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    suppressClick.current = true;
    const acts = (moved / event.currentTarget.clientWidth) * 3;
    setDragged(Math.min(3, Math.max(1, act + acts)));
  };

  const reset = () => {
    pressX.current = null;
    setDragged(null);
  };

  const release = ({ isPrimary }: PointerEvent) => {
    if (!isPrimary) return;
    if (dragged !== null && shown !== act) onAct(shown);
    reset();
  };

  return (
    <div
      className={cn(
        "relative mb-1 h-12 touch-pan-y rounded-lg bg-muted select-none",
        dragged !== null && "cursor-grabbing",
      )}
      onPointerDown={press}
      onPointerMove={drag}
      onPointerUp={release}
      onPointerCancel={reset}
      onPointerLeave={({ currentTarget, pointerId }) =>
        currentTarget.hasPointerCapture(pointerId) || reset()
      }
      onClickCapture={(event) =>
        event.detail && suppressClick.current && event.stopPropagation()
      }
    >
      <svg
        aria-hidden
        viewBox="0 0 272 48"
        preserveAspectRatio="none"
        className={cn(
          "absolute inset-0 size-full",
          dragged === null &&
            "transition-[clip-path] duration-300 ease-out motion-reduce:transition-none",
        )}
        style={{
          clipPath: `inset(0 ${((3 - edge) / 3) * 100}% 0 0 round var(--radius))`,
        }}
      >
        <path fill="#46300d" d="M80 0H200V48H80Z" />
        <Cog x={136} y={24} />
        <Cog x={102} y={38} small />
        <Cog x={170} y={10} small />
        <path className={past(shown > 2)} d="M80 0H200V48H80Z" />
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
          className={past(shown > 1)}
          d="M0 0H98Q92 6 96 12Q90 18 95 25Q91 32 97 38Q93 43 98 48H0Z"
        />
        <Void active={shown === 3} />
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
              id !== shown && "text-muted-foreground",
            )}
          >
            Act {id}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
};
