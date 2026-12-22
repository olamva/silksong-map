import { cn } from "cn";
import { BookOpen, Check, Lightbulb } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { areas } from "../areas.ts";
import type { Item } from "../items.ts";
import { GameIcon } from "./game-icon.tsx";

interface ItemDetailsProps {
  item: Item;
  found: boolean;
  onToggle: () => void;
}

export const ItemDetails = ({ item, found, onToggle }: ItemDetailsProps) => {
  const [showHint, setShowHint] = useState(false);

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-3">
        <GameIcon icon={item.icon} className="size-14" />
        <div className="min-w-0">
          <h2 className="text-base font-medium">{item.name}</h2>
          <p className="text-sm text-muted-foreground">
            {areas[item.area].name}
            {item.place && `, ${item.place}`}
          </p>
          <div className="mt-1.5 flex h-5 items-center gap-1.5">
            {item.color && (
              <GameIcon
                icon={`slots-${item.color}`}
                label={`${item.color} tool`}
                className="-ml-1 size-7"
              />
            )}
            <Badge variant="secondary">Act {item.act}</Badge>
            {item.steel && <Badge variant="secondary">Steel Soul</Badge>}
          </div>
        </div>
      </div>
      {showHint && <p className="text-sm">{item.hint}</p>}
      <div className="flex items-end gap-2">
        <Button
          variant="outline"
          size="lg"
          className="relative after:absolute after:inset-x-0 after:-inset-y-1"
          aria-expanded={showHint}
          onClick={() => setShowHint(!showHint)}
        >
          <Lightbulb aria-hidden />
          Hint
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="relative after:absolute after:inset-x-0 after:-inset-y-1"
          nativeButton={false}
          render={<a href={item.link} target="_blank" rel="noreferrer" />}
        >
          <BookOpen aria-hidden />
          Guide
        </Button>
        <Button
          className={cn("ml-auto size-16 rounded-xl", !showHint && "-mt-7")}
          variant={found ? "secondary" : "default"}
          aria-label="Found"
          aria-pressed={found}
          title={found ? "Mark as missing" : "Mark as found"}
          onClick={onToggle}
        >
          <Check className={found ? "size-8 text-good" : "size-8"} />
        </Button>
      </div>
    </div>
  );
};
