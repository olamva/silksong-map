import { ChevronsUpDown } from "lucide-react";
import type { ReactNode } from "react";
import { Progress } from "@/components/ui/progress";
import { GameIcon } from "./game-icon.tsx";

interface SaveSummaryProps {
  name: string;
  steel: boolean;
  percent: number;
  total: number;
  share: number;
  max: number;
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
    <Progress aria-label="Completion" className="relative mt-1" value={share}>
      <span
        className="absolute inset-y-0 left-0 z-10 rounded-full bg-primary/30 transition-all"
        style={{ width: `${(max / total) * 100}%` }}
        hidden={max === total}
      />
    </Progress>
  </header>
);
