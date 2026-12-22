import { select } from "d3-selection";
import { zoom, type ZoomBehavior, zoomIdentity } from "d3-zoom";
import { Maximize, Minus, Plus } from "lucide-react";
import { memo, useEffect, useRef, useState } from "react";
import {
  type AreaId,
  areaIds,
  areas,
  paths,
  undersea,
  world,
} from "../areas.ts";
import { categories, type Item, items } from "../items.ts";
import { center, markerRadius, outline, placeMarkers } from "../layout.ts";
import { CategoryIcon } from "./category-icon.tsx";

const positions = placeMarkers(items);
const outlines = Object.fromEntries(areaIds.map((id) => [id, outline(id)]));
const iconSize = 16;

interface AreaShapeProps {
  id: AreaId;
  found: number;
  total: number;
  active: boolean;
  onSelect: (id: AreaId) => void;
}

const AreaShape = memo(
  ({ id, found, total, active, onSelect }: AreaShapeProps) => {
    const { name, box, hue } = areas[id];
    return (
      <g
        className="area"
        data-active={active}
        style={{ "--hue": hue }}
        onClick={() => onSelect(id)}
      >
        <path className="area-floor" d={outlines[id]} />
        <path
          className="area-thread"
          d={outlines[id]}
          pathLength={100}
          strokeDasharray={`${total ? (found / total) * 100 : 0} 100`}
        />
        <text className="area-name" x={box[0] + box[2] / 2} y={box[1] + 27}>
          {name}
          {total > 0 && (
            <tspan className="area-count" dx={8}>
              {found}/{total}
            </tspan>
          )}
        </text>
      </g>
    );
  },
);

interface MarkerProps {
  item: Item;
  found: boolean;
  selected: boolean;
  onSelect: (id: string) => void;
}

const Marker = memo(({ item, found, selected, onSelect }: MarkerProps) => {
  const { x, y } = positions.get(item.id)!;
  return (
    <g
      className="marker"
      data-found={found}
      data-selected={selected}
      style={{ "--category": categories[item.cat].color }}
      transform={`translate(${x} ${y})`}
      onClick={() => onSelect(item.id)}
    >
      <title>{`${item.name}${found ? " (found)" : ""}`}</title>
      <circle r={markerRadius} />
      <CategoryIcon
        category={item.cat}
        x={-iconSize / 2}
        y={-iconSize / 2}
        width={iconSize}
        height={iconSize}
      />
    </g>
  );
});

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
  const svg = useRef<SVGSVGElement>(null);
  const behavior = useRef<ZoomBehavior<SVGSVGElement, unknown>>(null);
  const [transform, setTransform] = useState(zoomIdentity);

  const readableScale = () => {
    const { width, height } = svg.current!.getBoundingClientRect();
    return Math.max(
      1,
      0.75 / Math.min(width / world.width, height / world.height),
    );
  };

  useEffect(() => {
    const node = select(svg.current!);
    const map = zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 10])
      .translateExtent([
        [-200, -200],
        [world.width + 200, world.height + 600],
      ])
      .on("zoom", (event) => setTransform(event.transform));
    behavior.current = map;
    node.call(map);
    if (svg.current!.getBoundingClientRect().width < 700) {
      node.call(map.scaleTo, readableScale());
      const start = center("bone-bottom");
      node.call(map.translateTo, start.x, start.y);
    }
    return () => void node.on(".zoom", null);
  }, []);

  useEffect(() => {
    if (!focus) return;
    const node = select(svg.current!);
    const { x, y } = positions.get(focus.id)!;
    node.call(behavior.current!.scaleTo, readableScale() * 1.3);
    node.call(behavior.current!.translateTo, x, y, [
      world.width / 2,
      world.height * 0.2,
    ]);
  }, [focus]);

  const zoomBy = (factor: number) =>
    select(svg.current!).call(behavior.current!.scaleBy, factor);

  return (
    <div className="relative h-full overflow-hidden">
      <svg
        ref={svg}
        className="size-full touch-none cursor-grab active:cursor-grabbing"
        viewBox={`0 0 ${world.width} ${world.height}`}
        role="img"
        aria-label="Map of Pharloom. The list contains the same items."
      >
        <g transform={transform.toString()}>
          {paths.map(([from, to]) => {
            const a = center(from);
            const b = center(to);
            return (
              <path
                key={from + to}
                className="map-path"
                d={`M${a.x} ${a.y}Q${a.x} ${(a.y + b.y) / 2} ${b.x} ${b.y}`}
              />
            );
          })}
          <rect className="undersea" {...undersea} rx={28} />
          <text
            className="undersea-name"
            x={undersea.x + 24}
            y={undersea.y + 28}
          >
            Undersea
          </text>
          {areaIds.map((id) => {
            const inArea = counted.filter((item) => item.area === id);
            return (
              <AreaShape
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
        </g>
      </svg>
      <div className="absolute top-3 right-3 flex flex-col gap-1">
        <button
          className="button size-10 justify-center"
          aria-label="Zoom in"
          onClick={() => zoomBy(1.5)}
        >
          <Plus size={18} />
        </button>
        <button
          className="button size-10 justify-center"
          aria-label="Zoom out"
          onClick={() => zoomBy(1 / 1.5)}
        >
          <Minus size={18} />
        </button>
        <button
          className="button size-10 justify-center"
          aria-label="Show the full map"
          onClick={() =>
            select(svg.current!).call(behavior.current!.transform, zoomIdentity)
          }
        >
          <Maximize size={18} />
        </button>
      </div>
    </div>
  );
};
