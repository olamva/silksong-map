import type { AreaId } from "./areas.ts";
import data from "./items.json" with { type: "json" };

export const categories = {
  tool: { name: "Tools", color: "oklch(0.76 0.14 25)" },
  skill: { name: "Silk Skills", color: "oklch(0.8 0.12 330)" },
  ability: { name: "Abilities", color: "oklch(0.8 0.1 200)" },
  crest: { name: "Crests", color: "oklch(0.76 0.13 290)" },
  mask: { name: "Mask Shards", color: "oklch(0.88 0.13 95)" },
  spool: { name: "Spool Fragments", color: "oklch(0.8 0.11 170)" },
  upgrade: { name: "Kit, Pouch and Needle", color: "oklch(0.78 0.13 55)" },
  heart: { name: "Silk Hearts", color: "oklch(0.7 0.19 5)" },
  misc: { name: "Eva and Everbloom", color: "oklch(0.8 0.14 140)" },
  boss: { name: "Bosses", color: "oklch(0.95 0.01 85)" },
  locket: { name: "Memory Lockets", color: "oklch(0.72 0.13 250)" },
  metal: { name: "Craftmetal", color: "oklch(0.7 0.05 75)" },
};

export type Category = keyof typeof categories;

export const categoryIds = Object.keys(categories) as Category[];

export interface Item {
  id: string;
  name: string;
  cat: Category;
  area: AreaId;
  place?: string;
  act: number;
  dlc?: boolean;
  percent: number;
  side: string;
  hint: string;
  link: string;
}

export const items = data as Item[];
