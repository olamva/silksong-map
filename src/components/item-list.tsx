import { cn } from "cn";
import { Checkbox } from "@/components/ui/checkbox";
import { type Grouping, groupings } from "../groups.ts";
import type { Item } from "../items.ts";
import { GameIcon } from "./game-icon.tsx";

interface ItemListProps {
  grouping: Grouping;
  counted: Item[];
  visible: Item[];
  found: Set<string>;
  selected: string | null;
  onToggle: (id: string) => void;
  onSelect: (id: string) => void;
}

export const ItemList = ({
  grouping,
  counted,
  visible,
  found,
  selected,
  onToggle,
  onSelect,
}: ItemListProps) => {
  if (!visible.length)
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        No items
      </p>
    );

  return groupings[grouping].map(({ name, icon, has }) => {
    const rows = visible.filter(has);
    if (!rows.length) return null;
    const all = counted.filter(has);
    return (
      <section key={name}>
        <h2 className="sticky top-0 z-10 flex items-center gap-1.5 bg-(--panel) px-4 pt-4 pb-2 text-sm font-medium">
          {icon && <GameIcon icon={icon} className="-my-1 size-7" />}
          {name}
          <span className="ml-auto font-normal text-muted-foreground tabular-nums">
            {all.filter((item) => found.has(item.id)).length}/{all.length}
          </span>
        </h2>
        <ul className="px-2 md:max-lg:grid md:max-lg:grid-cols-2">
          {rows.map((item) => (
            <li
              key={item.id}
              className={cn(
                "flex items-center rounded-md hover:bg-accent",
                selected === item.id && "bg-accent",
              )}
            >
              <label className="grid h-10 w-9 shrink-0 cursor-pointer place-items-center pointer-coarse:size-11">
                <Checkbox
                  aria-label={`Found: ${item.name}`}
                  checked={found.has(item.id)}
                  onCheckedChange={() => onToggle(item.id)}
                />
              </label>
              <button
                className="flex min-w-0 flex-1 items-center gap-2 self-stretch pr-2 text-left text-sm"
                onClick={() => onSelect(item.id)}
              >
                <GameIcon icon={item.icon} className="size-7" />
                <span
                  className={cn(
                    "min-w-0 flex-1 truncate",
                    found.has(item.id) && "text-muted-foreground line-through",
                  )}
                >
                  {item.name}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  });
};
