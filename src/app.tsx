import { List, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Toaster } from "sonner";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FilterPanel } from "./components/filter-panel.tsx";
import { ItemDetails } from "./components/item-details.tsx";
import { ItemList } from "./components/item-list.tsx";
import { MapView } from "./components/map-view.tsx";
import { SaveMenu } from "./components/save-menu.tsx";
import { SettingsMenu } from "./components/settings-menu.tsx";
import type { Grouping } from "./groups.ts";
import { items, steelItems } from "./items.ts";
import {
  type Filters,
  gamePercent,
  inGame,
  matches,
  noFilters,
} from "./progress.ts";
import { foundIds } from "./saves.ts";
import { useSaves } from "./use-saves.ts";
import { useStored } from "./use-stored.ts";
import { useWideScreen } from "./use-wide-screen.ts";

export const App = () => {
  const wide = useWideScreen();
  const saves = useSaves();
  const { active: save, setFound } = saves;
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
  const [justFound, setJustFound] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ id: string } | null>(null);

  const filters = useMemo(
    () => ({ ...noFilters, ...stored, steel: save.steel, dlc: save.dlc }),
    [stored, save.steel, save.dlc],
  );
  const found = useMemo(() => new Set(foundIds(save)), [save]);
  const all = filters.steel ? steelItems : items;
  const counted = useMemo(
    () => all.filter((item) => inGame(item, filters)),
    [all, filters],
  );
  const visible = useMemo(
    () => counted.filter((item) => matches(item, filters, found, search)),
    [counted, filters, found, search],
  );
  const total = gamePercent(counted);
  const percent = gamePercent(counted.filter((item) => found.has(item.id)));
  const selectedItem = all.find((item) => item.id === selected);
  const active = showDetails ? selected : null;

  const toggle = (id: string) => {
    setJustFound(found.has(id) ? null : id);
    setFound((ids) =>
      ids.includes(id) ? ids.filter((entry) => entry !== id) : [...ids, id],
    );
  };
  const changeFilters = (next: Filters) => {
    setFilters(next);
    if (next.steel !== save.steel || next.dlc !== save.dlc)
      saves.setOptions({ steel: next.steel, dlc: next.dlc });
  };
  const show = (id: string) => {
    setJustFound(null);
    setSelected(id);
    setShowDetails(true);
  };

  const summary = (
    <header className="flex items-center gap-2 px-4 py-3">
      <h1 className="sr-only">Silksong Map</h1>
      <div className="min-w-0 flex-1">
        <SaveMenu
          saves={saves.live}
          active={save}
          status={saves.status}
          onSelect={(id) => {
            setJustFound(null);
            saves.select(id);
          }}
          onAdd={saves.add}
          onRename={saves.rename}
          onRemove={saves.remove}
        />
        <p className="mt-1 mb-2 text-2xl leading-none font-semibold tabular-nums">
          {percent}%
          <span className="ml-1 text-sm font-normal text-muted-foreground">
            / {total}%
          </span>
        </p>
        <Progress aria-label="Completion" value={(percent / total) * 100} />
      </div>
      {!wide && (
        <Button
          size="lg"
          className="ml-2 h-11"
          onClick={() => {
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
        found={[...found]}
        onFilters={changeFilters}
        onReplace={(ids) => setFound(() => ids)}
      />
    </header>
  );
  const list = (
    <>
      <FilterPanel
        counted={counted}
        filters={filters}
        search={search}
        grouping={grouping}
        onGrouping={setGrouping}
        onFilters={changeFilters}
        onSearch={setSearch}
      />
      <ScrollArea className="mt-2 min-h-0 flex-1">
        <ItemList
          grouping={grouping}
          counted={counted}
          visible={visible}
          found={found}
          selected={active}
          onToggle={toggle}
          onSelect={(id) => {
            show(id);
            setFocus({ id });
            setShowList(false);
          }}
        />
      </ScrollArea>
    </>
  );
  const details = selectedItem && (
    <ItemDetails
      key={selectedItem.id}
      item={selectedItem}
      found={found.has(selectedItem.id)}
      justFound={justFound === selectedItem.id}
      onToggle={() => toggle(selectedItem.id)}
    />
  );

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
          found={found}
          justFound={justFound}
          selected={active}
          focus={focus}
          onSelect={show}
        />
        {wide && showDetails && details && (
          <section
            aria-label={selectedItem.name}
            className="absolute bottom-4 left-4 w-96 rounded-xl border bg-card shadow-lg"
          >
            {details}
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute top-2 right-2"
              aria-label="Close"
              onClick={() => setShowDetails(false)}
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
            onOpenChange={setShowDetails}
          >
            <DrawerContent
              aria-label={selectedItem?.name}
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
      <Toaster theme="dark" position="top-center" />
    </div>
  );
};
