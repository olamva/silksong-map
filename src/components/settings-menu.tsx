import { ListOrdered, Settings2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import type { Filters } from "../progress.ts";
import { GameIcon } from "./game-icon.tsx";
import { Segmented } from "./segmented.tsx";

const acts = { 1: "Act 1", 2: "Act 2", 3: "Act 3" };

interface SettingsMenuProps {
  options: Filters;
  onAct: (act: number) => void;
  onOptions: (options: Omit<Filters, "act">) => void;
  onCounts: () => void;
}

export const SettingsMenu = ({
  options,
  onAct,
  onOptions,
  onCounts,
}: SettingsMenuProps) => {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="-mr-2 pointer-coarse:-mr-3 pointer-coarse:size-11"
            aria-label="Settings"
          />
        }
      >
        <Settings2 />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 gap-0 p-2">
        <Segmented
          label="Act"
          className="mb-1 w-full"
          value={`${options.act}`}
          options={acts}
          onChange={(next) => onAct(Number(next))}
        />
        <label className="flex h-12 cursor-pointer items-center gap-3 rounded-md px-2 font-medium hover:bg-accent">
          <GameIcon icon="settings-sea-of-sorrow" className="size-7" />
          Sea of Sorrow
          <Switch
            className="ml-auto"
            checked={options.dlc}
            onCheckedChange={(dlc) => onOptions({ steel: options.steel, dlc })}
          />
        </label>
        <label className="flex h-12 cursor-pointer items-center gap-3 rounded-md px-2 font-medium hover:bg-accent">
          <GameIcon icon="settings-steel-soul" className="size-7" />
          Steel Soul
          <Switch
            className="ml-auto"
            checked={options.steel}
            onCheckedChange={(steel) => onOptions({ dlc: options.dlc, steel })}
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
