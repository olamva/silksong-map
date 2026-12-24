import { cn } from "cn";
import {
  BookOpen,
  Check,
  ExternalLink,
  Lightbulb,
  Lock,
  LockOpen,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { areas } from "../areas.ts";
import { type Item, items, paysIn, rosariesIn, stacks } from "../items.ts";
import { crestSlots, isLocked } from "../progress.ts";
import { GameIcon } from "./game-icon.tsx";

type ItemLinkProps = Pick<ItemDetailsProps, "item" | "found" | "onShow"> & {
  name?: string;
};

const ItemLink = ({ item, name = item.name, found, onShow }: ItemLinkProps) => (
  <Button
    variant="secondary"
    size="sm"
    className="pointer-coarse:h-10"
    onClick={() => onShow(item.id)}
  >
    <span className="relative grid place-items-center">
      <GameIcon
        icon={item.icon}
        className={cn("size-5", found.has(item.id) && "opacity-30")}
      />
      {found.has(item.id) && <Check className="absolute text-good" />}
    </span>
    {name}
  </Button>
);

interface PriceProps {
  icon: string;
  label: string;
  of?: number;
}

const Price = ({ icon, label, of }: PriceProps) =>
  !!of && (
    <Badge variant="secondary" className="tabular-nums">
      <GameIcon icon={icon} label={label} className="size-4" />
      {of}
    </Badge>
  );

interface ItemDetailsProps {
  back: ReactNode;
  item: Item;
  act: number;
  found: Set<string>;
  unknown: Record<string, number>;
  justFound: boolean;
  onToggle: () => void;
  onShow: (id: string) => void;
}

const Reward = ({
  item,
  act,
  found,
  onShow,
}: Pick<ItemDetailsProps, "item" | "act" | "found" | "onShow">) => {
  const reward = items.find(({ id }) => id === item.gives);
  const pays = paysIn(item, act) || item.pays;
  if (!item.reward && !reward && !pays) return null;

  return (
    <div className="mt-3 flex gap-2 text-sm">
      <span className="flex h-7 items-center text-muted-foreground pointer-coarse:h-10">
        {item.cat === "relic" ? "Sells for" : "Reward"}
      </span>
      <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
        {reward && <ItemLink item={reward} found={found} onShow={onShow} />}
        <span className="flex h-7 items-center gap-2 whitespace-nowrap empty:hidden pointer-coarse:h-10">
          {item.rewardIcon && (
            <GameIcon icon={item.rewardIcon} className="-mr-0.5 size-6" />
          )}
          {item.reward}
          <Price icon="items-rosaries" label="Rosaries" of={pays} />
        </span>
      </div>
    </div>
  );
};

const slotSources = items
  .filter(
    ({ openSlots, stack, dlc }) =>
      !dlc && (openSlots || stack === "memory-locket"),
  )
  .toSorted((one, other) => one.act - other.act);

const CrestSlots = ({
  of = 0,
  found,
  unknown,
  onShow,
}: Pick<ItemDetailsProps, "found" | "unknown" | "onShow"> & {
  of?: number;
}) => {
  const slots = Math.min(crestSlots(found, unknown), of);
  const source =
    slotSources.find(({ id }) => found.has(id) === (slots === of)) ??
    slotSources[0]!;
  return (
    !!of && (
      <ItemLink
        item={source}
        name={`Crest slots ${slots}/${of}`}
        found={found}
        onShow={onShow}
      />
    )
  );
};

export const ItemDetails = ({
  back,
  item,
  act,
  found: allFound,
  unknown,
  justFound,
  onToggle,
  onShow,
}: ItemDetailsProps) => {
  const [showHint, setShowHint] = useState(false);
  const found = allFound.has(item.id);
  const wish = items.find(({ id }) => id === item.wish);
  const givers = items.filter(({ gives }) => gives === item.id);
  const needed = items.filter((entry) => entry.wish === item.id);
  const required = Map.groupBy(
    items.filter(
      (entry) =>
        givers.includes(entry) ||
        (item.after.includes(entry.id) &&
          !needed.includes(entry) &&
          !givers.some(({ after }) => after.includes(entry.id))),
    ),
    ({ id, stack }) => stack ?? id,
  );
  const LockIcon = isLocked(item, allFound, unknown) ? Lock : LockOpen;

  return (
    <div className="relative p-4">
      <div className="flex items-center gap-3">
        {back}
        <GameIcon icon={item.icon} className="size-14" />
        <div className="min-w-0">
          <h2 className="text-base font-medium">{item.name}</h2>
          <p className="text-sm text-muted-foreground">
            {areas[item.area].name}
            {item.place && `, ${item.place}`}
          </p>
          <div className="mt-1.5 flex h-5 items-center gap-1.5">
            {item.color && (
              <GameIcon
                icon={`slots-${item.color}`}
                label={`${item.color} tool`}
                className="-ml-1 size-7"
              />
            )}
            <Badge variant="secondary">Act {item.act}</Badge>
            <Price
              icon="items-rosaries"
              label="Rosaries"
              of={rosariesIn(item, act)}
            />
            <Price
              icon="items-craftmetal"
              label="Craftmetal"
              of={item.craftmetal}
            />
            {item.steel && <Badge variant="secondary">Steel Soul</Badge>}
          </div>
        </div>
      </div>
      {(required.size > 0 || needed.length > 0) && (
        <div
          className={cn("mt-3 flex gap-2 text-sm", !needed.length && "pr-18")}
        >
          <span
            className={cn(
              "flex items-center gap-1.5 whitespace-nowrap text-muted-foreground",
              required.size
                ? "h-7 pointer-coarse:h-10"
                : "h-9 pointer-coarse:h-11",
            )}
          >
            <LockIcon className="size-4" aria-hidden />
            Requires{item.needs && ` ${item.needs} of`}
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
            {[...required].map(([key, entries]) => {
              const missing = entries.filter(({ id }) => !allFound.has(id));
              const have =
                entries.length - missing.length + (unknown[key] ?? 0);
              return (
                <ItemLink
                  key={key}
                  item={missing[0] ?? entries[0]!}
                  name={
                    stacks[key] && `${stacks[key]} ${have}/${entries.length}`
                  }
                  found={allFound}
                  onShow={onShow}
                />
              );
            })}
            <CrestSlots
              of={item.needsSlots}
              found={allFound}
              unknown={unknown}
              onShow={onShow}
            />
            {needed.map(({ id, name, icon }) => (
              <Button
                key={id}
                variant="secondary"
                size="icon-lg"
                className="relative pointer-coarse:size-11"
                aria-label={name}
                title={name}
                onClick={() => onShow(id)}
              >
                <GameIcon
                  icon={icon}
                  className={cn("size-7", allFound.has(id) && "opacity-30")}
                />
                {allFound.has(id) && (
                  <Check className="absolute size-5 text-good" />
                )}
              </Button>
            ))}
          </div>
        </div>
      )}
      <Reward item={item} act={act} found={allFound} onShow={onShow} />
      {wish && (
        <div className="mt-3 flex gap-2 pr-18 text-sm">
          <span className="flex h-7 items-center whitespace-nowrap text-muted-foreground pointer-coarse:h-10">
            Needed for
          </span>
          <ItemLink item={wish} found={allFound} onShow={onShow} />
        </div>
      )}
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
          showHint ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <p className="min-h-0 overflow-hidden text-sm" inert={!showHint}>
          <span className="block pt-4 pb-3">{item.hint}</span>
        </p>
      </div>
      <div
        className={cn(
          "flex min-h-9 gap-2 pr-20",
          needed.length || item.rewardIcon ? "mt-8" : "mt-4",
        )}
      >
        {item.hint && (
          <Button
            variant="outline"
            size="lg"
            className="relative after:absolute after:inset-x-0 after:-inset-y-1"
            aria-expanded={showHint}
            onClick={() => setShowHint(!showHint)}
          >
            <Lightbulb aria-hidden />
            Hint
          </Button>
        )}
        <Button
          variant="outline"
          size="lg"
          className="relative after:absolute after:inset-x-0 after:-inset-y-1"
          nativeButton={false}
          render={<a href={item.link} target="_blank" rel="noreferrer" />}
        >
          <BookOpen aria-hidden />
          Guide
          <ExternalLink
            aria-label="(opens in a new tab)"
            className="size-3.5 text-muted-foreground"
          />
        </Button>
        <Button
          className={cn(
            "absolute right-4 bottom-4 size-16 rounded-xl",
            justFound && "pop",
          )}
          variant={found ? "secondary" : "default"}
          aria-label="Found"
          aria-pressed={found}
          title={found ? "Mark as missing" : "Mark as found"}
          onClick={onToggle}
        >
          <Check
            className={cn("size-8", found && "text-good", justFound && "draw")}
          />
        </Button>
      </div>
    </div>
  );
};
