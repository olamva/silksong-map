import { cn } from "cn";
import { categories, type Category, type Item } from "../items.ts";
import {
  type Group,
  groupName,
  groupsOf,
  inPlace,
  isArea,
  type Tab,
} from "../places.ts";
import { GameIcon } from "./game-icon.tsx";

const iconOf = (id: Category | "marker") =>
  id === "marker" ? "marker-a" : categories[id].icon;

interface PlaceIndexProps {
  tab: Tab;
  items: Item[];
  markers: number;
  found: Set<string>;
  unknown: Record<string, number>;
  onEnter: (group: Group) => void;
}

export const PlaceIndex = ({
  tab,
  items,
  markers,
  found,
  unknown,
  onEnter,
}: PlaceIndexProps) => {
  const groups: { id: Group; left: number }[] = groupsOf(tab).flatMap((id) => {
    const all = items.filter((item) => inPlace(item, id));
    if (!all.length) return [];
    const missing = all.filter((item) => !found.has(item.id));
    const counted = isArea(id)
      ? 0
      : [...new Set(missing.map(({ stack }) => stack))].reduce(
          (sum, stack) => sum + (unknown[stack!] ?? 0),
          0,
        );
    return [{ id, left: missing.length - counted }];
  });
  if (tab === "type" && markers) groups.push({ id: "marker", left: markers });
  const lists = [
    groups.filter(({ left }) => left),
    groups.filter(({ left }) => !left),
  ].filter((list) => list.length);

  return (
    <div className="grid gap-2 px-2 pb-4">
      {lists.map((list) => (
        <ul
          key={String(!list[0]!.left)}
          className={cn(
            "not-first:border-t not-first:pt-2",
            tab === "type"
              ? "grid grid-cols-[repeat(auto-fill,minmax(5rem,1fr))] gap-0.5"
              : "md:max-lg:grid md:max-lg:grid-cols-2",
          )}
        >
          {list.map(({ id, left }) => (
            <li key={id}>
              <button
                className={cn(
                  "relative flex w-full rounded-md outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50",
                  isArea(id)
                    ? "h-9 items-center px-2 text-left text-sm pointer-coarse:h-11"
                    : "h-17 flex-col items-center gap-1 px-1 pt-2 text-center text-xs leading-3.5",
                  !left && "opacity-50",
                )}
                onClick={() => onEnter(id)}
              >
                {!isArea(id) && (
                  <GameIcon icon={iconOf(id)} className="size-7" />
                )}
                {groupName(id)}
                <span
                  className={cn(
                    "text-muted-foreground tabular-nums",
                    isArea(id) ? "ml-auto" : "absolute top-1.5 right-2",
                  )}
                >
                  {left || ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
};
