import { ChevronLeft, MapIcon, Search, Shapes, X } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { groupName, isTab, type Place, type Tab, tabOf } from "../places.ts";
import { GameIcon } from "./game-icon.tsx";
import { Segmented } from "./segmented.tsx";

const tabs = { type: <Shapes />, area: <MapIcon /> };
const tabNames: Record<Tab, string> = { type: "Types", area: "Areas" };

interface RosariesProps {
  cost: number | null;
  rewards: number | null;
}

const Rosaries = ({ cost, rewards }: RosariesProps) => {
  if (cost === null && rewards === null) return null;
  const both = cost !== null && rewards !== null;
  const total =
    cost === null ? (rewards ?? 0) : Math.max(0, cost - (rewards ?? 0));

  return (
    <p className="flex h-7 items-center gap-1.5 text-sm whitespace-nowrap text-muted-foreground tabular-nums">
      {both ? (
        <>
          <span>Cost {cost.toLocaleString("en")}</span>
          <span className="ml-1.5">Rewards {rewards.toLocaleString("en")}</span>
          <span className="ml-auto">Needed</span>
        </>
      ) : (
        <span className="mr-auto">
          {cost === null ? "Rosary rewards" : "Rosaries needed"}
        </span>
      )}
      <GameIcon icon="items-rosaries" label="Rosaries" />
      <span className="font-medium text-foreground">
        {total.toLocaleString("en")}
      </span>
    </p>
  );
};

interface FilterPanelProps extends RosariesProps {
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
  cost,
  rewards,
  search,
  onTab,
  onBack,
  onSearch,
  onSearchFocus,
}: FilterPanelProps) => (
  <div className="grid gap-2 px-4">
    <div className="flex items-center gap-2">
      <InputGroup className="flex-1 pointer-coarse:h-11">
        <InputGroupAddon className="has-[>button]:ml-0">
          {isTab(place) ? (
            <Search aria-hidden />
          ) : (
            <InputGroupButton
              size="icon-sm"
              className="-m-2 text-foreground pointer-coarse:-m-3.5 pointer-coarse:size-11"
              aria-label="Back"
              title="Back"
              onClick={onBack}
            >
              <ChevronLeft />
            </InputGroupButton>
          )}
        </InputGroupAddon>
        <InputGroupInput
          type="text"
          inputMode="search"
          placeholder={isTab(place) ? "Search" : groupName(place)}
          aria-label="Search"
          value={search}
          onFocus={onSearchFocus}
          onChange={(event) => onSearch(event.target.value)}
        />
        <InputGroupAddon align="inline-end">
          {search ? (
            <InputGroupButton
              size="icon-sm"
              className="pointer-coarse:size-9"
              aria-label="Clear search"
              onClick={() => onSearch("")}
            >
              <X />
            </InputGroupButton>
          ) : (
            !isTab(place) && (
              <span className="font-normal tabular-nums">{missing || ""}</span>
            )
          )}
        </InputGroupAddon>
      </InputGroup>
      <Segmented
        label="Browse by"
        className="w-24 shrink-0"
        value={tabOf(place)}
        options={tabs}
        titles={tabNames}
        onChange={onTab}
      />
    </div>
    <Rosaries cost={cost} rewards={rewards} />
  </div>
);
