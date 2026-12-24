import { cn } from "cn";
import { MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { type Grouping, groupings } from "../groups.ts";
import type { Item } from "../items.ts";
import { isLocked, type MapMarker } from "../progress.ts";
import { GameIcon } from "./game-icon.tsx";
import { ItemRow } from "./item-row.tsx";

interface SectionProps {
  name: string;
  icon?: string;
  count: string;
  children: ReactNode;
}

const Section = ({ name, icon, count, children }: SectionProps) => (
  <section>
    <h2 className="sticky top-0 z-10 flex items-center gap-1.5 bg-(--panel) px-4 pt-4 pb-2 text-sm font-medium">
      {icon && <GameIcon icon={icon} className="-my-1 size-7" />}
      {name}
      <span className="ml-auto font-normal text-muted-foreground tabular-nums">
        {count}
      </span>
    </h2>
    <ul className="px-2 md:max-lg:grid md:max-lg:grid-cols-2">{children}</ul>
  </section>
);

interface ItemListProps {
  grouping: Grouping;
  counted: Item[];
  visible: Item[];
  markers: MapMarker[];
  found: Set<string>;
  unknown: Record<string, number>;
  selected: string | null;
  onToggle: (id: string) => void;
  onShow: (id: string) => void;
}

export const ItemList = ({
  grouping,
  counted,
  visible,
  markers,
  found,
  unknown,
  selected,
  onToggle,
  onShow,
}: ItemListProps) => {
  if (!visible.length && !markers.length)
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        No items
      </p>
    );

  return (
    <div className="pb-4">
      {markers.length > 0 && (
        <Section name="My markers" count={String(markers.length)}>
          {markers.map(({ id, icon, note }) => (
            <li key={id}>
              <button
                className={cn(
                  "flex h-10 w-full items-center gap-2 rounded-md px-2 text-left text-sm hover:bg-accent pointer-coarse:h-11",
                  selected === id && "bg-accent",
                )}
                onClick={() => onShow(id)}
              >
                <GameIcon icon={icon} className="size-7" />
                <span className="truncate">{note || "Marker"}</span>
              </button>
            </li>
          ))}
        </Section>
      )}
      {groupings[grouping].map(({ name, icon, has }) => {
        const rows = visible.filter(has);
        if (!rows.length) return null;
        const all = counted.filter(has);
        const stacks = new Set(all.map((item) => item.stack));
        const extra =
          grouping === "type"
            ? [...stacks].reduce((sum, id) => sum + (unknown[id!] ?? 0), 0)
            : 0;
        const have = all.filter((item) => found.has(item.id)).length + extra;
        return (
          <Section
            key={name}
            name={name}
            icon={icon}
            count={`${have}/${all.length}`}
          >
            {rows.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                found={found.has(item.id)}
                maybe={
                  !found.has(item.id) && !!item.stack && item.stack in unknown
                }
                locked={isLocked(item, found)}
                selected={selected === item.id}
                action="Show on map"
                actionIcon={<MapPin />}
                onToggle={onToggle}
                onAction={onShow}
              />
            ))}
          </Section>
        );
      })}
    </div>
  );
};
