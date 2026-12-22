import { useSyncExternalStore } from "react";

const query = matchMedia("(min-width: 1024px)");

const subscribe = (notify: () => void) => {
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

export const useWideScreen = () =>
  useSyncExternalStore(subscribe, () => query.matches);
