import { type MapLayer, mapLayers } from "./pins.ts";
import { isPlace, type Place } from "./places.ts";

export interface Preferences {
  percentOnly: boolean;
  hidden: MapLayer[];
}

export interface Address extends Preferences {
  act?: number | undefined;
  steel?: boolean | undefined;
  dlc?: boolean | undefined;
  place: Place;
  search: string;
  item: string | null;
}

export const readAddress = (query: string, stored: Preferences): Address => {
  const params = new URLSearchParams(query);
  const act = Number(params.get("act"));
  const place = params.get("place") ?? "";
  return {
    ...([1, 2, 3].includes(act)
      ? {
          act,
          percentOnly: params.has("percent"),
          hidden: (Object.keys(mapLayers) as MapLayer[]).filter((id) =>
            params.get("hide")?.split(",").includes(id),
          ),
          steel: params.has("steel"),
          dlc: params.get("dlc") !== "0",
        }
      : stored),
    place: isPlace(place) ? place : "type",
    search: params.get("search") ?? "",
    item: params.get("item"),
  };
};

export const writeAddress = ({
  act,
  steel,
  dlc,
  percentOnly,
  hidden,
  place,
  search,
  item,
}: Address) => {
  const params = new URLSearchParams();
  if (act) params.set("act", String(act));
  if (steel) params.set("steel", "1");
  if (dlc === false) params.set("dlc", "0");
  if (percentOnly) params.set("percent", "1");
  if (hidden.length) params.set("hide", hidden.join(","));
  if (place !== "type") params.set("place", place);
  if (search) params.set("search", search);
  if (item) params.set("item", item);
  return `?${params}`.replaceAll("%2C", ",");
};
