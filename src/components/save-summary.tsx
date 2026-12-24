import { ChevronsUpDown } from "lucide-react";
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
}

export const SaveSummary = ({
  name,
  steel,
  percent,
  total,
  share,
  max,
  onOpen,
}: SaveSummaryProps) => (
  <button
    aria-haspopup="dialog"
    title="Saves"
    className="-mx-2 -my-1 min-w-0 flex-1 rounded-lg px-2 py-1 text-left outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
    onClick={onOpen}
  >
    <span className="flex h-6 items-center gap-1.5 text-sm font-medium">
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
      {max < total && (
        <span className="ml-auto text-xs font-normal whitespace-nowrap text-muted-foreground tabular-nums">
          Max {max}%
        </span>
      )}
    </span>
    <span className="mt-1 mb-2 flex h-6.5 items-baseline gap-1 text-2xl leading-none font-semibold tabular-nums">
      {percent}%
      <span className="text-sm font-normal text-muted-foreground">
        / {total}%
      </span>
    </span>
    <Progress aria-label="Completion" className="relative" value={share}>
      <span
        className="absolute inset-y-0 left-0 z-10 rounded-full bg-primary/30 transition-all"
        style={{ width: `${(max / total) * 100}%` }}
        hidden={max === total}
      />
    </Progress>
  </button>
);
