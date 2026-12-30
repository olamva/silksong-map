import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { type Item, paysIn, rosariesIn } from "../items.ts";
import { GameIcon } from "./game-icon.tsx";
import { Segmented } from "./segmented.tsx";

const sides = { cost: "Cost", rewards: "Rewards" };

interface RosariesProps {
  act: number;
  visible: Item[];
  required: Item[];
  onShow: (id: string) => void;
}

export const Rosaries = ({ act, visible, required, onShow }: RosariesProps) => {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<keyof typeof sides>("cost");
  const listOf = (rosaries: typeof rosariesIn) => {
    const rows = required
      .map((item) => ({ item, amount: rosaries(item, act) }))
      .filter(({ amount }) => amount)
      .toSorted((one, other) => other.amount - one.amount);
    return {
      rows,
      sum: rows.reduce((sum, { amount }) => sum + amount, 0),
      shown: [...visible, ...required].some((item) => rosaries(item, act)),
    };
  };
  const cost = listOf(rosariesIn);
  const rewards = listOf(paysIn);
  if (!cost.shown && !rewards.shown) return null;
  const total = cost.shown ? Math.max(0, cost.sum - rewards.sum) : rewards.sum;
  const both = cost.rows.length > 0 && rewards.rows.length > 0;
  const { rows } = both
    ? { cost, rewards }[side]
    : cost.rows.length
      ? cost
      : rewards;

  return (
    <Popover open={open && rows.length > 0} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={!rows.length}
        render={
          <Button
            variant="ghost"
            className="-mx-2 h-7 justify-start gap-1.5 px-[7px] font-normal text-muted-foreground tabular-nums disabled:opacity-100 pointer-coarse:h-11"
          />
        }
      >
        {cost.shown && rewards.shown ? (
          <>
            <span>Cost {cost.sum.toLocaleString("en")}</span>
            <span className="ml-1.5">
              Rewards {rewards.sum.toLocaleString("en")}
            </span>
            <span className="ml-auto">Needed</span>
          </>
        ) : (
          <span className="mr-auto">
            {cost.shown ? "Rosaries needed" : "Rosary rewards"}
          </span>
        )}
        <GameIcon icon="items-rosaries" label="Rosaries" />
        <span className="font-medium text-foreground">
          {total.toLocaleString("en")}
        </span>
        {rows.length > 0 && <ChevronDown aria-hidden />}
      </PopoverTrigger>
      <PopoverContent
        aria-label="Rosaries"
        className="max-h-[min(28rem,var(--available-height))] w-(--anchor-width) gap-2 p-2"
      >
        {both && (
          <Segmented
            label="Rosaries"
            className="w-full shrink-0"
            value={side}
            options={sides}
            onChange={setSide}
          />
        )}
        <ul
          key={side}
          className="min-h-0 overflow-y-auto overscroll-contain rounded-md"
        >
          {rows.map(({ item, amount }) => (
            <li key={item.id}>
              <button
                className="flex h-9 w-full items-center gap-2 rounded-md px-2 text-left hover:bg-accent pointer-coarse:h-11"
                onClick={() => {
                  setOpen(false);
                  onShow(item.id);
                }}
              >
                <GameIcon icon={item.icon} className="size-7" />
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                <span className="text-muted-foreground tabular-nums">
                  {amount.toLocaleString("en")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
};
