import { cn } from "cn";
import { Layers, MapPinPlus, Maximize, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { type Layer, layerIds, layers } from "../pins.ts";
import { GameIcon } from "./game-icon.tsx";

const look = "bg-background! pointer-coarse:size-11";

interface MapControlsProps {
  shown: Layer[];
  placing: boolean;
  onShown: (shown: Layer[]) => void;
  onPlacing: (placing: boolean) => void;
  onZoom: (factor: number) => void;
  onShowAll: () => void;
}

export const MapControls = ({
  shown,
  placing,
  onShown,
  onPlacing,
  onZoom,
  onShowAll,
}: MapControlsProps) => (
  <div className="absolute top-3 right-3 flex flex-col gap-1">
    <Button
      variant="outline"
      size="icon-lg"
      className={look}
      aria-label="Zoom in"
      onClick={() => onZoom(1.5)}
    >
      <Plus />
    </Button>
    <Button
      variant="outline"
      size="icon-lg"
      className={look}
      aria-label="Zoom out"
      onClick={() => onZoom(1 / 1.5)}
    >
      <Minus />
    </Button>
    <Button
      variant="outline"
      size="icon-lg"
      className={look}
      aria-label="Show the full map"
      onClick={onShowAll}
    >
      <Maximize />
    </Button>
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="icon-lg"
            className={cn(look, "mt-2")}
            aria-label="Layers"
            title="Layers"
          />
        }
      >
        <Layers />
      </PopoverTrigger>
      <PopoverContent align="end" side="left" className="w-56 gap-0 p-2">
        {layerIds.map((id) => (
          <label
            key={id}
            className="flex h-11 cursor-pointer items-center gap-3 rounded-md px-2 font-medium hover:bg-accent"
          >
            <GameIcon icon={`pins-${id}`} className="size-7" />
            {layers[id]}
            <Switch
              className="ml-auto"
              checked={shown.includes(id)}
              onCheckedChange={(on) =>
                onShown(
                  on ? [...shown, id] : shown.filter((entry) => entry !== id),
                )
              }
            />
          </label>
        ))}
      </PopoverContent>
    </Popover>
    <Button
      variant={placing ? "default" : "outline"}
      size="icon-lg"
      className={placing ? "pointer-coarse:size-11" : look}
      aria-label="Add marker"
      aria-pressed={placing}
      title="Add marker"
      onClick={() => onPlacing(!placing)}
    >
      <MapPinPlus />
    </Button>
  </div>
);
