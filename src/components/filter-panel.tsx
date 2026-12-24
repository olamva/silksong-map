import { Search, X } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { groupName, isTab, type Place, type Tab } from "../places.ts";
import { BackButton } from "./back-button.tsx";
import { GameIcon } from "./game-icon.tsx";
import { Segmented } from "./segmented.tsx";

const tabs: Record<Tab, string> = { type: "Types", area: "Areas" };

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
      {!isTab(place) && <BackButton className="-mr-1" onClick={onBack} />}
      <InputGroup className="flex-1 pointer-coarse:h-11">
        <InputGroupAddon>
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          type="text"
          inputMode="search"
          placeholder={isTab(place) ? "Search" : `Search ${groupName(place)}`}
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
      {isTab(place) && (
        <Segmented
          label="Browse by"
          className="w-36 shrink-0"
          value={place}
          options={tabs}
          onChange={onTab}
        />
      )}
    </div>
    <Rosaries cost={cost} rewards={rewards} />
  </div>
);
