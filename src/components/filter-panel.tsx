import { cn } from "cn";
import { ChevronLeft, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { groupName, isTab, type Place, type Tab } from "../places.ts";
import { Segmented } from "./segmented.tsx";

const tabs: Record<Tab, string> = { type: "Types", area: "Areas" };

interface FilterPanelProps {
  place: Place;
  missing: number;
  search: string;
  onTab: (tab: Tab) => void;
  onBack: () => void;
  onSearch: (search: string) => void;
  onSearchFocus: () => void;
}

export const FilterPanel = ({
  place,
  missing,
  search,
  onTab,
  onBack,
  onSearch,
  onSearchFocus,
}: FilterPanelProps) => (
  <div className="grid gap-2 px-4 md:max-lg:grid-cols-2">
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
        onFocus={onSearchFocus}
        onChange={(event) => onSearch(event.target.value)}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-sm"
          className={cn("pointer-coarse:size-9", !search && "invisible")}
          aria-label="Clear search"
          onClick={() => onSearch("")}
        >
          <X />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
    {isTab(place) ? (
      <Segmented
        label="Browse by"
        className="w-full"
        value={place}
        options={tabs}
        onChange={onTab}
      />
    ) : (
      <Button
        variant="secondary"
        className="w-full justify-start gap-1.5 px-2 pointer-coarse:h-11"
        aria-label={`Back from ${groupName(place)}`}
        onClick={onBack}
      >
        <ChevronLeft aria-hidden />
        {groupName(place)}
        <span className="ml-auto pr-1 font-normal text-muted-foreground tabular-nums">
          {missing || ""}
        </span>
      </Button>
    )}
  </div>
);
