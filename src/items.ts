import type { AreaId } from "./areas.ts";
import data from "./items.json" with { type: "json" };

export const categories = {
  tool: { name: "Tools", icon: "tools-threefold-pin" },
  skill: { name: "Silk Skills", icon: "skills-silkspear" },
  ability: { name: "Abilities", icon: "arts-needolin" },
  crest: { name: "Crests", icon: "crests-hunter" },
  mask: { name: "Mask Shards", icon: "items-mask-shard" },
  spool: { name: "Spool Fragments", icon: "items-spool-fragment" },
  upgrade: { name: "Kit, Pouch and Needle", icon: "items-crafting-kit" },
  heart: { name: "Silk Hearts", icon: "pieces-silk-heart" },
  misc: { name: "Eva and Everbloom", icon: "items-everbloom" },
  boss: { name: "Bosses", icon: "journal-lace" },
  flea: { name: "Lost Fleas", icon: "pieces-flea" },
  locket: { name: "Memory Lockets", icon: "items-memory-locket" },
  metal: { name: "Craftmetal", icon: "items-craftmetal" },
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
  color?: "red" | "blue" | "yellow";
  dlc?: boolean;
  steel?: boolean;
  steelName?: string;
  steelIcon?: string;
  percent: number;
  x: number;
  y: number;
  icon: string;
  hint: string;
  link: string;
}

export const items = data as Item[];

export const steelItems = items.map((item) => ({
  ...item,
  name: item.steelName ?? item.name,
  icon: item.steelIcon ?? item.icon,
}));

export const extras: Category[] = ["boss", "flea", "locket", "metal"];
