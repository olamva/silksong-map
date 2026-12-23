import { cn } from "cn";
import { BookOpen, Check, Lightbulb } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { areas } from "../areas.ts";
import { type Item, items } from "../items.ts";
import { GameIcon } from "./game-icon.tsx";

interface ItemDetailsProps {
  item: Item;
  found: Set<string>;
  justFound: boolean;
  onToggle: () => void;
  onShow: (id: string) => void;
}

export const ItemDetails = ({
  item,
  found: allFound,
  justFound,
  onToggle,
  onShow,
}: ItemDetailsProps) => {
  const [showHint, setShowHint] = useState(false);
  const found = allFound.has(item.id);
  const wish = items.find(({ id }) => id === item.wish);
  const needed = items.filter((entry) => entry.wish === item.id);

  return (
    <div className="relative p-4">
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
      {item.reward && (
        <p className="mt-3 text-sm">
          <span className="text-muted-foreground">Reward</span> {item.reward}
        </p>
      )}
      {wish && (
        <Button
          variant="secondary"
          size="sm"
          className="mt-3 pointer-coarse:h-10"
          onClick={() => onShow(wish.id)}
        >
          <GameIcon icon={wish.icon} />
          {wish.name}
        </Button>
      )}
      {needed.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {needed.map(({ id, name, icon }) => (
            <Button
              key={id}
              variant="secondary"
              size="icon-lg"
              className="relative pointer-coarse:size-11"
              aria-label={name}
              title={name}
              onClick={() => onShow(id)}
            >
              <GameIcon
                icon={icon}
                className={cn("size-7", allFound.has(id) && "opacity-30")}
              />
              {allFound.has(id) && (
                <Check className="absolute size-5 text-good" />
              )}
            </Button>
          ))}
        </div>
      )}
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
          showHint ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <p className="min-h-0 overflow-hidden text-sm" inert={!showHint}>
          <span className="block pt-4 pb-3">{item.hint}</span>
        </p>
      </div>
      <div
        className={cn(
          "flex min-h-9 gap-2 pr-20",
          needed.length ? "mt-8" : "mt-4",
        )}
      >
        {item.hint && (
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
        )}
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
          className={cn(
            "absolute right-4 bottom-4 size-16 rounded-xl",
            justFound && "pop",
          )}
          variant={found ? "secondary" : "default"}
          aria-label="Found"
          aria-pressed={found}
          title={found ? "Mark as missing" : "Mark as found"}
          onClick={onToggle}
        >
          <Check
            className={cn("size-8", found && "text-good", justFound && "draw")}
          />
        </Button>
      </div>
    </div>
  );
};
