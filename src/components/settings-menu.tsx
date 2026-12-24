import { ListOrdered, Percent, Settings2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import type { Filters } from "../progress.ts";
import { ActToggle } from "./act-toggle.tsx";
import { GameIcon } from "./game-icon.tsx";

interface SettingsMenuProps {
  options: Filters;
  percentOnly: boolean;
  onAct: (act: number) => void;
  onPercentOnly: (on: boolean) => void;
  onOptions: (options: Partial<Omit<Filters, "act">>) => void;
  onCounts: () => void;
}

export const SettingsMenu = ({
  options,
  percentOnly,
  onAct,
  onPercentOnly,
  onOptions,
  onCounts,
}: SettingsMenuProps) => {
  const [open, setOpen] = useState(false);
  const popup = useRef<HTMLDivElement>(null);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative -mr-2 pointer-coarse:-mr-3 pointer-coarse:size-11"
            aria-label="Settings"
            title="Settings"
          />
        }
      >
        <Settings2 />
        {(options.act < 3 || percentOnly) && (
          <span className="absolute top-1 right-1 size-2 rounded-full bg-primary" />
        )}
      </PopoverTrigger>
      <PopoverContent
        ref={popup}
        initialFocus={popup}
        align="end"
        className="w-72 gap-0 p-2"
      >
        <ActToggle act={options.act} onAct={onAct} />
        <label className="flex h-12 cursor-pointer items-center gap-3 rounded-md px-2 font-medium hover:bg-accent">
          <Percent className="size-7 p-0.5" aria-hidden />
          Adds % only
          <Switch
            className="ml-auto"
            checked={percentOnly}
            onCheckedChange={onPercentOnly}
          />
        </label>
        <label className="flex h-12 cursor-pointer items-center gap-3 rounded-md px-2 font-medium hover:bg-accent">
          <GameIcon icon="settings-sea-of-sorrow" className="size-7" />
          Sea of Sorrow
          <Switch
            className="ml-auto"
            checked={options.dlc}
            onCheckedChange={(dlc) => onOptions({ dlc })}
          />
        </label>
        <label className="flex h-12 cursor-pointer items-center gap-3 rounded-md px-2 font-medium hover:bg-accent">
          <GameIcon icon="settings-steel-soul" className="size-7" />
          Steel Soul
          <Switch
            className="ml-auto"
            checked={options.steel}
            onCheckedChange={(steel) => onOptions({ steel })}
          />
        </label>
        <Button
          variant="outline"
          className="mt-2 pointer-coarse:h-11"
          onClick={() => {
            setOpen(false);
            onCounts();
          }}
        >
          <ListOrdered aria-hidden />
          Enter counts
        </Button>
      </PopoverContent>
    </Popover>
  );
};
