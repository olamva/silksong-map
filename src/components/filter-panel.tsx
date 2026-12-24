import { cn } from "cn";
import { ChevronLeft, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Switch } from "@/components/ui/switch";
import { groupName, isTab, type Place, type Tab } from "../places.ts";
import { GameIcon } from "./game-icon.tsx";
import { Segmented } from "./segmented.tsx";

const tabs: Record<Tab, string> = { type: "Types", area: "Areas" };

interface AmountProps {
  label: string;
  of: number;
}

const Amount = ({ label, of }: AmountProps) => (
  <span className="text-muted-foreground tabular-nums last:ml-auto last:font-medium last:text-foreground">
    <span className="font-normal text-muted-foreground">{label}</span>{" "}
    {of.toLocaleString("en")}
  </span>
);

interface FilterPanelProps {
  place: Place;
  missing: number;
  cost: number | null;
  rewards: number | null;
  search: string;
  percentOnly: boolean;
  onPercentOnly: (on: boolean) => void;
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
  percentOnly,
  onPercentOnly,
  onTab,
  onBack,
  onSearch,
  onSearchFocus,
}: FilterPanelProps) => (
  <div className="grid gap-2 px-4 md:max-lg:grid-cols-2">
    <div className="flex gap-3">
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
      <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm font-medium">
        % only
        <Switch checked={percentOnly} onCheckedChange={onPercentOnly} />
      </label>
    </div>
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
    {(cost !== null || rewards !== null) && (
      <p className="flex h-7 items-center gap-2 text-sm whitespace-nowrap md:max-lg:col-span-2">
        <GameIcon icon="items-rosaries" label="Rosaries" />
        {cost !== null && rewards !== null && <Amount label="Cost" of={cost} />}
        {rewards !== null && <Amount label="Rewards" of={rewards} />}
        {cost !== null && (
          <Amount label="Needed" of={Math.max(0, cost - (rewards ?? 0))} />
        )}
      </p>
    )}
  </div>
);
