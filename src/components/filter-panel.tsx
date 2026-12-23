import { cn } from "cn";
import { ChevronDown, FunnelX, MapPin, Search, Shapes } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import {
  categories,
  type Category,
  categoryIds,
  extras,
  type Item,
} from "../items.ts";
import { type Filters, noFilters, type Status } from "../progress.ts";
import { GameIcon } from "./game-icon.tsx";

const statuses: Record<Status, string> = {
  all: "All",
  missing: "Missing",
  found: "Found",
};
const groups = {
  "Adds percent": categoryIds.filter((id) => !extras.includes(id)),
  Extras: extras,
};
const sortedAreas = areaIds.toSorted((a, b) =>
  areas[a].name.localeCompare(areas[b].name),
);

const categoryLabel = (ids: Category[]) =>
  ids.length === 1
    ? categories[ids[0]!].name
    : ids.length
      ? `${ids.length} categories`
      : "All categories";

const areaLabel = (area: Filters["area"]) =>
  area === "sea" ? "Sea of Sorrow" : area ? areas[area].name : "All areas";

interface FilterPanelProps {
  counted: Item[];
  filters: Filters;
  search: string;
  grouping: Grouping;
  onGrouping: (grouping: Grouping) => void;
  onFilters: (filters: Filters) => void;
  onSearch: (search: string) => void;
}

export const FilterPanel = ({
  counted,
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
    acts.length + filters.categories.length > 0 ||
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
        <ToggleGroup
          variant="outline"
          spacing={0}
          aria-label="Group by"
          value={[grouping]}
          onValueChange={([next]) => next && onGrouping(next as Grouping)}
        >
          <ToggleGroupItem
            value="area"
            className="pointer-coarse:size-11"
            aria-label="Group by area"
            title="Group by area"
          >
            <MapPin />
          </ToggleGroupItem>
          <ToggleGroupItem
            value="type"
            className="pointer-coarse:size-11"
            aria-label="Group by type"
            title="Group by type"
          >
            <Shapes />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <ToggleGroup
        variant="outline"
        spacing={0}
        className="w-full"
        aria-label="Status"
        value={[status]}
        onValueChange={([next]) => next && set({ status: next as Status })}
      >
        {(Object.keys(statuses) as Status[]).map((id) => (
          <ToggleGroupItem
            key={id}
            value={id}
            className="flex-1 pointer-coarse:h-11"
          >
            {statuses[id]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <ToggleGroup
        multiple
        variant="outline"
        spacing={0}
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
            Act {act}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="flex gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="outline"
                className="min-w-0 flex-1 justify-between px-2.5 font-normal pointer-coarse:h-11"
                aria-label="Category"
              />
            }
          >
            <span className="truncate">
              {categoryLabel(filters.categories)}
            </span>
            <ChevronDown className="text-muted-foreground" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56">
            {Object.entries(groups).map(([name, ids]) => (
              <DropdownMenuGroup key={name}>
                <DropdownMenuLabel>{name}</DropdownMenuLabel>
                <DropdownMenuCheckboxItem
                  className="pointer-coarse:h-10"
                  checked={ids.every((id) => filters.categories.includes(id))}
                  onCheckedChange={(checked) =>
                    set({
                      categories: [
                        ...filters.categories.filter((id) => !ids.includes(id)),
                        ...(checked ? ids : []),
                      ],
                    })
                  }
                >
                  <span className="size-5" />
                  All
                </DropdownMenuCheckboxItem>
                {ids.map((id) => (
                  <DropdownMenuCheckboxItem
                    key={id}
                    className="pointer-coarse:h-10"
                    checked={filters.categories.includes(id)}
                    onCheckedChange={(checked) =>
                      set({
                        categories: checked
                          ? [...filters.categories, id]
                          : filters.categories.filter((entry) => entry !== id),
                      })
                    }
                  >
                    <GameIcon icon={categories[id].icon} />
                    {categories[id].name}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuGroup>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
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
    </div>
  );
};
