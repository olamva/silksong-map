import { cn } from "cn";
import { MapIcon, Search, Shapes, X } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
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

const tabs: Record<Tab, ReactNode> = {
  type: (
    <>
      <Shapes aria-hidden />
      Types
    </>
  ),
  area: (
    <>
      <MapIcon aria-hidden />
      Areas
    </>
  ),
};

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
  const input = useRef<HTMLInputElement>(null);
  const searching = opened === place || !!search;

  return (
    <div className="grid gap-2 px-4">
      <div className="flex items-center gap-3">
        {!isTab(place) && (
          <div className="flex animate-in duration-200 fade-in-50 motion-reduce:animate-none">
            <BackButton onClick={onBack} />
          </div>
        )}
        <div className="relative min-w-0 flex-1">
          <div inert={searching} className="flex items-center gap-3">
            {isTab(place) ? (
              <Segmented
                label="Browse by"
                className="flex-1 animate-in duration-200 fade-in-50 motion-reduce:animate-none"
                value={place}
                options={tabs}
                onChange={onTab}
              />
            ) : (
              <h2
                key={place}
                className="flex min-w-0 flex-1 animate-in duration-200 fade-in-50 motion-reduce:animate-none items-baseline gap-2 text-base font-medium"
              >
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
              tabIndex={-1}
              aria-hidden
              title="Search"
              onClick={() => input.current?.focus()}
            >
              <Search />
            </Button>
          </div>
          <div
            key={place}
            className={cn(
              "absolute inset-0 bg-(--panel) transition-[clip-path] duration-250 ease-out motion-reduce:transition-none",
              searching
                ? "[clip-path:inset(0)]"
                : "[clip-path:inset(0_0_0_100%)]",
            )}
          >
            <InputGroup className="ring-inset pointer-coarse:h-11">
              <InputGroupAddon>
                <Search aria-hidden />
              </InputGroupAddon>
              <InputGroupInput
                ref={input}
                type="text"
                inputMode="search"
                placeholder={
                  isTab(place) ? "Search" : `Search ${groupName(place)}`
                }
                aria-label="Search"
                value={search}
                onFocus={() => {
                  setOpened(place);
                  onSearchFocus();
                }}
                onBlur={() => setOpened(null)}
                onChange={(event) => onSearch(event.target.value)}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-sm"
                  className="pointer-coarse:size-9"
                  tabIndex={searching ? 0 : -1}
                  aria-label="Close search"
                  onClick={() => {
                    onSearch("");
                    input.current?.blur();
                  }}
                >
                  <X />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </div>
        </div>
      </div>
      <Rosaries cost={cost} rewards={rewards} />
    </div>
  );
};
