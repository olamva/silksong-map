import { Search, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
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
}: FilterPanelProps) => {
  const [opened, setOpened] = useState<Place | null>(null);
  const close = () => setOpened(null);

  return (
    <div className="grid gap-2 px-4">
      <div className="flex items-center gap-3">
        {!isTab(place) && <BackButton onClick={onBack} />}
        {opened === place || search ? (
          <InputGroup className="flex-1 transition-[clip-path] duration-200 ease-out [clip-path:inset(-4px)] motion-reduce:transition-none pointer-coarse:h-11 starting:[clip-path:inset(-4px_-4px_-4px_calc(100%-2.75rem))]">
            <InputGroupAddon>
              <Search aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              type="text"
              inputMode="search"
              autoFocus={!search}
              placeholder={
                isTab(place) ? "Search" : `Search ${groupName(place)}`
              }
              aria-label="Search"
              value={search}
              onFocus={() => {
                setOpened(place);
                onSearchFocus();
              }}
              onBlur={close}
              onChange={(event) => onSearch(event.target.value)}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-sm"
                className="pointer-coarse:size-9"
                aria-label="Close search"
                onClick={() => {
                  onSearch("");
                  close();
                }}
              >
                <X />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        ) : (
          <>
            {isTab(place) ? (
              <Segmented
                label="Browse by"
                className="flex-1"
                value={place}
                options={tabs}
                onChange={onTab}
              />
            ) : (
              <h2 className="flex min-w-0 flex-1 items-baseline gap-2 text-base font-medium">
                <span className="truncate">{groupName(place)}</span>
                <span className="text-sm font-normal text-muted-foreground tabular-nums">
                  {missing || ""}
                </span>
              </h2>
            )}
            <Button
              variant="outline"
              size="icon"
              className="pointer-coarse:size-11"
              aria-label="Search"
              title="Search"
              onClick={() => setOpened(place)}
            >
              <Search />
            </Button>
          </>
        )}
      </div>
      <Rosaries cost={cost} rewards={rewards} />
    </div>
  );
};
