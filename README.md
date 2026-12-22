# Silksong Map

An interactive map and checklist for 100% completion of Hollow Knight: Silksong.

## Development

Run `pnpm install`, then `pnpm dev`.
Set `VITE_PORT` to use a different port.
The app needs no secret files.

## Data

The item list comes from [silksongchecklists.com](https://www.silksongchecklists.com).
Find the script chunk of that site that contains `Bell Beast`. Then run `pnpm extract <chunk.js> <out.json>`.
