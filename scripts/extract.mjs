import fs from "node:fs";
const s = fs.readFileSync(process.argv[2], "utf8");
const a = s.indexOf("let t=[");
const b = s.indexOf("},88143,");
const body = s.slice(a, b).replace(/function l\(\)\{[^}]*\}/, "");
const data = new Function(
  body + ";return {categories:t,bosses:i,lockets:o,craftmetals:n};",
)();
fs.writeFileSync(process.argv[3], JSON.stringify(data, null, 1));
console.log(
  data.categories.map((c) => `${c.id}:${c.items.length}`).join(" "),
  "bosses",
  data.bosses.length,
  "lockets",
  data.lockets.length,
  "metal",
  data.craftmetals.length,
);
