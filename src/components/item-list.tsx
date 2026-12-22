import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "cn";
import { areas } from "../areas.ts";
import { categories, categoryIds, type Item } from "../items.ts";
import { GameIcon } from "./game-icon.tsx";

interface ItemListProps {
  counted: Item[];
  visible: Item[];
  found: Set<string>;
  selected: string | null;
  onToggle: (id: string) => void;
  onSelect: (id: string) => void;
}

export const ItemList = ({
  counted,
  visible,
  found,
  selected,
  onToggle,
  onSelect,
}: ItemListProps) => {
  if (!visible.length)
    return (
      <p className="py-8 text-center text-muted-foreground">
        No items match. Clear a filter to see more.
      </p>
    );

  return categoryIds.map((id) => {
    const rows = visible.filter((item) => item.cat === id);
    if (!rows.length) return null;
    const all = counted.filter((item) => item.cat === id);
    return (
      <section key={id}>
        <h2 className="sticky top-0 z-10 flex items-center gap-2 bg-card py-2 font-display text-lg">
          <GameIcon icon={categories[id].icon} className="size-6" />
          {categories[id].name}
          <span className="ml-auto font-sans text-sm text-muted-foreground lining-nums tabular-nums">
            {all.filter((item) => found.has(item.id)).length} of {all.length}
          </span>
        </h2>
        <ul className="gap-x-6 md:max-lg:grid md:max-lg:grid-cols-2">
          {rows.map((item) => (
            <li
              key={item.id}
              className={cn(
                "-mx-2 flex items-center rounded-md hover:bg-accent/50",
                selected === item.id && "bg-accent",
              )}
            >
              <label className="grid size-10 shrink-0 cursor-pointer place-items-center">
                <Checkbox
                  className="size-5"
                  aria-label={`Found: ${item.name}`}
                  checked={found.has(item.id)}
                  onCheckedChange={() => onToggle(item.id)}
                />
              </label>
              <button
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 py-1.5 pr-2 text-left"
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
                <span className="shrink-0 text-sm text-muted-foreground">
                  {areas[item.area].name}
                </span>
                <span className="w-9 shrink-0 text-right text-sm text-muted-foreground">
                  Act {item.act}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    );
  });
};
