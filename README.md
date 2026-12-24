# Silksong Map

An interactive map and checklist for 100% completion of Hollow Knight: Silksong.

## Development

Run `pnpm install`, then `pnpm dev`.
Set `VITE_PORT` to use a different port.
The app needs no secret files.

## Saves

The browser stores up to 4 saves. After sign-in with Google, `/api/saves` merges them with the saves of the account.
The newest edit of each item, count and marker wins. A deleted save stays deleted.
`pnpm dev` does not run the functions in `api/`, so sync works only on Vercel.

Production needs these variables in Vercel:

- `DATABASE_URL` comes from the Neon integration.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` come from a Google OAuth web client. Its redirect URI is `https://<production-domain>/api/auth/callback`.

Apply each file in `migrations/` to the Neon database once.
The database stores a hash of the Google account ID, and no name or email address.

## Links

The URL holds the Act, the filters, the hidden layers, the place, the search and the open item. A link shows the same screen to each person, but not the found items.
A URL without `act` uses the Act and the filters of the save, and the last hidden layers of the browser. A new save starts in Act 1. A link does not change the filters or the save of the person who opens it.
Back and forward move between places and items, and keep the filters.

## Data

`src/items.json` holds each item with its area, Act, position, icon, hint and guide link.
The item list comes from [silksongchecklists.com](https://www.silksongchecklists.com). The hints come from the [Hollow Knight Wiki](https://hollowknight.wiki) and the linked guides.
The list also has 3 Memory Lockets and 5 bosses from Sea of Sorrow, and the 30 lost Fleas.
Relics, mementos, keys, maps, Bellhome items, quest items and wishes add no percent.
`stack` joins items that look the same, so that a player can enter a count. `wish` links a quest item to its wish. A found wish also finds its quest items. `needs` is set on a wish that needs only some of them. `gives` links a wish or a boss to the item that it rewards. A found wish or boss also finds that item, and the found item also finds its wish and boss. `reward` names a reward that is not in the list, and `rewardIcon` holds its icon. `after` lists the items that the player must find or complete first. A reward also gets the `after` of the wish or boss that gives it. `oneOf` joins items of which a player can own only one. A found one hides the others. `lastAct` is the last Act in which the player can get the item. After that Act, only a found one shows. `needsSlots` is the number of crest slots that Eva asks for. `openSlots` holds the slots that a crest starts with, and `lockedSlots` holds those that a Memory Locket opens.
`rosaries` and `craftmetal` hold the price. `act3Rosaries` holds the price in Act 3, if it differs, and is 0 when the item is then free. Do not write prices in `hint`, or anything that `after`, `wish` or `gives` already shows.
`pays` holds the rosaries that a wish rewards or that a relic sells for, and `act3Pays` holds the amount in Act 3, if it differs. A necklace counts as the rosaries that it contains, and a repeatable wish counts once.
`src/pins.json` holds the benches, Bellways, Ventricas, Seaswimmers and shops.

The map images, icons and positions come from the game files. [third-party-notices.txt](public/third-party-notices.txt) names the sources. The site serves this file.
`act` is the first Act in which the item is available.
An area is on the map from the first Act that has an item in it. `src/pins.json` holds the Act of each pin.
`public/map` has one land map for each state of the world: `act-1`, `act-2`, and `all` for Act 3. `act-3`, with the fallen Cradle, is not in use. Rooms that stay sealed until Act 3, such as the upper east of Far Fields, are only on the last two.
`sea` holds the Sea of Sorrow areas and the way past Fleatopia, and lies on top.
`x` and `y` are pixels of `public/map/all/base.webp`. The numbered tiles are the same map at twice the size.

To compare the data with a new version of the item list, find the script chunk of the site that contains `Bell Beast`.
Then run `pnpm extract <chunk.js> <out.json>`.

## License

The code has the [MIT License](LICENSE). The license does not cover the content from Hollow Knight: Silksong, which is © Team Cherry.
