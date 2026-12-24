import { cn } from "cn";
import { Check, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { type MapLayer, mapLayers } from "../pins.ts";
import { GameIcon } from "./game-icon.tsx";

interface LayersMenuProps {
  available: MapLayer[];
  hidden: MapLayer[];
  className: string;
  onHidden: (hidden: MapLayer[]) => void;
}

export const LayersMenu = ({
  available,
  hidden,
  className,
  onHidden,
}: LayersMenuProps) => (
  <Popover>
    <PopoverTrigger
      render={
        <Button
          variant="outline"
          size="icon-lg"
          className={cn("relative", className)}
          aria-label="Layers"
          title="Layers"
        />
      }
    >
      <Layers />
      {available.some((id) => hidden.includes(id)) && (
        <span className="absolute top-1 right-1 size-2 rounded-full bg-primary" />
      )}
    </PopoverTrigger>
    <PopoverContent side="left" align="start" className="w-60 gap-0 p-2">
      {available.map((id) => (
        <label
          key={id}
          className="flex h-9 cursor-pointer items-center gap-3 rounded-md px-2 font-medium hover:bg-accent pointer-coarse:h-11"
        >
          {id === "found" ? (
            <Check className="size-6 text-good" strokeWidth={3} aria-hidden />
          ) : (
            <GameIcon
              icon={id === "marker" ? "marker-a" : `pins-${id}`}
              className="size-6"
            />
          )}
          {mapLayers[id]}
          <Switch
            className="ml-auto"
            checked={!hidden.includes(id)}
            onCheckedChange={(on) =>
              onHidden(
                on ? hidden.filter((entry) => entry !== id) : [...hidden, id],
              )
            }
          />
        </label>
      ))}
    </PopoverContent>
  </Popover>
);
