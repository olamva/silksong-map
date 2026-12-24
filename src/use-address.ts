import { useEffect, useRef, useState } from "react";
import {
  type Address,
  type Preferences,
  readAddress,
  writeAddress,
} from "./address.ts";
import type { Save } from "./saves.ts";
import { oldAct } from "./use-saves.ts";
import { read, write } from "./use-stored.ts";

const keys = {
  percentOnly: "silksong-percent-only",
  hidden: "silksong-hidden",
};

const readHere = () =>
  readAddress(location.search, {
    percentOnly: read(keys.percentOnly, false),
    hidden: read<Preferences["hidden"]>(keys.hidden, []),
  });

export const useAddress = (save: Save, ready: boolean) => {
  const [address, setAddress] = useState(readHere);
  const [visit, setVisit] = useState(0);
  const opened = useRef("");
  const [selected, setSelected] = useState(address.item);
  if (address.item && address.item !== selected) setSelected(address.item);
  const savedAct = save.act ?? oldAct;
  const { act = savedAct, steel = save.steel, dlc = save.dlc } = address;
  const query = writeAddress({ ...address, act, steel, dlc });

  const go = (change: Partial<Address>) =>
    setAddress((last) => ({ ...last, ...change }));

  useEffect(() => {
    const restore = () => {
      const { place, search, item } = readHere();
      setAddress((last) => ({ ...last, place, search, item }));
      setVisit((count) => count + 1);
    };
    addEventListener("popstate", restore);
    return () => removeEventListener("popstate", restore);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const switched = opened.current && opened.current !== save.id;
    opened.current = save.id;
    setAddress((last) => ({
      ...last,
      item: switched ? null : last.item,
      act: switched || last.act === savedAct ? undefined : last.act,
      steel: switched || last.steel === save.steel ? undefined : last.steel,
      dlc: switched || last.dlc === save.dlc ? undefined : last.dlc,
    }));
  }, [ready, save.id]);

  useEffect(() => {
    if (!ready || query === location.search) return;
    const { place, item } = readHere();
    const moved = place !== address.place || item !== address.item;
    try {
      history[moved ? "pushState" : "replaceState"](
        null,
        "",
        location.pathname + query,
      );
    } catch (error) {
      console.error(error);
    }
  }, [ready, query]);

  return {
    address: { ...address, act, steel, dlc },
    selected,
    visit,
    go,
    prefer: (change: Partial<Preferences>) => {
      for (const [key, value] of Object.entries(change))
        write(keys[key as keyof Preferences], value);
      go(change);
    },
  };
};
