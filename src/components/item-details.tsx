import { BookOpen, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { areas } from "../areas.ts";
import type { Item } from "../items.ts";
import { GameIcon } from "./game-icon.tsx";

interface ItemDetailsProps {
  item: Item;
  found: boolean;
  onToggle: () => void;
}

export const ItemDetails = ({ item, found, onToggle }: ItemDetailsProps) => (
  <div className="flex flex-col gap-4 p-4">
    <div className="flex items-center gap-3">
      <GameIcon icon={item.icon} className="size-12" />
      <div className="min-w-0">
        <h2 className="text-base font-medium">{item.name}</h2>
        <p className="text-sm text-muted-foreground">
          {item.color &&
            `${item.color[0]!.toUpperCase()}${item.color.slice(1)} tool, `}
          {item.steel && "Steel Soul, "}Act {item.act}, {areas[item.area].name}
          {item.place && `, ${item.place}`}
        </p>
      </div>
    </div>
    <p className="text-sm">{item.hint}</p>
    <div className="flex gap-2">
      <Button
        className="h-11 flex-1"
        variant={found ? "secondary" : "default"}
        aria-label="Found"
        aria-pressed={found}
        title={found ? "Mark as missing" : "Mark as found"}
        onClick={onToggle}
      >
        <Check className={found ? "size-6 text-good" : "size-6"} />
      </Button>
      <Button
        variant="outline"
        className="h-11"
        nativeButton={false}
        render={<a href={item.link} target="_blank" rel="noreferrer" />}
      >
        <BookOpen aria-hidden />
        Guide
      </Button>
    </div>
  </div>
);
