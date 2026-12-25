import { cn } from "cn";
import { MapPin } from "lucide-react";
import { type ReactNode, useState } from "react";
import type { Item } from "../items.ts";
import { type Place, sectionsOf } from "../places.ts";
import { isLocked, type MapMarker } from "../progress.ts";
import { GameIcon } from "./game-icon.tsx";
import { ItemRow } from "./item-row.tsx";

interface SectionProps {
  name: string;
  icon?: string;
  count: number;
  children: ReactNode;
}

const Section = ({ name, icon, count, children }: SectionProps) => (
  <section>
    {name && (
      <h2 className="sticky top-0 z-10 flex items-center gap-1.5 bg-(--panel) px-4 pt-4 pb-2 text-sm font-medium first:pt-2">
        {icon && <GameIcon icon={icon} className="-my-1 size-7" />}
        {name}
        <span className="-mr-2 ml-auto w-8 shrink-0 text-center font-normal text-muted-foreground tabular-nums pointer-coarse:-mr-3.5 pointer-coarse:w-11">
          {count || ""}
        </span>
      </h2>
    )}
    <ul className="px-2 md:max-lg:grid md:max-lg:grid-cols-2">{children}</ul>
  </section>
);

interface ItemListProps {
  place: Place;
  items: Item[];
  markers: MapMarker[];
  found: Set<string>;
  unknown: Record<string, number>;
  selected: string | null;
  onToggle: (id: string) => void;
  onShow: (id: string) => void;
}

export const ItemList = ({
  place,
  items,
  markers,
  found,
  unknown,
  selected,
  onToggle,
  onShow,
}: ItemListProps) => {
  const [foundBefore] = useState(found);
  const [lockedBefore] = useState(
    () => new Set(items.filter((item) => isLocked(item, found, unknown))),
  );
  if (!items.length && !markers.length)
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        No items
      </p>
    );

  const row = (item: Item) => (
    <ItemRow
      key={item.id}
      item={item}
      found={found.has(item.id)}
      maybe={!found.has(item.id) && !!item.stack && item.stack in unknown}
      locked={isLocked(item, found, unknown)}
      selected={selected === item.id}
      action="Show on map"
      actionIcon={<MapPin />}
      onToggle={onToggle}
      onAction={onShow}
    />
  );
  const done = items.filter(({ id }) => foundBefore.has(id));

  return (
    <div className="pb-4">
      {markers.length > 0 && (
        <Section
          name={place === "marker" ? "" : "My markers"}
          count={markers.length}
        >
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
      {sectionsOf(
        items
          .filter(({ id }) => !foundBefore.has(id))
          .toSorted(
            (a, b) => Number(lockedBefore.has(a)) - Number(lockedBefore.has(b)),
          ),
        place,
      ).map(({ name, icon, items: rows }) => (
        <Section
          key={name}
          name={name}
          icon={icon}
          count={rows.filter(({ id }) => !found.has(id)).length}
        >
          {rows.map(row)}
        </Section>
      ))}
      {done.length > 0 && (
        <Section name="Found" count={done.length}>
          {done.map(row)}
        </Section>
      )}
    </div>
  );
};
