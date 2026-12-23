import { cn } from "cn";
import { select } from "d3-selection";
import "d3-transition";
import { zoom, type ZoomBehavior, zoomIdentity, zoomTransform } from "d3-zoom";
import { Check, Maximize, Minus, Plus } from "lucide-react";
import { memo, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { areaIds, areas, world } from "../areas.ts";
import { type Item, items } from "../items.ts";
import { placeMarkers, tile, visibleTiles } from "../layout.ts";
import { GameIcon } from "./game-icon.tsx";

const placements = placeMarkers(items);
const glide = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 600;
const smallestMarker = matchMedia("(pointer: coarse)").matches ? 14 : 8;

interface MarkerProps {
  item: Item;
  found: boolean;
  justFound: boolean;
  selected: boolean;
  onSelect: (id: string) => void;
}

const Marker = memo(
  ({ item, found, justFound, selected, onSelect }: MarkerProps) => {
    const { x, y, column, row } = placements.get(item.id)!;
    return (
      <button
        tabIndex={-1}
        className={justFound ? "marker pop" : "marker"}
        data-boss={item.cat === "boss"}
        data-found={found}
        data-selected={selected}
        aria-label={item.name}
        title={item.name}
        style={{ left: x, top: y, "--column": column, "--row": row }}
        onClick={() => onSelect(item.id)}
      >
        <GameIcon icon={item.icon} className="size-full" />
        {found && (
          <Check
            className={cn(
              "absolute inset-0 m-auto size-6 text-good",
              justFound && "draw",
            )}
            strokeWidth={3}
            aria-hidden
          />
        )}
      </button>
    );
  },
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
  visible: Item[];
  found: Set<string>;
  justFound: string | null;
  selected: string | null;
  focus: { id: string } | null;
  onSelect: (id: string) => void;
}

export const MapView = ({
  visible,
  found,
  justFound,
  selected,
  focus,
  onSelect,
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
    const { clientWidth, clientHeight } = element;
    const landscape = clientWidth > clientHeight;
    node.call(
      map.scaleTo,
      landscape ? clientWidth / 2620 : clientHeight / world.height,
    );
    node.call(map.translateTo, clientWidth < 600 ? 850 : 1290, 930);
    return () => {
      resize.disconnect();
      node.on(".zoom", null);
    };
  }, []);

  useEffect(() => {
    if (!focus) return;
    const element = pane.current!;
    const { x, y } = placements.get(focus.id)!;
    const k = Math.max(0.9, zoomTransform(element).k);
    select(element)
      .transition()
      .duration(glide)
      .call(
        behavior.current!.transform,
        zoomIdentity
          .translate(element.clientWidth / 2, element.clientHeight * 0.28)
          .scale(k)
          .translate(-x, -y),
      );
  }, [focus]);

  const zoomBy = (factor: number) =>
    select(pane.current!)
      .transition()
      .duration(glide / 3)
      .call(behavior.current!.scaleBy, factor);
  const showAll = () => {
    const { clientWidth, clientHeight } = pane.current!;
    const k = behavior.current!.scaleExtent()[0];
    select(pane.current!)
      .transition()
      .duration(glide)
      .call(
        behavior.current!.transform,
        zoomIdentity
          .translate(clientWidth / 2, clientHeight / 2)
          .scale(k)
          .translate(-world.width / 2, -world.height / 2),
      );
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
          {areaIds.map((id) => (
            <span
              key={id}
              className="area-name"
              style={{ left: areas[id].x, top: areas[id].y }}
            >
              {areas[id].name}
            </span>
          ))}
          {visible.map((item) => (
            <Marker
              key={item.id}
              item={item}
              found={found.has(item.id)}
              justFound={justFound === item.id}
              selected={selected === item.id}
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>
      <div className="absolute top-3 right-3 flex flex-col gap-1">
        <Button
          variant="outline"
          size="icon-lg"
          className="bg-background! pointer-coarse:size-11"
          aria-label="Zoom in"
          onClick={() => zoomBy(1.5)}
        >
          <Plus />
        </Button>
        <Button
          variant="outline"
          size="icon-lg"
          className="bg-background! pointer-coarse:size-11"
          aria-label="Zoom out"
          onClick={() => zoomBy(1 / 1.5)}
        >
          <Minus />
        </Button>
        <Button
          variant="outline"
          size="icon-lg"
          className="bg-background! pointer-coarse:size-11"
          aria-label="Show the full map"
          onClick={showAll}
        >
          <Maximize />
        </Button>
      </div>
    </div>
  );
};
