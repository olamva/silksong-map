import { cn } from "cn";
import { select } from "d3-selection";
import "d3-transition";
import { zoom, type ZoomBehavior, zoomIdentity, zoomTransform } from "d3-zoom";
import { Check, Lock } from "lucide-react";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { areaIds, areas, world } from "../areas.ts";
import { type Hub, sameSpot } from "../hubs.ts";
import type { Item } from "../items.ts";
import {
  labelScale,
  markerScale,
  type Point,
  tile,
  visibleTiles,
} from "../layout.ts";
import { layers, pins } from "../pins.ts";
import { pinId, placeOf } from "../placements.ts";
import { type Filters, isLocked, type MapMarker } from "../progress.ts";
import { GameIcon } from "./game-icon.tsx";
import { MapControls } from "./map-controls.tsx";

const glide = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 600;

const placeStyle = (id: string, spot: Point) => {
  const { x, y } = placeOf(id, spot);
  return { left: x, top: y };
};

interface MarkerProps {
  item: Item;
  found: boolean;
  maybe: boolean;
  locked: boolean;
  justFound: boolean;
  selected: boolean;
  onSelect: (id: string) => void;
}

const Marker = memo(
  ({
    item,
    found,
    maybe,
    locked,
    justFound,
    selected,
    onSelect,
  }: MarkerProps) => {
    return (
      <button
        tabIndex={-1}
        className={justFound ? "marker pop" : "marker"}
        data-boss={item.cat === "boss"}
        data-found={found}
        data-maybe={maybe}
        data-selected={selected}
        aria-label={locked ? `${item.name}, locked` : item.name}
        title={item.name}
        style={placeStyle(item.id, item)}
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
        {locked && (
          <span className="absolute -top-1 -right-1 grid size-4.5 place-items-center rounded-full border bg-secondary text-secondary-foreground">
            <Lock className="size-3" strokeWidth={3} aria-hidden />
          </span>
        )}
      </button>
    );
  },
);

interface HubMarkerProps {
  hub: Hub;
  found: Set<string>;
  selected: boolean;
  onSelect: (id: string) => void;
}

const HubMarker = ({ hub, found, selected, onSelect }: HubMarkerProps) => {
  const { id, name, icon, items } = hub;
  const missing = items.filter((item) => !found.has(item.id)).length;
  return (
    <button
      tabIndex={-1}
      className="marker hub"
      data-found={!missing}
      data-selected={selected}
      aria-label={`${name}, ${missing} missing`}
      title={name}
      style={placeStyle(id, hub)}
      onClick={() => onSelect(id)}
    >
      <GameIcon icon={icon} className="size-full" />
      {missing ? (
        <span className="absolute -top-1 -right-1 min-w-4 rounded-full bg-primary px-1 text-center text-xs leading-4 font-semibold text-primary-foreground tabular-nums">
          {missing}
        </span>
      ) : (
        <Check
          className="absolute inset-0 m-auto size-6 text-good"
          strokeWidth={3}
          aria-hidden
        />
      )}
    </button>
  );
};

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
  hubs: Hub[];
  markers: MapMarker[];
  hidden: Filters["hidden"];
  found: Set<string>;
  unknown: Record<string, number>;
  justFound: string | null;
  selected: string | null;
  itemHub: Hub | undefined;
  focus: (Point & { id: string }) | null;
  onSelect: (id: string) => void;
  onHidden: (hidden: Filters["hidden"]) => void;
  onPlace: (x: number, y: number) => void;
}

export const MapView = ({
  visible,
  hubs,
  markers,
  hidden,
  found,
  unknown,
  justFound,
  selected,
  itemHub,
  focus,
  onSelect,
  onHidden,
  onPlace,
}: MapViewProps) => {
  const pane = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const behavior = useRef<ZoomBehavior<HTMLDivElement, unknown>>(null);
  const [tiles, setTiles] = useState("");
  const [placing, setPlacing] = useState(false);
  const shownHubs = useMemo(
    () => hubs.filter((hub) => visible.some((item) => sameSpot(item, hub))),
    [hubs, visible],
  );
  const loose = useMemo(
    () =>
      visible.filter((item) => !shownHubs.some((hub) => sameSpot(item, hub))),
    [visible, shownHubs],
  );
  const shownPins = useMemo(
    () =>
      pins
        .map((pin) => {
          const [layer, x, y, name] = pin;
          return { id: pinId(pin), layer, x, y, name };
        })
        .filter(
          (pin) =>
            !hidden.includes(pin.layer) &&
            !(
              pin.layer === "shop" &&
              shownHubs.some((hub) => sameSpot(pin, hub))
            ),
        ),
    [hidden, shownHubs],
  );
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
        style.setProperty("--marker", `${markerScale(k)}`);
        style.setProperty("--label", `${labelScale(k)}`);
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
    const k = Math.max(0.9, zoomTransform(element).k);
    const { x, y } = placeOf(focus.id, focus);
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
        className={cn(
          "size-full touch-none overflow-hidden",
          placing
            ? "cursor-crosshair **:cursor-crosshair"
            : "cursor-grab active:cursor-grabbing",
        )}
        onClickCapture={(event) => {
          if (!placing) return;
          event.stopPropagation();
          const { left, top } = pane.current!.getBoundingClientRect();
          const [x, y] = zoomTransform(pane.current!).invert([
            event.clientX - left,
            event.clientY - top,
          ]);
          setPlacing(false);
          onPlace(Math.round(x), Math.round(y));
        }}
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
          {shownPins.map((pin) => (
            <span
              key={pin.id}
              className="pin"
              title={pin.name ?? layers[pin.layer].replace(/e?s$/, "")}
              style={placeStyle(pin.id, pin)}
            >
              <GameIcon icon={`pins-${pin.layer}`} className="size-full" />
            </span>
          ))}
          {shownHubs.map((hub) => (
            <HubMarker
              key={hub.id}
              hub={hub}
              found={found}
              selected={selected === hub.id || (!!selected && hub === itemHub)}
              onSelect={onSelect}
            />
          ))}
          {loose.map((item) => (
            <Marker
              key={item.id}
              item={item}
              maybe={
                !found.has(item.id) && !!item.stack && item.stack in unknown
              }
              locked={isLocked(item, found)}
              found={found.has(item.id)}
              justFound={justFound === item.id}
              selected={selected === item.id}
              onSelect={onSelect}
            />
          ))}
          {markers.map(({ id, x, y, icon, note }) => (
            <button
              key={id}
              tabIndex={-1}
              className="note-marker"
              data-selected={selected === id}
              aria-label={note || "Marker"}
              title={note || "Marker"}
              style={{ left: x, top: y }}
              onClick={() => onSelect(id)}
            >
              <GameIcon icon={icon} className="size-full" />
            </button>
          ))}
        </div>
      </div>
      {placing && (
        <p className="pointer-events-none absolute inset-x-0 top-3 mx-auto w-fit rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground">
          Tap the map
        </p>
      )}
      <MapControls
        hidden={hidden}
        placing={placing}
        onHidden={onHidden}
        onPlacing={setPlacing}
        onZoom={zoomBy}
        onShowAll={showAll}
      />
    </div>
  );
};
