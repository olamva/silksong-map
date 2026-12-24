import type { AreaId } from "./areas.ts";
import { items } from "./items.ts";
import type { Filters } from "./progress.ts";

type World = Pick<Filters, "act" | "dlc">;

const itemsIn = (area: AreaId) => items.filter((item) => item.area === area);

export const areaAct = (area: AreaId) =>
  Math.min(...itemsIn(area).map(({ act }) => act));

const inSea = (area: AreaId) => itemsIn(area).every(({ dlc }) => dlc);

export const landView = (act: number) => (act < 3 ? `act-${act}` : "all");

export const showsSea = ({ act, dlc }: World) => dlc && act > 1;

export const onMap = (area: AreaId, from: number, { act, dlc }: World) =>
  from <= act && (dlc || !inSea(area));
