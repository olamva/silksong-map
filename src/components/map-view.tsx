import { select } from "d3-selection";
import { zoom, type ZoomBehavior, zoomTransform } from "d3-zoom";
import { Check, Maximize, Minus, Plus } from "lucide-react";
import { memo, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { type AreaId, areaIds, areas, world } from "../areas.ts";
import { type Item, items } from "../items.ts";
import { placeMarkers, tile, visibleTiles } from "../layout.ts";
import { GameIcon } from "./game-icon.tsx";

const placements = placeMarkers(items);
const smallestMarker = matchMedia("(pointer: coarse)").matches ? 14 : 8;

interface MarkerProps {
  item: Item;
  found: boolean;
  selected: boolean;
  onSelect: (id: string) => void;
}

const Marker = memo(({ item, found, selected, onSelect }: MarkerProps) => {
  const { x, y, column, row } = placements.get(item.id)!;
  return (
    <button
      tabIndex={-1}
      className="marker"
      data-boss={item.cat === "boss"}
      data-found={found}
      data-selected={selected}
      aria-label={item.name}
      title={item.name}
      style={{ left: x, top: y, "--column": column, "--row": row }}
      onClick={() => onSelect(item.id)}
    >
      <GameIcon icon={item.icon} className="size-full" />
      {found && <Check className="marker-check" strokeWidth={4} aria-hidden />}
    </button>
  );
});

interface AreaNameProps {
  id: AreaId;
  found: number;
  total: number;
  active: boolean;
  onSelect: (id: AreaId) => void;
}

const AreaName = memo(
  ({ id, found, total, active, onSelect }: AreaNameProps) => (
    <button
      tabIndex={-1}
      className="area-name"
      aria-pressed={active}
      style={{ left: areas[id].x, top: areas[id].y }}
      onClick={() => onSelect(id)}
    >
      {areas[id].name}
      {total > 0 && (
        <span className="area-count">
          {found}/{total}
        </span>
      )}
    </button>
  ),
);

interface MapTileProps {
  column: number;
  row: number;
}

const MapTile = ({ column, row }: MapTileProps) => (
  <img
    src={`/map/${column}-${row}.webp`}
    alt=""
    draggable={false}
    className="absolute max-w-none"
    style={{
      left: column * tile.width,
      top: row * tile.height,
      width: Math.min(tile.width, world.width - column * tile.width),
      height: tile.height,
    }}
  />
);

interface MapViewProps {
  counted: Item[];
  visible: Item[];
  found: Set<string>;
  selected: string | null;
  focus: { id: string } | null;
  area: AreaId | "";
  onSelectItem: (id: string) => void;
  onSelectArea: (id: AreaId) => void;
}

export const MapView = ({
  counted,
  visible,
  found,
  selected,
  focus,
  area,
  onSelectItem,
  onSelectArea,
}: MapViewProps) => {
  const pane = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const behavior = useRef<ZoomBehavior<HTMLDivElement, unknown>>(null);
  const [tiles, setTiles] = useState("");

  useEffect(() => {
    const element = pane.current!;
    const node = select(element);
    const map = zoom<HTMLDivElement, unknown>()
      .translateExtent([
        [-300, -300],
        [world.width + 300, world.height + 500],
      ])
      .on("zoom", ({ transform: { x, y, k } }) => {
        const { style } = layer.current!;
        style.transform = `translate(${x}px, ${y}px) scale(${k})`;
        style.setProperty(
          "--marker",
          `${Math.min(40, smallestMarker + k * 34) / 40 / k}`,
        );
        style.setProperty("--label", `${Math.min(1.25, 0.6 + k * 0.5) / k}`);
        const view = {
          left: -x / k,
          top: -y / k,
          right: (element.clientWidth - x) / k,
          bottom: (element.clientHeight - y) / k,
        };
        setTiles(
          k * devicePixelRatio < 1.1 ? "" : JSON.stringify(visibleTiles(view)),
        );
      });
    const fit = () =>
      map.scaleExtent([
        Math.min(
          element.clientWidth / world.width,
          element.clientHeight / world.height,
        ),
        4,
      ]);
    behavior.current = map;
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(element);
    node.call(map);
    if (element.clientWidth < 900) {
      node.call(map.scaleTo, 0.45);
      node.call(map.translateTo, 850, 1250);
    } else {
      node.call(map.scaleTo, element.clientWidth / 2620);
      node.call(map.translateTo, 1290, 930);
    }
    return () => {
      resize.disconnect();
      node.on(".zoom", null);
    };
  }, []);

  useEffect(() => {
    if (!focus) return;
    const element = pane.current!;
    const node = select(element);
    const { x, y } = placements.get(focus.id)!;
    node.call(
      behavior.current!.scaleTo,
      Math.max(0.9, zoomTransform(element).k),
    );
    node.call(behavior.current!.translateTo, x, y, [
      element.clientWidth / 2,
      element.clientHeight * 0.28,
    ]);
  }, [focus]);

  const zoomBy = (factor: number) =>
    select(pane.current!).call(behavior.current!.scaleBy, factor);
  const showAll = () => {
    const node = select(pane.current!);
    node.call(behavior.current!.scaleTo, 0);
    node.call(behavior.current!.translateTo, world.width / 2, world.height / 2);
  };

  return (
    <div className="relative h-full overflow-hidden bg-black">
      <div
        ref={pane}
        className="size-full cursor-grab touch-none overflow-hidden active:cursor-grabbing"
      >
        <div
          ref={layer}
          className="relative origin-top-left"
          style={{ width: world.width, height: world.height }}
        >
          <img
            src="/map/base.webp"
            alt="The map of Pharloom"
            draggable={false}
            className="absolute inset-0 size-full max-w-none"
          />
          {tiles &&
            (JSON.parse(tiles) as MapTileProps[]).map(({ column, row }) => (
              <MapTile key={`${column}-${row}`} column={column} row={row} />
            ))}
          {areaIds.map((id) => {
            const inArea = counted.filter((item) => item.area === id);
            return (
              <AreaName
                key={id}
                id={id}
                found={inArea.filter((item) => found.has(item.id)).length}
                total={inArea.length}
                active={area === id}
                onSelect={onSelectArea}
              />
            );
          })}
          {visible.map((item) => (
            <Marker
              key={item.id}
              item={item}
              found={found.has(item.id)}
              selected={selected === item.id}
              onSelect={onSelectItem}
            />
          ))}
        </div>
      </div>
      <div className="absolute top-3 right-3 flex flex-col gap-1">
        <Button
          variant="secondary"
          size="icon-lg"
          className="pointer-coarse:size-11"
          aria-label="Zoom in"
          onClick={() => zoomBy(1.5)}
        >
          <Plus />
        </Button>
        <Button
          variant="secondary"
          size="icon-lg"
          className="pointer-coarse:size-11"
          aria-label="Zoom out"
          onClick={() => zoomBy(1 / 1.5)}
        >
          <Minus />
        </Button>
        <Button
          variant="secondary"
          size="icon-lg"
          className="pointer-coarse:size-11"
          aria-label="Show the full map"
          onClick={showAll}
        >
          <Maximize />
        </Button>
      </div>
    </div>
  );
};
