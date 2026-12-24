import { Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { type MapMarker, markerIcons } from "../progress.ts";
import { GameIcon } from "./game-icon.tsx";
import { Segmented } from "./segmented.tsx";

const icons = Object.fromEntries(
  markerIcons.map((icon) => [
    icon,
    <GameIcon key={icon} icon={icon} className="size-7" />,
  ]),
);
const titles = Object.fromEntries(
  markerIcons.map((icon, index) => [icon, `Marker ${index + 1}`]),
);

interface MarkerDetailsProps {
  back: ReactNode;
  marker: MapMarker;
  onChange: (marker: MapMarker) => void;
  onDelete: () => void;
}

export const MarkerDetails = ({
  back,
  marker,
  onChange,
  onDelete,
}: MarkerDetailsProps) => (
  <div className="flex flex-col gap-3 p-4">
    <div className="flex items-center gap-3 lg:pr-8">
      {back}
      <Segmented
        label="Marker"
        className="h-11 flex-1"
        value={marker.icon}
        options={icons}
        titles={titles}
        onChange={(icon) => onChange({ ...marker, icon })}
      />
      <Button
        variant="ghost"
        size="icon-lg"
        className="pointer-coarse:size-11"
        aria-label="Delete marker"
        title="Delete marker"
        onClick={onDelete}
      >
        <Trash2 />
      </Button>
    </div>
    <Textarea
      className="min-h-20 text-base md:text-sm"
      aria-label="Note"
      placeholder="Note"
      value={marker.note}
      onChange={(event) => onChange({ ...marker, note: event.target.value })}
    />
  </div>
);
