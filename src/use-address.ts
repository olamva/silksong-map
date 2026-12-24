import { useEffect, useRef, useState } from "react";
import { type Address, readAddress, writeAddress } from "./address.ts";
import type { Save, Settings } from "./saves.ts";

const readHere = () => readAddress(location.search);

const same = (one: unknown, other: unknown) =>
  `${[one].flat().toSorted()}` === `${[other].flat().toSorted()}`;

export const useAddress = (save: Save & Settings, ready: boolean) => {
  const [address, setAddress] = useState(readHere);
  const [visit, setVisit] = useState(0);
  const opened = useRef("");
  const [selected, setSelected] = useState(address.item);
  if (address.item && address.item !== selected) setSelected(address.item);
  const {
    act = save.act,
    steel = save.steel,
    dlc = save.dlc,
    percentOnly = save.percentOnly,
    hidden = save.hidden,
  } = address;
  const current = { ...address, act, steel, dlc, percentOnly, hidden };
  const query = writeAddress(current);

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
    setAddress((last) => {
      const override = <K extends keyof Settings>(key: K) =>
        switched || same(last[key], save[key]) ? undefined : last[key];
      return {
        ...last,
        item: switched ? null : last.item,
        act: override("act"),
        steel: override("steel"),
        dlc: override("dlc"),
        percentOnly: override("percentOnly"),
        hidden: override("hidden"),
      };
    });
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
    address: current,
    selected,
    visit,
    go,
  };
};
