export interface Area {
  name: string;
  box: [x: number, y: number, width: number, height: number];
  hue: number;
}

export const world = { width: 1840, height: 1360 };
export const undersea = { x: 1085, y: 1098, width: 730, height: 246 };

export const areas = {
  cradle: { name: "The Cradle", box: [850, 20, 200, 98], hue: 20 },
  "mount-fay": { name: "Mount Fay", box: [50, 50, 270, 170], hue: 230 },
  slab: { name: "The Slab", box: [345, 110, 200, 180], hue: 260 },
  "high-halls": { name: "High Halls", box: [575, 135, 240, 125], hue: 85 },
  "cogwork-core": {
    name: "Cogwork Core",
    box: [840, 145, 185, 165],
    hue: 75,
  },
  memorium: { name: "Memorium", box: [1050, 145, 230, 120], hue: 110 },
  "putrified-ducts": {
    name: "Putrified Ducts",
    box: [1310, 130, 290, 135],
    hue: 165,
  },
  "sands-of-karak": {
    name: "Sands of Karak",
    box: [55, 255, 270, 145],
    hue: 5,
  },
  "grand-gate": { name: "Grand Gate", box: [390, 320, 160, 130], hue: 80 },
  "choral-chambers": {
    name: "Choral Chambers",
    box: [575, 285, 240, 165],
    hue: 90,
  },
  whiteward: { name: "Whiteward", box: [840, 335, 185, 115], hue: 60 },
  "whispering-vaults": {
    name: "Whispering Vaults",
    box: [1050, 290, 250, 160],
    hue: 70,
  },
  bilewater: { name: "Bilewater", box: [1330, 295, 280, 175], hue: 125 },
  "pharloom-bay": {
    name: "Pharloom Bay",
    box: [1632, 320, 200, 150],
    hue: 215,
  },
  "blasted-steps": {
    name: "Blasted Steps",
    box: [50, 430, 330, 160],
    hue: 55,
  },
  underworks: { name: "Underworks", box: [575, 478, 510, 120], hue: 40 },
  "wisp-thicket": {
    name: "Wisp Thicket",
    box: [1115, 478, 200, 118],
    hue: 35,
  },
  wormways: { name: "Wormways", box: [50, 632, 300, 130], hue: 320 },
  shellwood: { name: "Shellwood", box: [400, 625, 230, 140], hue: 145 },
  bellhart: { name: "Bellhart", box: [660, 625, 240, 155], hue: 65 },
  "sinners-road": {
    name: "Sinner's Road",
    box: [1050, 622, 260, 98],
    hue: 100,
  },
  greymoor: { name: "Greymoor", box: [930, 745, 350, 150], hue: 285 },
  verdania: { name: "Verdania", box: [1310, 760, 190, 110], hue: 155 },
  "bone-bottom": { name: "Bone Bottom", box: [120, 795, 290, 125], hue: 95 },
  marrow: { name: "The Marrow", box: [440, 810, 300, 145], hue: 30 },
  "hunters-march": {
    name: "Hunter's March",
    box: [770, 918, 250, 105],
    hue: 15,
  },
  "far-fields": { name: "Far Fields", box: [1050, 920, 390, 150], hue: 45 },
  "moss-grotto": {
    name: "Moss Grotto",
    box: [80, 950, 300, 130],
    hue: 135,
  },
  "weavenest-atla": {
    name: "Weavenest Atla",
    box: [410, 985, 270, 110],
    hue: 200,
  },
  "deep-docks": { name: "Deep Docks", box: [720, 1050, 320, 145], hue: 25 },
  abyss: { name: "The Abyss", box: [740, 1230, 280, 100], hue: 290 },
  "hatchery-rock": {
    name: "Hatchery Rock",
    box: [1105, 1138, 215, 90],
    hue: 190,
  },
  gamorga: { name: "Gamorga", box: [1340, 1138, 180, 90], hue: 175 },
  "saltbreak-manor": {
    name: "Saltbreak Manor",
    box: [1540, 1138, 255, 90],
    hue: 235,
  },
  "salty-shell": {
    name: "The Salty Shell",
    box: [1105, 1242, 200, 90],
    hue: 205,
  },
  "drowned-depths": {
    name: "Drowned Depths",
    box: [1325, 1242, 230, 90],
    hue: 250,
  },
  "scourers-fort": {
    name: "Scourer's Fort",
    box: [1575, 1242, 220, 90],
    hue: 220,
  },
} satisfies Record<string, Area>;

export type AreaId = keyof typeof areas;

export const areaIds = Object.keys(areas) as AreaId[];

export const paths: [AreaId, AreaId][] = [
  ["mount-fay", "slab"],
  ["slab", "choral-chambers"],
  ["cradle", "cogwork-core"],
  ["high-halls", "choral-chambers"],
  ["cogwork-core", "choral-chambers"],
  ["cogwork-core", "whispering-vaults"],
  ["choral-chambers", "whiteward"],
  ["choral-chambers", "underworks"],
  ["choral-chambers", "memorium"],
  ["memorium", "putrified-ducts"],
  ["putrified-ducts", "bilewater"],
  ["putrified-ducts", "pharloom-bay"],
  ["bilewater", "pharloom-bay"],
  ["whispering-vaults", "bilewater"],
  ["whispering-vaults", "underworks"],
  ["whiteward", "underworks"],
  ["grand-gate", "choral-chambers"],
  ["grand-gate", "blasted-steps"],
  ["sands-of-karak", "blasted-steps"],
  ["underworks", "wisp-thicket"],
  ["wisp-thicket", "greymoor"],
  ["sinners-road", "bilewater"],
  ["sinners-road", "greymoor"],
  ["blasted-steps", "shellwood"],
  ["shellwood", "bellhart"],
  ["shellwood", "bone-bottom"],
  ["shellwood", "marrow"],
  ["wormways", "bone-bottom"],
  ["bellhart", "greymoor"],
  ["bellhart", "marrow"],
  ["greymoor", "verdania"],
  ["greymoor", "far-fields"],
  ["bone-bottom", "marrow"],
  ["bone-bottom", "moss-grotto"],
  ["moss-grotto", "weavenest-atla"],
  ["marrow", "hunters-march"],
  ["marrow", "deep-docks"],
  ["hunters-march", "deep-docks"],
  ["hunters-march", "far-fields"],
  ["deep-docks", "far-fields"],
  ["deep-docks", "abyss"],
];
