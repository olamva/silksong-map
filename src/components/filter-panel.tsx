import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { type AreaId, areaIds, areas } from "../areas.ts";
import { categories, type Category, categoryIds } from "../items.ts";
import {
  type Content,
  type Filters,
  noFilters,
  type Status,
} from "../progress.ts";
import { GameIcon } from "./game-icon.tsx";

const statuses: Record<Status, string> = {
  all: "All",
  missing: "Missing",
  found: "Found",
};
const contents: Record<Content, string> = {
  all: "All content",
  base: "Base game only",
  dlc: "Sea of Sorrow only",
};
const sortedAreas = areaIds.toSorted((a, b) =>
  areas[a].name.localeCompare(areas[b].name),
);

interface FilterPanelProps {
  filters: Filters;
  search: string;
  onFilters: (filters: Filters) => void;
  onSearch: (search: string) => void;
}

export const FilterPanel = ({
  filters,
  search,
  onFilters,
  onSearch,
}: FilterPanelProps) => {
  const set = (change: Partial<Filters>) =>
    onFilters({ ...filters, ...change });
  const changed =
    search !== "" || JSON.stringify(filters) !== JSON.stringify(noFilters);

  return (
    <div className="flex flex-col gap-3">
      <InputGroup className="pointer-coarse:h-11">
        <InputGroupAddon>
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          placeholder="Search items, places and hints"
          aria-label="Search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
      </InputGroup>
      <div className="flex items-center gap-3">
        <ToggleGroup
          type="single"
          variant="outline"
          className="flex-1"
          aria-label="Status"
          value={filters.status}
          onValueChange={(status) =>
            status && set({ status: status as Status })
          }
        >
          {(Object.keys(statuses) as Status[]).map((status) => (
            <ToggleGroupItem key={status} value={status} className="flex-1">
              {statuses[status]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Act</span>
          <ToggleGroup
            type="multiple"
            variant="outline"
            aria-label="Act"
            value={filters.acts.map(String)}
            onValueChange={(acts) => set({ acts: acts.map(Number) })}
          >
            {["1", "2", "3"].map((act) => (
              <ToggleGroupItem key={act} value={act} aria-label={`Act ${act}`}>
                {act}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>
      <ToggleGroup
        type="multiple"
        variant="outline"
        size="sm"
        spacing={1}
        className="w-full flex-wrap"
        aria-label="Category"
        value={filters.categories}
        onValueChange={(ids) => set({ categories: ids as Category[] })}
      >
        {categoryIds.map((id) => (
          <ToggleGroupItem key={id} value={id} className="px-2">
            <GameIcon icon={categories[id].icon} />
            {categories[id].name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="grid grid-cols-2 gap-2">
        <Select
          value={filters.area || "all"}
          onValueChange={(area) =>
            set({ area: area === "all" ? "" : (area as AreaId) })
          }
        >
          <SelectTrigger
            className="w-full pointer-coarse:h-11!"
            aria-label="Area"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" className="max-h-80">
            <SelectItem value="all">All areas</SelectItem>
            {sortedAreas.map((id) => (
              <SelectItem key={id} value={id}>
                {areas[id].name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filters.content}
          onValueChange={(content) => set({ content: content as Content })}
        >
          <SelectTrigger
            className="w-full pointer-coarse:h-11!"
            aria-label="Content"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {(Object.keys(contents) as Content[]).map((content) => (
              <SelectItem key={content} value={content}>
                {contents[content]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex min-h-9 items-center justify-between gap-2">
        <Label className="cursor-pointer py-2 font-normal">
          <Checkbox
            className="size-5"
            checked={filters.percentOnly}
            onCheckedChange={(checked) =>
              set({ percentOnly: checked === true })
            }
          />
          Only items that add percent
        </Label>
        {changed && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              onFilters(noFilters);
              onSearch("");
            }}
          >
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
};
