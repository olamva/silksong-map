# Silksong Map

An interactive map and checklist for 100% completion of Hollow Knight: Silksong.

## Development

Run `pnpm install`, then `pnpm dev`.
Set `VITE_PORT` to use a different port.
The app needs no secret files.

## Data

`src/items.json` holds each item with its area, Act, position, icon, hint and guide link.
The item list comes from [silksongchecklists.com](https://www.silksongchecklists.com). The hints come from the [Hollow Knight Wiki](https://hollowknight.wiki) and the linked guides.
The list also has 3 Memory Lockets and 5 bosses from Sea of Sorrow, and the 30 lost Fleas.
Relics, mementos, keys, quest items and wishes add no percent.
`stack` joins items that look the same, so that a player can enter a count. `wish` links a quest item to its wish. A found wish also finds its quest items. `needs` is set on a wish that needs only some of them. `gives` links a wish to the item that it rewards. A found wish also finds that item. `reward` names a reward that is not in the list.
`src/pins.json` holds the benches, Bellways, Ventricas, Seaswimmers and shops.

The map images, icons and positions come from the game files. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) names the sources.
`act` is the first Act in which the item is available.
`x` and `y` are pixels of `public/map/base.webp`. The numbered tiles are the same map at twice the size.

To compare the data with a new version of the item list, find the script chunk of the site that contains `Bell Beast`.
Then run `pnpm extract <chunk.js> <out.json>`.
