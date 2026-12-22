import { Search } from "lucide-react";
import { type AreaId, areaIds, areas } from "../areas.ts";
import { categories, categoryIds } from "../items.ts";
import {
  type Content,
  type Filters,
  noFilters,
  type Status,
} from "../progress.ts";
import { CategoryIcon } from "./category-icon.tsx";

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

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value)
    ? list.filter((entry) => entry !== value)
    : [...list, value];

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
      <label className="field flex items-center gap-2">
        <Search size={16} aria-hidden className="text-muted" />
        <input
          type="search"
          className="w-full bg-transparent outline-none placeholder:text-muted"
          placeholder="Search items, places and hints"
          aria-label="Search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
      </label>
      <div className="flex gap-3">
        <div className="flex flex-1 gap-1" role="group" aria-label="Status">
          {(Object.keys(statuses) as Status[]).map((status) => (
            <button
              key={status}
              className="button flex-1 justify-center"
              aria-pressed={filters.status === status}
              onClick={() => set({ status })}
            >
              {statuses[status]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="Act">
          <span className="mr-1 text-muted">Act</span>
          {[1, 2, 3].map((act) => (
            <button
              key={act}
              className="button"
              aria-label={`Act ${act}`}
              aria-pressed={filters.acts.includes(act)}
              onClick={() => set({ acts: toggle(filters.acts, act) })}
            >
              {act}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Category">
        {categoryIds.map((id) => (
          <button
            key={id}
            className="button text-sm"
            aria-pressed={filters.categories.includes(id)}
            onClick={() => set({ categories: toggle(filters.categories, id) })}
          >
            <CategoryIcon
              category={id}
              size={14}
              className="category-icon"
              style={{ "--category": categories[id].color }}
            />
            {categories[id].name}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <select
          className="field"
          aria-label="Area"
          value={filters.area}
          onChange={(event) => set({ area: event.target.value as AreaId | "" })}
        >
          <option value="">All areas</option>
          {sortedAreas.map((id) => (
            <option key={id} value={id}>
              {areas[id].name}
            </option>
          ))}
        </select>
        <select
          className="field"
          aria-label="Content"
          value={filters.content}
          onChange={(event) => set({ content: event.target.value as Content })}
        >
          {(Object.keys(contents) as Content[]).map((content) => (
            <option key={content} value={content}>
              {contents[content]}
            </option>
          ))}
        </select>
      </div>
      <div className="flex min-h-9 items-center justify-between gap-2">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            className="check"
            checked={filters.percentOnly}
            onChange={(event) => set({ percentOnly: event.target.checked })}
          />
          Only items that add percent
        </label>
        {changed && (
          <button
            className="button text-sm"
            onClick={() => {
              onFilters(noFilters);
              onSearch("");
            }}
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
};
