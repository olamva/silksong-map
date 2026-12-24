import { ChevronLeft, List, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast, Toaster } from "sonner";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CountsDialog } from "./components/counts-dialog.tsx";
import { FilterPanel } from "./components/filter-panel.tsx";
import { HubDetails } from "./components/hub-details.tsx";
import { ItemDetails } from "./components/item-details.tsx";
import { ItemList } from "./components/item-list.tsx";
import { MapView } from "./components/map-view.tsx";
import { MarkerDetails } from "./components/marker-details.tsx";
import { SaveScreen } from "./components/save-screen.tsx";
import { SaveSummary } from "./components/save-summary.tsx";
import { SettingsMenu } from "./components/settings-menu.tsx";
import type { Grouping } from "./groups.ts";
import { fillHubs, sameSpot } from "./hubs.ts";
import { items, stacks, steelItems } from "./items.ts";
import type { Point } from "./layout.ts";
import {
  completion,
  type Filters,
  inGame,
  markerIcons,
  matches,
  maxPercent,
  noFilters,
  toggleFound,
} from "./progress.ts";
import { progressOf } from "./saves.ts";
import { useSaves } from "./use-saves.ts";
import { useStored } from "./use-stored.ts";
import { useWideScreen } from "./use-wide-screen.ts";

export const App = () => {
  const wide = useWideScreen();
  const saves = useSaves();
  const { active: save, setProgress } = saves;
  const progress = useMemo(() => progressOf(save), [save]);
  const { found: marked, counts, markers } = progress;
  const [stored, setFilters] = useStored<Filters>(
    "silksong-filters",
    noFilters,
  );
  const [grouping, setGrouping] = useStored<Grouping>(
    "silksong-grouping",
    "area",
  );
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showList, setShowList] = useState(false);
  const [showCounts, setShowCounts] = useState(false);
  const [showSaves, setShowSaves] = useState(false);
  const [justFound, setJustFound] = useState<string | null>(null);
  const [focus, setFocus] = useState<(Point & { id: string }) | null>(null);
  const cameFromList = useRef(false);
  const listScroll = useRef(0);

  useEffect(() => {
    setShowDetails(false);
    setJustFound(null);
    toast.dismiss("stack");
  }, [save.id]);

  const filters = useMemo(
    () => ({ ...noFilters, ...stored, steel: save.steel, dlc: save.dlc }),
    [stored, save.steel, save.dlc],
  );
  const all = filters.steel ? steelItems : items;
  const counted = useMemo(
    () => all.filter((item) => inGame(item, filters)),
    [all, filters],
  );
  const {
    found,
    unknown,
    counts: known,
    total,
    percent,
    share,
  } = useMemo(() => completion(counted, progress), [counted, progress]);
  const visible = useMemo(
    () => counted.filter((item) => matches(item, filters, found, search)),
    [counted, filters, found, search],
  );
  const rosaries = useMemo(
    () =>
      counted
        .filter((item) =>
          matches(item, { ...filters, status: "missing" }, found, search),
        )
        .reduce((sum, item) => sum + (item.rosaries ?? 0), 0),
    [counted, filters, found, search],
  );
  const hubs = useMemo(
    () =>
      fillHubs(
        counted.filter((item) =>
          matches(item, { ...filters, status: "all" }, found, search),
        ),
      ),
    [counted, filters, found, search],
  );
  const active = showDetails ? selected : null;
  const listedMarkers = markers.filter(({ note }) =>
    note.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const max = maxPercent(counted, filters, found, unknown);
  const selectedItem = all.find((item) => item.id === selected);
  const selectedMarker = markers.find((marker) => marker.id === selected);
  const selectedHub = hubs.find((hub) => hub.id === selected);
  const itemHub =
    selectedItem && hubs.find((hub) => sameSpot(hub, selectedItem));

  const changeFilters = (next: Filters) => {
    setFilters(next);
    if (next.steel !== save.steel || next.dlc !== save.dlc)
      saves.setOptions({ steel: next.steel, dlc: next.dlc });
  };
  const setCount = (stack: string, count: number) =>
    setProgress((last) => ({ counts: { ...last.counts, [stack]: count } }));
  const toggle = (id: string) => {
    const item = all.find((entry) => entry.id === id)!;
    const next = toggleFound(counted, item, { found: marked, counts });
    const got = all.find((entry) => entry.id === item.gives) ?? item;
    const left =
      got.stack && !found.has(id) && !found.has(got.id) && unknown[got.stack];
    setJustFound(found.has(id) ? null : id);
    setProgress(() => next);
    if (got.stack && left) {
      const { stack } = got;
      const count = known[stack]!;
      toast(`${stacks[stack]}: ${count}`, {
        id: "stack",
        description: `${left - 1} not marked yet`,
        action: {
          label: `New, make it ${count + 1}`,
          onClick: () => setCount(stack, count + 1),
        },
      });
    }
  };
  const show = (id: string) => {
    setJustFound(null);
    setSelected(id);
    setShowDetails(true);
  };
  const showOnMap = (id: string) => {
    show(id);
    setFocus({
      ...(markers.find((marker) => marker.id === id) ??
        all.find((item) => item.id === id)!),
    });
  };
  const closeDetails = () => {
    setShowDetails(false);
    if (cameFromList.current) setShowList(true);
    cameFromList.current = false;
  };

  const summary = (
    <header className="flex items-center gap-2 px-4 py-3">
      <h1 className="sr-only">Silksong Map</h1>
      <SaveSummary
        name={save.name}
        steel={save.steel}
        percent={percent}
        total={total}
        share={share}
        max={max}
        onOpen={() => setShowSaves(true)}
      />
      {!wide && (
        <Button
          size="lg"
          className="ml-2 h-11"
          onClick={() => {
            cameFromList.current = false;
            setShowDetails(false);
            setShowList(true);
          }}
        >
          <List aria-hidden />
          List
        </Button>
      )}
      <SettingsMenu
        filters={filters}
        progress={progress}
        onFilters={changeFilters}
        onReplace={(next) => setProgress(() => next)}
        onCounts={() => setShowCounts(true)}
      />
    </header>
  );
  const list = (
    <>
      <FilterPanel
        counted={counted}
        rosaries={rosaries}
        filters={filters}
        search={search}
        grouping={grouping}
        onGrouping={setGrouping}
        onFilters={changeFilters}
        onSearch={setSearch}
      />
      <ScrollArea
        className="mt-2 min-h-0 flex-1"
        viewportRef={(viewport) => {
          if (!viewport) return;
          viewport.scrollTop = listScroll.current;
          viewport.onscroll = () => (listScroll.current = viewport.scrollTop);
        }}
      >
        <ItemList
          grouping={grouping}
          counted={counted}
          visible={visible}
          markers={listedMarkers}
          found={found}
          unknown={unknown}
          selected={active}
          onToggle={toggle}
          onShow={(id) => {
            cameFromList.current = !wide;
            showOnMap(id);
            setShowList(false);
          }}
        />
      </ScrollArea>
    </>
  );
  const details = selectedMarker ? (
    <MarkerDetails
      key={selectedMarker.id}
      marker={selectedMarker}
      onChange={(next) =>
        setProgress((last) => ({
          markers: last.markers.map((marker) =>
            marker.id === next.id ? next : marker,
          ),
        }))
      }
      onDelete={() => {
        setProgress((last) => ({
          markers: last.markers.filter(({ id }) => id !== selectedMarker.id),
        }));
        closeDetails();
      }}
    />
  ) : selectedHub ? (
    <HubDetails
      key={selectedHub.id}
      hub={selectedHub}
      found={found}
      unknown={unknown}
      onToggle={toggle}
      onShow={show}
    />
  ) : (
    selectedItem && (
      <>
        {itemHub && (
          <Button
            variant="ghost"
            className="mt-2 -mb-2 ml-2 pointer-coarse:h-11"
            onClick={() => show(itemHub.id)}
          >
            <ChevronLeft aria-hidden />
            {itemHub.name}
          </Button>
        )}
        <ItemDetails
          key={selectedItem.id}
          item={selectedItem}
          found={found}
          unknown={unknown}
          justFound={justFound === selectedItem.id}
          onToggle={() => toggle(selectedItem.id)}
          onShow={showOnMap}
        />
      </>
    )
  );
  const detailsName = selectedHub?.name ?? selectedItem?.name ?? "Marker";

  return (
    <div
      inert={!saves.ready}
      className="flex h-dvh flex-col-reverse inert:*:invisible lg:flex-row"
    >
      <aside className="flex shrink-0 flex-col border-t pb-[env(safe-area-inset-bottom)] [--panel:var(--background)] lg:w-96 lg:border-t-0 lg:border-r">
        {summary}
        {wide && list}
      </aside>
      <main className="relative min-h-0 min-w-0 flex-1">
        <MapView
          visible={visible}
          hubs={hubs}
          markers={markers}
          filters={filters}
          found={found}
          unknown={unknown}
          justFound={justFound}
          selected={active}
          itemHub={itemHub}
          focus={focus}
          onSelect={(id) => {
            cameFromList.current = false;
            show(id);
          }}
          onShown={(shown) => setFilters({ ...filters, shown })}
          onPlace={(x, y) => {
            const id = crypto.randomUUID();
            setProgress((last) => ({
              markers: [
                ...last.markers,
                { id, x, y, icon: markerIcons[0]!, note: "" },
              ],
            }));
            cameFromList.current = false;
            show(id);
          }}
        />
        {wide && showDetails && details && (
          <section
            aria-label={detailsName}
            className="absolute bottom-4 left-4 max-h-[calc(100%-2rem)] w-96 overflow-y-auto rounded-xl border bg-card shadow-lg"
          >
            {details}
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute top-2 right-2"
              aria-label="Close"
              onClick={closeDetails}
            >
              <X />
            </Button>
          </section>
        )}
      </main>
      {!wide && (
        <>
          <Drawer
            showSwipeHandle
            modal={false}
            disablePointerDismissal
            open={showDetails}
            onOpenChange={(open) => !open && closeDetails()}
          >
            <DrawerContent
              aria-label={detailsName}
              className="mx-auto max-w-md pb-[env(safe-area-inset-bottom)] sm:data-[swipe-direction=down]:border-x"
            >
              {details}
            </DrawerContent>
          </Drawer>
          <Drawer showSwipeHandle open={showList} onOpenChange={setShowList}>
            <DrawerContent className="[--drawer-content-height:calc(100dvh-4rem)]! [--drawer-content-max-height:none]! [--panel:var(--popover)]">
              <DrawerTitle className="sr-only">Items</DrawerTitle>
              <div className="flex min-h-0 flex-1 flex-col pt-4">{list}</div>
            </DrawerContent>
          </Drawer>
        </>
      )}
      <CountsDialog
        open={showCounts}
        counted={counted}
        found={found}
        unknown={unknown}
        onOpenChange={setShowCounts}
        onCount={setCount}
      />
      <SaveScreen
        wide={wide}
        open={showSaves}
        saves={saves.live.length ? saves.live : [save]}
        active={save}
        status={saves.status}
        onOpenChange={setShowSaves}
        onSelect={saves.select}
        onAdd={saves.add}
        onRename={saves.rename}
        onRemove={saves.remove}
      />
      <Toaster theme="dark" position="top-center" />
    </div>
  );
};
