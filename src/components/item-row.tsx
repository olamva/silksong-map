import { cn } from "cn";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Item } from "../items.ts";
import { GameIcon } from "./game-icon.tsx";

interface ItemRowProps {
  item: Item;
  found: boolean;
  maybe: boolean;
  selected?: boolean;
  action: string;
  actionIcon: ReactNode;
  onToggle: (id: string) => void;
  onAction: (id: string) => void;
}

export const ItemRow = ({
  item,
  found,
  maybe,
  selected,
  action,
  actionIcon,
  onToggle,
  onAction,
}: ItemRowProps) => (
  <li
    className={cn(
      "flex items-center rounded-md hover:bg-accent",
      selected && "bg-accent",
    )}
  >
    <label className="flex h-10 min-w-0 flex-1 cursor-pointer items-center gap-2.5 pl-2.5 text-sm pointer-coarse:h-11">
      <Checkbox
        aria-label={`Found: ${item.name}`}
        checked={found}
        onCheckedChange={() => onToggle(item.id)}
      />
      <GameIcon icon={item.icon} className="size-7" />
      <span
        className={cn(
          "truncate",
          found && "text-muted-foreground line-through",
        )}
      >
        {item.name}
      </span>
      {maybe && (
        <span className="text-muted-foreground" title="You may have this one">
          ?
        </span>
      )}
    </label>
    <Button
      variant="ghost"
      size="icon"
      className="text-muted-foreground pointer-coarse:size-11"
      aria-label={`${action}: ${item.name}`}
      title={action}
      onClick={() => onAction(item.id)}
    >
      {actionIcon}
    </Button>
  </li>
);
