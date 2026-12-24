import { cn } from "cn";
import {
  ChevronDown,
  FunnelX,
  MapPin,
  Search,
  Shapes,
  Square,
  SquareCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { areaIds, areas } from "../areas.ts";
import type { Grouping } from "../groups.ts";
import type { Item } from "../items.ts";
import { type Filters, noFilters, type Status } from "../progress.ts";
import { CategoryMenu, categoryLabel } from "./category-menu.tsx";
import { GameIcon } from "./game-icon.tsx";
import { Segmented } from "./segmented.tsx";

const statuses: Record<Status, string> = {
  all: "All",
  missing: "Missing",
  found: "Found",
};
const groupIcons = { area: <MapPin />, type: <Shapes /> };
const groupTitles = { area: "Group by area", type: "Group by type" };
const sortedAreas = areaIds.toSorted((a, b) =>
  areas[a].name.localeCompare(areas[b].name),
);

const areaLabel = (area: Filters["area"]) =>
  area === "sea" ? "Sea of Sorrow" : area ? areas[area].name : "All areas";

interface FilterPanelProps {
  counted: Item[];
  rosaries: number;
  filters: Filters;
  search: string;
  grouping: Grouping;
  onGrouping: (grouping: Grouping) => void;
  onFilters: (filters: Filters) => void;
  onSearch: (search: string) => void;
}

export const FilterPanel = ({
  counted,
  rosaries,
  filters,
  search,
  grouping,
  onGrouping,
  onFilters,
  onSearch,
}: FilterPanelProps) => {
  const set = (change: Partial<Filters>) =>
    onFilters({ ...filters, ...change });
  const { status, acts, area } = filters;
  const changed =
    search !== "" ||
    status !== "all" ||
    acts.length + filters.shown.length > 0 ||
    area !== "";

  return (
    <div className="grid gap-2 px-4 md:max-lg:grid-cols-2">
      <div className="flex gap-2">
        <InputGroup className="pointer-coarse:h-11">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="text"
            inputMode="search"
            placeholder="Search"
            aria-label="Search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-sm"
              className={cn("pointer-coarse:size-9", !changed && "invisible")}
              aria-label="Clear filters"
              title="Clear filters"
              onClick={() => {
                onFilters({
                  ...noFilters,
                  dlc: filters.dlc,
                  steel: filters.steel,
                });
                onSearch("");
              }}
            >
              <FunnelX />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <Segmented
          label="Group by"
          value={grouping}
          options={groupIcons}
          titles={groupTitles}
          onChange={onGrouping}
        />
      </div>
      <Segmented
        label="Status"
        className="w-full"
        value={status}
        options={statuses}
        onChange={(next) => set({ status: next })}
      />
      <ToggleGroup
        multiple
        variant="outline"
        spacing={2}
        className="w-full"
        aria-label="Act"
        value={acts.map(String)}
        onValueChange={(next) => set({ acts: next.map(Number) })}
      >
        {["1", "2", "3"].map((act) => (
          <ToggleGroupItem
            key={act}
            value={act}
            className="flex-1 pointer-coarse:h-11"
          >
            {acts.includes(Number(act)) ? (
              <SquareCheck />
            ) : (
              <Square className="text-muted-foreground" />
            )}
            Act {act}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="flex gap-2">
        <CategoryMenu
          shown={filters.shown}
          onShown={(shown) => set({ shown })}
          trigger={
            <Button
              variant="outline"
              className="min-w-0 flex-1 justify-between px-2.5 font-normal pointer-coarse:h-11"
              aria-label="Categories"
            >
              <span className="truncate">{categoryLabel(filters.shown)}</span>
              <ChevronDown className="text-muted-foreground" aria-hidden />
            </Button>
          }
        />
        <Select
          value={area || "all"}
          onValueChange={(next) =>
            set({ area: next === "all" ? "" : (next as Filters["area"]) })
          }
        >
          <SelectTrigger
            className="min-w-0 flex-1 pointer-coarse:h-11!"
            aria-label="Area"
          >
            <SelectValue>
              <span className="truncate">{areaLabel(area)}</span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent
            alignItemWithTrigger={false}
            align="end"
            className="max-h-80 w-56 p-1"
          >
            <SelectItem value="all" className="pointer-coarse:h-10">
              All areas
            </SelectItem>
            {[false, true].map((sea) => {
              const ids = sortedAreas.filter((id) =>
                counted.some((item) => item.area === id && !!item.dlc === sea),
              );
              return (
                ids.length > 0 && (
                  <SelectGroup key={String(sea)}>
                    <SelectLabel>
                      {sea ? "Sea of Sorrow" : "Pharloom"}
                    </SelectLabel>
                    {sea && (
                      <SelectItem value="sea" className="pointer-coarse:h-10">
                        All
                      </SelectItem>
                    )}
                    {ids.map((id) => (
                      <SelectItem
                        key={id}
                        value={id}
                        className="pointer-coarse:h-10"
                      >
                        {areas[id].name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )
              );
            })}
          </SelectContent>
        </Select>
      </div>
      <p className="flex h-7 items-center gap-1.5 text-sm md:max-lg:col-span-2">
        <span className="text-muted-foreground">Rosaries needed</span>
        <GameIcon icon="items-rosaries" className="ml-auto size-5" />
        <span className="font-medium tabular-nums">
          {rosaries.toLocaleString("en")}
        </span>
      </p>
    </div>
  );
};
