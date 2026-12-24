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
    <p className="flex h-7 items-center gap-1.5 text-sm whitespace-nowrap text-muted-foreground tabular-nums md:max-lg:col-span-2">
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
    <Rosaries cost={cost} rewards={rewards} />
  </div>
);
