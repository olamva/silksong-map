import type { AreaId } from "./areas.ts";
import data from "./items.json" with { type: "json" };

export const categories = {
  tool: { name: "Tools", icon: "tools-threefold-pin" },
  skill: { name: "Silk Skills", icon: "skills-silkspear" },
  ability: { name: "Abilities", icon: "arts-needolin" },
  crest: { name: "Crests", icon: "crests-hunter" },
  mask: { name: "Mask Shards", icon: "items-mask-shard" },
  spool: { name: "Spool Fragments", icon: "items-spool-fragment" },
  upgrade: { name: "Kit and Pouch", icon: "items-crafting-kit" },
  oil: { name: "Needle and Pale Oil", icon: "items-pale-oil" },
  heart: { name: "Silk Hearts", icon: "pieces-silk-heart" },
  misc: { name: "Everbloom", icon: "items-everbloom" },
  boss: { name: "Bosses", icon: "journal-lace" },
  flea: { name: "Lost Fleas", icon: "pieces-flea" },
  locket: { name: "Memory Lockets", icon: "items-memory-locket" },
  metal: { name: "Craftmetal", icon: "items-craftmetal" },
  relic: { name: "Relics", icon: "extras-weaver-effigy" },
  memento: { name: "Mementos", icon: "extras-craw-memento" },
  key: { name: "Key Items", icon: "items-simple-key" },
  map: { name: "Maps", icon: "maps-bellhart" },
  silkeater: { name: "Silkeaters", icon: "extras-silkeater" },
  home: { name: "Bellhome", icon: "home-gramophone" },
  quest: { name: "Quest Items", icon: "extras-mossberry" },
  wish: { name: "Wishes", icon: "wishes-wayfarer" },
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
  lastAct?: number;
  after: string[];
  color?: "red" | "blue" | "yellow";
  dlc?: boolean;
  steel?: boolean;
  steelName?: string;
  steelIcon?: string;
  stack?: string;
  wish?: string;
  gives?: string;
  reward?: string;
  rewardIcon?: string;
  needs?: number;
  needsSlots?: number;
  openSlots?: number;
  lockedSlots?: number;
  oneOf?: string;
  percent: number;
  x: number;
  y: number;
  icon: string;
  rosaries?: number;
  act3Rosaries?: number;
  pays?: number;
  act3Pays?: number;
  craftmetal?: number;
  hint: string;
  link: string;
}

export const rosariesIn = (
  { rosaries = 0, act3Rosaries }: Item,
  act: number,
) => (act === 3 ? (act3Rosaries ?? rosaries) : rosaries);

export const paysIn = ({ pays = 0, act3Pays }: Item, act: number) =>
  act === 3 ? (act3Pays ?? pays) : pays;

const listed = data as (Omit<Item, "after"> & { after?: string[] })[];

export const items: Item[] = listed.map((item) => ({
  ...item,
  after: listed
    .filter(({ id, gives }) => id === item.id || gives === item.id)
    .flatMap(({ after = [] }) => after)
    .filter((id, index, ids) => ids.indexOf(id) === index),
}));

export const steelItems = items.map((item) => ({
  ...item,
  name: item.steelName ?? item.name,
  icon: item.steelIcon ?? item.icon,
}));

export const categoryGroups: Record<string, Category[]> = {
  "Adds percent": categoryIds.slice(0, categoryIds.indexOf("boss")),
  Collectibles: [
    "flea",
    "locket",
    "metal",
    "relic",
    "memento",
    "key",
    "map",
    "silkeater",
    "home",
  ],
  "Quests and bosses": ["wish", "quest", "boss"],
};

export const stacks: Record<string, string> = {
  "mask-shard": "Mask Shards",
  "spool-fragment": "Spool Fragments",
  "memory-locket": "Memory Lockets",
  "lost-flea": "Lost Fleas",
  craftmetal: "Craftmetal",
  "pale-oil": "Pale Oil",
  "simple-key": "Simple Keys",
  silkeater: "Silkeaters",
  mossberry: "Mossberries",
  "pollip-heart": "Pollip Hearts",
  flintgem: "Flintgems",
  plasmium: "Plasmium",
  "groll-egg": "Groll Eggs",
  "squib-jig": "Squib Jigs",
};
