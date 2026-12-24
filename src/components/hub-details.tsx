import { ChevronRight } from "lucide-react";
import { type ReactNode, useState } from "react";
import { areas } from "../areas.ts";
import type { Hub } from "../hubs.ts";
import type { Item } from "../items.ts";
import { isLocked } from "../progress.ts";
import { GameIcon } from "./game-icon.tsx";
import { ItemRow } from "./item-row.tsx";

interface HubDetailsProps {
  back: ReactNode;
  hub: Hub;
  found: Set<string>;
  unknown: Record<string, number>;
  onToggle: (id: string) => void;
  onShow: (id: string) => void;
}

export const HubDetails = ({
  back,
  hub: { name, icon, items },
  found,
  unknown,
  onToggle,
  onShow,
}: HubDetailsProps) => {
  const [foundBefore] = useState(found);
  const rank = (item: Item) =>
    foundBefore.has(item.id) ? 2 : Number(isLocked(item, foundBefore, unknown));

  return (
    <div className="flex max-h-[60dvh] flex-col pt-4 lg:max-h-[calc(100dvh-2.5rem)]">
      <div className="flex items-center gap-3 px-4 pb-3 lg:pr-12">
        {back}
        <GameIcon icon={icon} className="size-10" />
        <div className="min-w-0">
          <h2 className="text-base font-medium">{name}</h2>
          <p className="text-sm text-muted-foreground">
            {areas[items[0]!.area].name}
          </p>
        </div>
        <span className="ml-auto text-sm text-muted-foreground tabular-nums">
          {items.filter(({ id }) => found.has(id)).length}/{items.length}
        </span>
      </div>
      <ul className="min-h-0 overflow-y-auto px-2 pb-2">
        {items
          .toSorted((a, b) => rank(a) - rank(b))
          .map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              found={found.has(item.id)}
              maybe={
                !found.has(item.id) && !!item.stack && item.stack in unknown
              }
              locked={isLocked(item, found, unknown)}
              action="Details"
              actionIcon={<ChevronRight />}
              onToggle={onToggle}
              onAction={onShow}
            />
          ))}
      </ul>
    </div>
  );
};
