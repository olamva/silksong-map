import { useEffect, useMemo, useState } from "react";
import { toast, Toaster } from "sonner";
import { BackButton } from "./components/back-button.tsx";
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
import { placeOf } from "./placements.ts";
import { type Group, inPlace, isTab, type Place, tabOf } from "./places.ts";
import {
  completion,
  inGame,
  markerIcons,
  matches,
  maxPercent,
  toggleFound,
  withoutRivals,
} from "./progress.ts";
import { progressOf, type Settings } from "./saves.ts";
import { useAddress } from "./use-address.ts";
import { useSaves } from "./use-saves.ts";
import { useWideScreen } from "./use-wide-screen.ts";

export const App = () => {
  const wide = useWideScreen();
  const saves = useSaves();
  const { active: save, setProgress } = saves;
  const progress = useMemo(() => progressOf(save), [save]);
  const { found: marked, counts, markers } = progress;
  const { address, selected, visit, go } = useAddress(save, saves.ready);
  const { act, steel, dlc, percentOnly, hidden, place, search, item } = address;
  const [sheet, setSheet] = useState<Level>("peek");
  const [trail, setTrail] = useState<(string | null)[]>([]);
  const [peek, setPeek] = useState(112);
  const [showCounts, setShowCounts] = useState(false);
  const [showSaves, setShowSaves] = useState(false);
  const [justFound, setJustFound] = useState<string | null>(null);
  const [focus, setFocus] = useState<(Point & { id: string }) | null>(null);

  useEffect(() => {
    setJustFound(null);
    toast.dismiss("stack");
  }, [save.id]);

  const filters = useMemo(() => ({ act, steel, dlc }), [act, steel, dlc]);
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
        (item) =>
          item.act <= act &&
          (act <= (item.lastAct ?? act) || found.has(item.id)) &&
          (!percentOnly || item.percent > 0),
      ),
    [counted, act, percentOnly, found],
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
  const max = maxPercent(counted, act, found, unknown);
  const selectedItem = all.find((item) => item.id === selected);
  const selectedMarker = markers.find((marker) => marker.id === selected);
  const selectedHub = hubs.find((hub) => hub.id === selected);
  const itemHub =
    selectedItem && hubs.find((hub) => sameSpot(hub, selectedItem));

  const setOptions = (options: Partial<Settings>) => {
    saves.setOptions(options);
    go(Object.fromEntries(Object.keys(options).map((key) => [key, undefined])));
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
  const root = () => (wide || sheet === "peek" ? [] : [null]);
  const show = (id: string, from: typeof trail = root()) => {
    setJustFound(null);
    setTrail(from);
    go({ item: id });
  };
  const focusOn = (id: string | null) => {
    const spot = [...markers, ...hubs, ...all].find((entry) => entry.id === id);
    if (spot) setFocus({ ...spot });
  };
  const showOnMap = (id: string, from?: typeof trail) => {
    show(id, from);
    focusOn(id);
  };
  useEffect(() => {
    setTrail(root());
    if (saves.ready) focusOn(item);
  }, [visit, saves.ready]);
  const closeDetails = () => go({ item: null });
  const goBack = () => {
    const last = trail.at(-1);
    if (last) showOnMap(last, trail.slice(0, -1));
    else closeDetails();
  };
  const path = [...trail, item];
  const back = trail.length > 0 && <BackButton onClick={goBack} />;
  const settle = () => setSheet((last) => (last === "full" ? "half" : last));
  const browse = (next: Place) => go({ place: next, search: "" });
  const enter = (group: Group) => {
    const [only, another] = reachable.filter(({ cat }) => cat === group);
    if (only && !another) return showOnMap(only.id);
    closeDetails();
    browse(group === place ? tabOf(place) : group);
  };

  const summary = (
    <SaveSummary
      name={save.name}
      steel={steel}
      percent={percent}
      total={total}
      share={share}
      max={max}
      act={act}
      onOpen={() => setShowSaves(true)}
    >
      <SettingsMenu
        options={filters}
        percentOnly={percentOnly}
        onAct={(next) => setOptions({ act: next })}
        onPercentOnly={(on) => setOptions({ percentOnly: on })}
        onOptions={setOptions}
        onCounts={() => setShowCounts(true)}
      />
    </SaveSummary>
  );
  const details = selectedMarker ? (
    <MarkerDetails
      key={selectedMarker.id}
      back={back}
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
      back={back}
      hub={selectedHub}
      found={found}
      unknown={unknown}
      onToggle={toggle}
      onShow={(id) => show(id, path)}
    />
  ) : (
    selectedItem && (
      <ItemDetails
        key={selectedItem.id}
        back={back}
        item={selectedItem}
        act={act}
        found={found}
        unknown={unknown}
        justFound={justFound === selectedItem.id}
        onToggle={() => toggle(selectedItem.id)}
        onShow={(id) => showOnMap(id, path)}
      />
    )
  );
  const active = details ? item : null;
  const list = (
    <Browse
      id={`${save.id} ${saves.ready} ${act}`}
      act={act}
      place={place}
      counted={counted}
      reachable={reachable}
      visible={visible}
      markers={markers}
      found={found}
      unknown={unknown}
      search={search}
      selected={active}
      onTab={browse}
      onEnter={enter}
      onBack={() => browse(tabOf(place))}
      onSearch={(next) => go({ search: next })}
      onSearchFocus={() => setSheet("full")}
      onToggle={toggle}
      onShow={showOnMap}
    />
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
      {!wide && (
        <BrowseSheet
          open={saves.ready}
          level={active ? "peek" : sheet}
          peek={peek}
          onLevel={setSheet}
          onPeek={setPeek}
          header={summary}
        >
          {list}
        </BrowseSheet>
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
          onHidden={(next) => setOptions({ hidden: next })}
          onPlace={(x, y) => {
            const id = crypto.randomUUID();
            setProgress((last) => ({
              markers: [
                ...last.markers,
                { id, x, y, icon: markerIcons[0]!, note: "" },
              ],
            }));
            if (hidden.includes("marker"))
              setOptions({
                hidden: hidden.filter((layer) => layer !== "marker"),
              });
            show(id);
          }}
        />
        <DetailsPanel
          wide={wide}
          open={saves.ready && !!active}
          name={detailsName}
          onClose={() => {
            closeDetails();
            setSheet("peek");
          }}
        >
          {details}
        </DetailsPanel>
      </main>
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
