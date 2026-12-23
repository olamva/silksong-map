import { cn } from "cn";
import { Layers, MapPinPlus, Maximize, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Filters } from "../progress.ts";
import { CategoryMenu } from "./category-menu.tsx";

const look = "bg-background! pointer-coarse:size-11";

interface MapControlsProps {
  hidden: Filters["hidden"];
  placing: boolean;
  onHidden: (hidden: Filters["hidden"]) => void;
  onPlacing: (placing: boolean) => void;
  onZoom: (factor: number) => void;
  onShowAll: () => void;
}

export const MapControls = ({
  hidden,
  placing,
  onHidden,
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
    <CategoryMenu
      align="start"
      side="left"
      hidden={hidden}
      onHidden={onHidden}
      trigger={
        <Button
          variant="outline"
          size="icon-lg"
          className={cn(look, "mt-2")}
          aria-label="Categories"
          title="Categories"
        >
          <Layers />
        </Button>
      }
    />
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
