import { ChevronDown, ChevronUp, Download, Upload } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import type { AreaId } from "./areas.ts";
import { FilterPanel } from "./components/filter-panel.tsx";
import { ItemCard } from "./components/item-card.tsx";
import { ItemList } from "./components/item-list.tsx";
import { MapView } from "./components/map-view.tsx";
import { items } from "./items.ts";
import {
  type Filters,
  gamePercent,
  inContent,
  matches,
  noFilters,
  parseProgress,
} from "./progress.ts";
import { useStored } from "./use-stored.ts";

const save = (found: string[]) => {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify({ found }, null, 2)], {
      type: "application/json",
    }),
  );
  Object.assign(document.createElement("a"), {
    href: url,
    download: "silksong-progress.json",
  }).click();
  URL.revokeObjectURL(url);
};

export const App = () => {
  const [foundIds, setFoundIds] = useStored<string[]>("silksong-found", []);
  const [stored, setFilters] = useStored<Filters>(
    "silksong-filters",
    noFilters,
  );
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ id: string } | null>(null);
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);

  const filters = useMemo(() => ({ ...noFilters, ...stored }), [stored]);
  const found = useMemo(() => new Set(foundIds), [foundIds]);
  const counted = useMemo(
    () => items.filter((item) => inContent(item, filters.content)),
    [filters.content],
  );
  const visible = useMemo(
    () => items.filter((item) => matches(item, filters, found, search)),
    [filters, found, search],
  );
  const total = gamePercent(counted);
  const percent = gamePercent(counted.filter((item) => found.has(item.id)));
  const selectedItem = items.find((item) => item.id === selected);

  const toggle = (id: string) =>
    setFoundIds((ids) =>
      ids.includes(id) ? ids.filter((entry) => entry !== id) : [...ids, id],
    );
  const selectArea = useCallback(
    (id: AreaId) =>
      setFilters((current) => ({
        ...current,
        area: current.area === id ? "" : id,
      })),
    [setFilters],
  );
  const load = async (file: File | undefined) => {
    if (!file) return;
    try {
      const ids = parseProgress(await file.text(), items);
      if (
        foundIds.length &&
        !confirm("Replace your current progress with this file?")
      )
        return;
      setFoundIds(ids);
      setMessage(`${ids.length} found items imported.`);
    } catch {
      setMessage("Import failed. Select a JSON file that this page exported.");
    }
  };

  return (
    <div className="flex h-dvh flex-col lg:flex-row-reverse">
      <main className="relative min-h-0 min-w-0 flex-1">
        <MapView
          counted={counted}
          visible={visible}
          found={found}
          selected={selected}
          focus={focus}
          area={filters.area}
          onSelectItem={setSelected}
          onSelectArea={selectArea}
        />
        {selectedItem && (
          <ItemCard
            item={selectedItem}
            found={found.has(selectedItem.id)}
            onToggle={() => toggle(selectedItem.id)}
            onClose={() => setSelected(null)}
          />
        )}
      </main>
      <aside
        data-open={open}
        className="group flex min-h-0 shrink-0 flex-col bg-panel pb-[env(safe-area-inset-bottom)] data-[open=true]:h-[72dvh] lg:h-full! lg:w-96 xl:w-[27rem]"
      >
        <header className="px-4 py-3 lg:pt-4">
          <div className="flex items-end justify-between gap-3">
            <h1 className="font-display text-2xl leading-none">Silksong Map</h1>
            <p className="font-display text-3xl leading-none lining-nums tabular-nums">
              {percent}%
              <span className="ml-1.5 text-base text-muted">of {total}%</span>
            </p>
          </div>
          <progress
            className="thread mt-2.5"
            aria-label="Completion"
            value={percent}
            max={total}
          />
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <p className="text-sm text-muted">
              {counted.filter((item) => found.has(item.id)).length} of{" "}
              {counted.length} items found
            </p>
            <button
              className="button lg:hidden"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? "Show map" : "List and filters"}
              {open ? (
                <ChevronDown size={16} aria-hidden />
              ) : (
                <ChevronUp size={16} aria-hidden />
              )}
            </button>
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 group-data-[open=false]:max-lg:hidden">
          <FilterPanel
            filters={filters}
            search={search}
            onFilters={setFilters}
            onSearch={setSearch}
          />
          <div className="mt-2">
            <ItemList
              counted={counted}
              visible={visible}
              found={found}
              selected={selected}
              onToggle={toggle}
              onSelect={(id) => {
                setSelected(id);
                setFocus({ id });
                setOpen(false);
              }}
            />
          </div>
          <div className="mt-6 flex items-center gap-1 text-sm">
            <button className="button" onClick={() => save(foundIds)}>
              <Download size={14} aria-hidden /> Export
            </button>
            <label className="button relative focus-within:outline-2">
              <Upload size={14} aria-hidden /> Import
              <input
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={(event) => {
                  void load(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </label>
            <p role="status" className="ml-2">
              {message}
            </p>
          </div>
          <footer className="mt-4 text-sm text-muted">
            <p>
              Your progress stays in this browser. The marker positions come
              from the game files. The percent counts only complete masks and
              spools, as in the game.
            </p>
            <p className="mt-2">
              Data from{" "}
              <a
                className="underline"
                href="https://www.silksongchecklists.com"
              >
                Silksong Checklists
              </a>
              ,{" "}
              <a className="underline" href="https://hollowknight.wiki">
                Hollow Knight Wiki
              </a>
              , the linked guides,{" "}
              <a
                className="underline"
                href="https://github.com/betorzdev/pharloom-calculator"
              >
                Pharloom Calculator
              </a>{" "}
              and{" "}
              <a
                className="underline"
                href="https://github.com/mrtinotano/SilksongCompletionMap"
              >
                Silksong 107% Map
              </a>
              . This is a fan project. The map, icons and names are © Team
              Cherry.
            </p>
          </footer>
        </div>
      </aside>
    </div>
  );
};
