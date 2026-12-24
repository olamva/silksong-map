import { ListFilter } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { type Kind, kinds } from "../items.ts";
import { GameIcon } from "./game-icon.tsx";

const icons: Record<Kind, string> = {
  percent: "items-mask-shard",
  collectible: "extras-weaver-effigy",
  quest: "journal-lace",
};

interface KindsMenuProps {
  hidden: Kind[];
  onHidden: (hidden: Kind[]) => void;
}

export const KindsMenu = ({ hidden, onHidden }: KindsMenuProps) => (
  <Popover>
    <PopoverTrigger
      render={
        <Button
          variant={hidden.length ? "default" : "outline"}
          size="icon"
          className="pointer-coarse:size-11"
          aria-label="Filter"
          title="Filter"
        />
      }
    >
      <ListFilter />
    </PopoverTrigger>
    <PopoverContent align="end" className="w-64 gap-0 p-2">
      {(Object.keys(kinds) as Kind[]).map((id) => (
        <label
          key={id}
          className="flex h-9 cursor-pointer items-center gap-3 rounded-md px-2 font-medium hover:bg-accent pointer-coarse:h-11"
        >
          <GameIcon icon={icons[id]} className="size-6" />
          {kinds[id]}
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
