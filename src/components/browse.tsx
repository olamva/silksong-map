import { cn } from "cn";
import { useRef, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { type Item, paysIn, rosariesIn } from "../items.ts";
import { type Group, isTab, type Place, type Tab } from "../places.ts";
import { type MapMarker, missingWithRequired } from "../progress.ts";
import { FilterPanel } from "./filter-panel.tsx";
import { ItemList } from "./item-list.tsx";
import { PlaceIndex } from "./place-index.tsx";

const depth = (place: Place) => (isTab(place) ? Number(place === "area") : 2);

interface BrowseProps {
  id: string;
  act: number;
  place: Place;
  counted: Item[];
  reachable: Item[];
  visible: Item[];
  markers: MapMarker[];
  found: Set<string>;
  unknown: Record<string, number>;
  search: string;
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
  counted,
  reachable,
  visible,
  markers,
  found,
  unknown,
  search,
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
  const [step, setStep] = useState({ from: place, to: place });
  if (step.to !== place) setStep({ from: step.to, to: place });
  const { from } = step;
  const enter =
    from !== place &&
    `animate-in duration-250 ease-out fade-in-50 motion-reduce:animate-none ${
      depth(place) < depth(from)
        ? "slide-in-from-left-8"
        : "slide-in-from-right-8"
    }`;
  const term = search.trim().toLowerCase();
  const key = `${id} ${place} ${!!term}`;
  const listed =
    place === "marker" || (isTab(place) && term)
      ? markers.filter(({ note }) => note.toLowerCase().includes(term))
      : [];
  const missing = visible.filter((item) => !found.has(item.id));
  const required = missingWithRequired(counted, visible, found);
  const total = (rosaries: typeof rosariesIn) =>
    [...visible, ...required].some((item) => rosaries(item, act))
      ? required.reduce((sum, item) => sum + rosaries(item, act), 0)
      : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-x-clip">
      <FilterPanel
        place={place}
        enter={(!(isTab(place) && isTab(from)) && enter) || undefined}
        missing={listed.length + missing.length}
        cost={total(rosariesIn)}
        rewards={total(paysIn)}
        search={search}
        onTab={onTab}
        onBack={onBack}
        onSearch={onSearch}
        onSearchFocus={onSearchFocus}
      />
      <div key={place} className={cn("flex min-h-0 flex-1 flex-col", enter)}>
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
          <div className="pb-(--offscreen)">
            {isTab(place) && !term ? (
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
      </div>
    </div>
  );
};
