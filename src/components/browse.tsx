import { useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { type Item, type Kind, rosariesIn } from "../items.ts";
import { type Group, isTab, type Place, type Tab } from "../places.ts";
import type { MapMarker } from "../progress.ts";
import { FilterPanel } from "./filter-panel.tsx";
import { ItemList } from "./item-list.tsx";
import { PlaceIndex } from "./place-index.tsx";

interface BrowseProps {
  id: string;
  act: number;
  place: Place;
  reachable: Item[];
  visible: Item[];
  markers: MapMarker[];
  found: Set<string>;
  unknown: Record<string, number>;
  search: string;
  hiddenKinds: Kind[];
  onHiddenKinds: (hidden: Kind[]) => void;
  selected: string | null;
  onTab: (tab: Tab) => void;
  onEnter: (group: Group) => void;
  onBack: () => void;
  onSearch: (search: string) => void;
  onSearchFocus: () => void;
  onToggle: (id: string) => void;
  onShow: (id: string) => void;
}

export const Browse = ({
  id,
  act,
  place,
  reachable,
  visible,
  markers,
  found,
  unknown,
  search,
  hiddenKinds,
  onHiddenKinds,
  selected,
  onTab,
  onEnter,
  onBack,
  onSearch,
  onSearchFocus,
  onToggle,
  onShow,
}: BrowseProps) => {
  const scrolled = useRef<Record<string, number>>({});
  const term = search.trim().toLowerCase();
  const key = `${id} ${place} ${!!term}`;
  const listed =
    place === "marker" || (isTab(place) && term)
      ? markers.filter(({ note }) => note.toLowerCase().includes(term))
      : [];
  const missing = visible.filter((item) => !found.has(item.id));

  return (
    <>
      <FilterPanel
        place={place}
        missing={listed.length + missing.length}
        rosaries={
          visible.some((item) => rosariesIn(item, act))
            ? missing.reduce((sum, item) => sum + rosariesIn(item, act), 0)
            : null
        }
        search={search}
        hiddenKinds={hiddenKinds}
        onHiddenKinds={onHiddenKinds}
        onTab={onTab}
        onBack={onBack}
        onSearch={onSearch}
        onSearchFocus={onSearchFocus}
      />
      <ScrollArea
        key={key}
        className="mt-2 min-h-0 flex-1"
        viewportRef={(viewport) => {
          if (!viewport) return;
          viewport.scrollTop = scrolled.current[key] ?? 0;
          viewport.onscroll = () =>
            (scrolled.current[key] = viewport.scrollTop);
        }}
      >
        <div className="pb-(--drawer-snap-point-offset)">
          {isTab(place) &&
          !term &&
          (reachable.length || (place === "type" && markers.length)) ? (
            <PlaceIndex
              tab={place}
              items={reachable}
              markers={markers.length}
              found={found}
              unknown={unknown}
              onEnter={onEnter}
            />
          ) : (
            <ItemList
              place={place}
              items={visible}
              markers={listed}
              found={found}
              unknown={unknown}
              selected={selected}
              onToggle={onToggle}
              onShow={onShow}
            />
          )}
        </div>
      </ScrollArea>
    </>
  );
};
