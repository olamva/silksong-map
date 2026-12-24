import { useEffect, useMemo, useRef, useState } from "react";
import type { Progress } from "./progress.ts";
import {
  adoptGuests,
  createSave,
  deleteSave,
  lastUsed,
  liveSaves,
  mergeSaves,
  progressOf,
  type Save,
  type Saves,
  withProgress,
} from "./saves.ts";
import { read, useStored } from "./use-stored.ts";

export type SyncStatus = "guest" | "syncing" | "synced" | "offline";

const guestKey = "silksong-saves";
export const oldAct = read("silksong-act", 3);
const account = document.cookie.match(/(?:^|; )account=(\w+)/)?.[1];

const readGuests = (): Saves => {
  const guests = read<Saves | null>(guestKey, null);
  if (guests) return guests;
  const progress: Progress = {
    found: read("silksong-found", []),
    counts: read("silksong-counts", {}),
    markers: read("silksong-markers", []),
  };
  if (!Object.values(progress).some((part) => Object.keys(part).length))
    return {};
  const { steel = false, dlc = true } = read<Partial<Save>>(
    "silksong-filters",
    {},
  );
  const save = withProgress(
    { ...createSave("Save 1"), act: oldAct, steel, dlc },
    progress,
  );
  return { [save.id]: save };
};

const requestSync = async (saves: Saves) => {
  const response = await fetch("/api/saves", {
    method: "POST",
    body: JSON.stringify(saves),
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Sync returned ${response.status}`);
  return (await response.json()) as Saves;
};

export const useSaves = () => {
  const [saves, setSaves] = useStored<Saves>(
    account ? `${guestKey}-${account}` : guestKey,
    account ? {} : readGuests,
  );
  const [activeId, setActiveId] = useStored("silksong-active", "");
  const [status, setStatus] = useState<SyncStatus>(
    account ? "syncing" : "guest",
  );
  const [edits, setEdits] = useState(0);
  const latest = useRef(saves);
  useEffect(() => {
    latest.current = saves;
  }, [saves]);

  useEffect(() => {
    if (!account) return;
    const sync = async () => {
      try {
        const remote = await requestSync(latest.current);
        if (!remote) return setStatus("guest");
        const result = adoptGuests(
          mergeSaves(latest.current, remote),
          readGuests(),
        );
        setSaves((local) => mergeSaves(local, result.saves));
        localStorage.setItem(guestKey, JSON.stringify(result.guests));
        if (result.adopted) setEdits((count) => count + 1);
        setStatus("synced");
      } catch (error) {
        console.error(error);
        setStatus("offline");
      }
    };
    const run = () => void sync();
    const timer = setTimeout(run, edits ? 500 : 0);
    document.addEventListener("visibilitychange", run);
    window.addEventListener("online", run);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("online", run);
    };
  }, [edits, setSaves]);

  const live = useMemo(() => liveSaves(saves), [saves]);
  const blank = useMemo(() => createSave("Save 1"), [saves]);
  const active =
    live.find((save) => save.id === activeId) ??
    live.toSorted((a, b) => lastUsed(b) - lastUsed(a))[0] ??
    blank;

  const edit = (change: (saves: Saves) => Saves) => {
    setSaves(change);
    setEdits((count) => count + 1);
  };
  const put = (id: string, change: (saves: Saves) => Save) =>
    edit((all) => ({ ...all, [id]: change(all) }));
  const updateActive = (change: (save: Save) => Save) => {
    put(active.id, (all) => change(all[active.id] ?? active));
    setActiveId(active.id);
  };

  return {
    live,
    active,
    status,
    ready: status !== "syncing" || live.length > 0,
    select: setActiveId,
    add: (name: string) => {
      const save = createSave(name);
      edit((all) => ({ [active.id]: active, ...all, [save.id]: save }));
      setActiveId(save.id);
      return save.id;
    },
    rename: (save: Save, name: string) =>
      put(save.id, (all) => ({
        ...(all[save.id] ?? save),
        name,
        at: Date.now(),
      })),
    remove: (save: Save) => put(save.id, () => deleteSave(save)),
    setOptions: (options: Partial<Pick<Save, "act" | "steel" | "dlc">>) =>
      updateActive((save) => ({ ...save, ...options, at: Date.now() })),
    setProgress: (change: (progress: Progress) => Partial<Progress>) =>
      updateActive((save) => {
        const progress = progressOf(save);
        return withProgress(save, { ...progress, ...change(progress) });
      }),
  };
};
