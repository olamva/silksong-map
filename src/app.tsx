import { ChevronLeft } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast, Toaster } from "sonner";
import { Button } from "@/components/ui/button";
import { BrowseSheet, type Level } from "./components/browse-sheet.tsx";
import { Browse } from "./components/browse.tsx";
import { CountsDialog } from "./components/counts-dialog.tsx";
import { DetailsPanel } from "./components/details-panel.tsx";
import { HubDetails } from "./components/hub-details.tsx";
import { ItemDetails } from "./components/item-details.tsx";
import { MapView } from "./components/map-view.tsx";
import { MarkerDetails } from "./components/marker-details.tsx";
import { SaveScreen } from "./components/save-screen.tsx";
import { SaveSummary } from "./components/save-summary.tsx";
import { SettingsMenu } from "./components/settings-menu.tsx";
import { fillHubs, sameSpot } from "./hubs.ts";
import { items, stacks, steelItems } from "./items.ts";
import type { Point } from "./layout.ts";
import type { MapLayer } from "./pins.ts";
import { placeOf } from "./placements.ts";
import { type Group, inPlace, isTab, type Tab } from "./places.ts";
import {
  completion,
  inGame,
  markerIcons,
  matches,
  maxPercent,
  toggleFound,
  withoutRivals,
} from "./progress.ts";
import { progressOf } from "./saves.ts";
import { goTo, usePlace } from "./use-place.ts";
import { useSaves } from "./use-saves.ts";
import { useStored } from "./use-stored.ts";
import { useWideScreen } from "./use-wide-screen.ts";

export const App = () => {
  const wide = useWideScreen();
  const saves = useSaves();
  const { active: save, setProgress } = saves;
  const progress = useMemo(() => progressOf(save), [save]);
  const { found: marked, counts, markers } = progress;
  const [act, setAct] = useStored("silksong-act", 3);
  const [hidden, setHidden] = useStored<MapLayer[]>("silksong-hidden", []);
  const [percentOnly, setPercentOnly] = useStored(
    "silksong-percent-only",
    false,
  );
  const place = usePlace();
  const [tab, setTab] = useState<Tab>("type");
  const [sheet, setSheet] = useState<Level>("peek");
  const [peek, setPeek] = useState(112);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showCounts, setShowCounts] = useState(false);
  const [showSaves, setShowSaves] = useState(false);
  const [justFound, setJustFound] = useState<string | null>(null);
  const [focus, setFocus] = useState<(Point & { id: string }) | null>(null);

  useEffect(() => {
    setShowDetails(false);
    setJustFound(null);
    toast.dismiss("stack");
  }, [save.id]);
  useEffect(() => {
    if (isTab(place)) setTab(place);
    setSearch("");
  }, [place]);

  const filters = useMemo(
    () => ({ act, steel: save.steel, dlc: save.dlc }),
    [act, save.steel, save.dlc],
  );
  const all = filters.steel ? steelItems : items;
  const counted = useMemo(
    () =>
      withoutRivals(
        all.filter((item) => inGame(item, filters)),
        marked,
      ),
    [all, filters, marked],
  );
  const {
    found,
    unknown,
    counts: known,
    total,
    percent,
    share,
  } = useMemo(() => completion(counted, progress), [counted, progress]);
  const reachable = useMemo(
    () =>
      counted.filter(
        (item) => item.act <= act && (!percentOnly || item.percent > 0),
      ),
    [counted, act, percentOnly],
  );
  const visible = useMemo(
    () =>
      reachable.filter((item) => inPlace(item, place) && matches(item, search)),
    [reachable, place, search],
  );
  const hubs = useMemo(() => fillHubs(visible), [visible]);
  const mapped = useMemo(
    () =>
      hidden.includes("found")
        ? visible.filter(({ id }) => !found.has(id))
        : visible,
    [visible, hidden, found],
  );
  const frame = useMemo(() => {
    if (isTab(place)) return null;
    return place === "marker"
      ? markers
      : reachable
          .filter((item) => inPlace(item, place))
          .map((item) => placeOf(item.id, item));
  }, [place, act, save.id, saves.ready]);
  const active = showDetails ? selected : null;
  const max = maxPercent(counted, act, found, unknown);
  const selectedItem = all.find((item) => item.id === selected);
  const selectedMarker = markers.find((marker) => marker.id === selected);
  const selectedHub = hubs.find((hub) => hub.id === selected);
  const itemHub =
    selectedItem && hubs.find((hub) => sameSpot(hub, selectedItem));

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
  const closeDetails = () => setShowDetails(false);
  const settle = () => setSheet((last) => (last === "full" ? "half" : last));
  const enter = (group: Group) => {
    const [only, another] = reachable.filter(({ cat }) => cat === group);
    if (only && !another) return showOnMap(only.id);
    setShowDetails(false);
    goTo(group === place ? tab : group);
  };

  const summary = (
    <SaveSummary
      name={save.name}
      steel={save.steel}
      percent={percent}
      total={total}
      share={share}
      max={max}
      onOpen={() => setShowSaves(true)}
    >
      <SettingsMenu
        options={filters}
        percentOnly={percentOnly}
        onAct={setAct}
        onPercentOnly={setPercentOnly}
        onOptions={saves.setOptions}
        onCounts={() => setShowCounts(true)}
      />
    </SaveSummary>
  );
  const list = (
    <Browse
      id={`${save.id} ${saves.ready} ${act}`}
      act={act}
      place={place}
      reachable={reachable}
      visible={visible}
      markers={markers}
      found={found}
      unknown={unknown}
      search={search}
      selected={active}
      onTab={goTo}
      onEnter={enter}
      onBack={() => goTo(tab)}
      onSearch={setSearch}
      onSearchFocus={() => setSheet("full")}
      onToggle={toggle}
      onShow={showOnMap}
    />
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
          act={act}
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
    <div inert={!saves.ready} className="flex h-dvh inert:*:invisible">
      {wide && (
        <aside className="flex w-96 shrink-0 flex-col border-r [--panel:var(--background)]">
          {summary}
          {list}
        </aside>
      )}
      <main
        className="relative min-h-0 min-w-0 flex-1"
        style={{ marginBottom: wide ? 0 : peek - 14 }}
      >
        <MapView
          visible={mapped}
          hubs={hubs}
          markers={markers}
          filters={filters}
          found={found}
          unknown={unknown}
          justFound={justFound}
          selected={active}
          itemHub={itemHub}
          place={place}
          hidden={hidden}
          covered={wide || sheet === "peek" ? 0 : 0.5}
          frame={frame}
          focus={focus}
          onSelect={show}
          onEnter={(group) => {
            settle();
            enter(group);
          }}
          onHidden={setHidden}
          onPlace={(x, y) => {
            const id = crypto.randomUUID();
            setProgress((last) => ({
              markers: [
                ...last.markers,
                { id, x, y, icon: markerIcons[0]!, note: "" },
              ],
            }));
            setHidden((last) => last.filter((layer) => layer !== "marker"));
            show(id);
          }}
        />
        <DetailsPanel
          wide={wide}
          open={showDetails}
          name={detailsName}
          onClose={closeDetails}
        >
          {details}
        </DetailsPanel>
      </main>
      {!wide && (
        <BrowseSheet
          open={saves.ready}
          level={showDetails ? "peek" : sheet}
          peek={peek}
          onLevel={setSheet}
          onPeek={setPeek}
          header={summary}
        >
          {list}
        </BrowseSheet>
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
        progress={progress}
        status={saves.status}
        onOpenChange={setShowSaves}
        onSelect={saves.select}
        onAdd={saves.add}
        onRename={saves.rename}
        onRemove={saves.remove}
        onReplace={(next) => setProgress(() => next)}
      />
      <Toaster theme="dark" position="top-center" />
    </div>
  );
};
