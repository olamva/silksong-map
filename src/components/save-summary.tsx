import { ChevronsUpDown } from "lucide-react";
import type { ReactNode } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { GameIcon } from "./game-icon.tsx";

interface SaveSummaryProps {
  name: string;
  steel: boolean;
  percent: number;
  total: number;
  share: number;
  max: number;
  act: number;
  onOpen: () => void;
  children: ReactNode;
}

export const SaveSummary = ({
  name,
  steel,
  percent,
  total,
  share,
  max,
  act,
  onOpen,
  children,
}: SaveSummaryProps) => (
  <header className="px-4 pb-4 lg:pt-3">
    <h1 className="sr-only">Silksong Map</h1>
    <div className="flex items-center gap-1">
      <button
        aria-haspopup="dialog"
        title="Saves"
        className="-ml-2 flex h-11 min-w-0 flex-1 items-center gap-1.5 rounded-lg px-2 text-left text-sm outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
        onClick={onOpen}
      >
        <span className="mr-auto flex items-baseline gap-1.5 pr-4 whitespace-nowrap text-muted-foreground tabular-nums">
          <span className="text-2xl font-semibold text-foreground">
            {percent}%
          </span>
          / {total}%
        </span>
        {steel && (
          <GameIcon
            icon="settings-steel-soul"
            label="Steel Soul"
            className="size-5"
          />
        )}
        <span className="truncate">{name}</span>
        <ChevronsUpDown
          aria-hidden
          className="size-3.5 shrink-0 text-muted-foreground"
        />
      </button>
      {children}
    </div>
    <div className="relative mt-1">
      <Progress aria-label="Completion" value={share} />
      {max < total && (
        <Popover>
          <PopoverTrigger
            openOnHover
            delay={0}
            aria-label={`Act ${act} max ${max}%`}
            className="group absolute inset-x-0 -inset-y-1 outline-none after:absolute after:inset-x-0 after:top-full after:h-3"
          >
            <span
              className="absolute top-1 left-0 h-1 rounded-full bg-primary/30 transition-all"
              style={{ width: `${(max / total) * 100}%` }}
            />
            <span
              className="absolute top-0 h-3 w-0.5 -translate-x-1/2 rounded-full bg-muted-foreground transition-all group-hover:bg-foreground group-focus-visible:ring-3 group-focus-visible:ring-ring/50 group-aria-expanded:bg-foreground"
              style={{ left: `${(max / total) * 100}%` }}
            />
          </PopoverTrigger>
          <PopoverContent
            initialFocus={false}
            alignOffset={({ anchor }) => anchor.width * (max / total - 0.5)}
            className="w-auto flex-row gap-1.5 px-2 py-1.5 whitespace-nowrap text-muted-foreground tabular-nums"
          >
            Act {act} max
            <span className="font-medium text-foreground">{max}%</span>
          </PopoverContent>
        </Popover>
      )}
    </div>
  </header>
);
