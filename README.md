# Silksong Map

An interactive map and checklist for 100% completion of Hollow Knight: Silksong.

## Development

Run `pnpm install`, then `pnpm dev`.
Set `VITE_PORT` to use a different port.
The app needs no secret files.

## Data

`src/items.json` holds each item with its area, Act, hint and guide link.
The item list comes from [silksongchecklists.com](https://www.silksongchecklists.com). The locations come from the [Hollow Knight Wiki](https://hollowknight.wiki) and the linked guides.
The wiki adds 3 Memory Lockets and 5 bosses from Sea of Sorrow that the item list does not have.

`act` is the first Act in which the item is available.
`side` is the approximate side of the area. `src/layout.ts` uses it to place the marker.
The map in `src/areas.ts` is an original drawing. It does not contain game art.

To compare the data with a new version of the item list, find the script chunk of the site that contains `Bell Beast`.
Then run `pnpm extract <chunk.js> <out.json>`.
