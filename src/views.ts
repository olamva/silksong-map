import type { AreaId } from "./areas.ts";
import { items } from "./items.ts";
import type { Filters } from "./progress.ts";

type World = Pick<Filters, "acts" | "dlc">;

const itemsIn = (area: AreaId) => items.filter((item) => item.area === area);

export const areaAct = (area: AreaId) =>
  Math.min(...itemsIn(area).map(({ act }) => act));

const inSea = (area: AreaId) => itemsIn(area).every(({ dlc }) => dlc);

const lastAct = (acts: number[]) => (acts.length ? Math.max(...acts) : 3);

export const landView = (acts: number[]) =>
  !acts.length || (acts.includes(2) && acts.includes(3))
    ? "all"
    : `act-${lastAct(acts)}`;

export const showsSea = ({ acts, dlc }: World) => dlc && lastAct(acts) > 1;

export const onMap = (area: AreaId, act: number, { acts, dlc }: World) =>
  act <= lastAct(acts) && (dlc || !inSea(area));
