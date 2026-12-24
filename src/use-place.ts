import { useSyncExternalStore } from "react";
import { isPlace, type Place } from "./places.ts";

const subscribe = (notify: () => void) => {
  addEventListener("hashchange", notify);
  return () => removeEventListener("hashchange", notify);
};

const readPlace = (): Place => {
  const id = location.hash.slice(1);
  return isPlace(id) ? id : "type";
};

export const goTo = (place: Place) => {
  location.hash = place === "type" ? "" : place;
};

export const usePlace = () => useSyncExternalStore(subscribe, readPlace);
