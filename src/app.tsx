import { ChevronDown, ChevronUp, Download, Upload } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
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
  const [pending, setPending] = useState<string[] | null>(null);
  const picker = useRef<HTMLInputElement>(null);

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
  const replace = (ids: string[]) => {
    setFoundIds(ids);
    setMessage(`${ids.length} found items imported.`);
  };
  const load = async (file: File | undefined) => {
    if (!file) return;
    try {
      const ids = parseProgress(await file.text(), items);
      if (foundIds.length) setPending(ids);
      else replace(ids);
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
        className="group flex min-h-0 shrink-0 flex-col bg-card pb-[env(safe-area-inset-bottom)] data-[open=true]:h-[72dvh] lg:h-full! lg:w-96 xl:w-[27rem]"
      >
        <header className="px-4 py-3 lg:pt-4">
          <div className="flex items-end justify-between gap-3">
            <h1 className="font-display text-2xl leading-none">Silksong Map</h1>
            <p className="font-display text-3xl leading-none lining-nums tabular-nums">
              {percent}%
              <span className="ml-1.5 text-base text-muted-foreground">
                of {total}%
              </span>
            </p>
          </div>
          <Progress
            className="mt-2.5 bg-background *:bg-foreground"
            aria-label="Completion"
            value={(percent / total) * 100}
          />
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {counted.filter((item) => found.has(item.id)).length} of{" "}
              {counted.length} items found
            </p>
            <Button
              variant="secondary"
              className="lg:hidden pointer-coarse:h-11"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? "Show map" : "List and filters"}
              {open ? <ChevronDown aria-hidden /> : <ChevronUp aria-hidden />}
            </Button>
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
            <Button variant="secondary" onClick={() => save(foundIds)}>
              <Download aria-hidden /> Export
            </Button>
            <Button variant="secondary" onClick={() => picker.current!.click()}>
              <Upload aria-hidden /> Import
            </Button>
            <input
              ref={picker}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(event) => {
                void load(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <p role="status" className="ml-2">
              {message}
            </p>
          </div>
          <footer className="mt-4 text-sm text-muted-foreground">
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
      <AlertDialog
        open={pending !== null}
        onOpenChange={(shown) => !shown && setPending(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace your progress?</AlertDialogTitle>
            <AlertDialogDescription>
              The file has {pending?.length} found items. Your current progress
              has {foundIds.length}. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep current progress</AlertDialogCancel>
            <AlertDialogAction onClick={() => pending && replace(pending)}>
              Replace progress
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
