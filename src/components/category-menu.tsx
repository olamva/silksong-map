import { cn } from "cn";
import { Square, SquareCheck } from "lucide-react";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Toggle } from "@/components/ui/toggle";
import { categories, type Category, categoryGroups } from "../items.ts";
import { type Layer, layerIds, layers } from "../pins.ts";
import type { Filters } from "../progress.ts";
import { useWideScreen } from "../use-wide-screen.ts";
import { GameIcon } from "./game-icon.tsx";

const groups: Record<string, (Category | Layer)[]> = {
  Places: layerIds,
  ...categoryGroups,
};
const entries = {
  ...categories,
  ...(Object.fromEntries(
    layerIds.map((id) => [id, { name: layers[id], icon: `pins-${id}` }]),
  ) as Record<Layer, { name: string; icon: string }>),
};

export const categoryLabel = (shown: Filters["shown"]) => {
  if (!shown.length) return "All categories";
  return shown.length === 1
    ? entries[shown[0]!].name
    : `${shown.length} categories`;
};

interface CategoryMenuProps extends Pick<
  ComponentProps<typeof DropdownMenuContent>,
  "align" | "side"
> {
  trigger: ComponentProps<typeof DropdownMenuTrigger>["render"] &
    ComponentProps<typeof DrawerTrigger>["render"];
  shown: Filters["shown"];
  onShown: (shown: Filters["shown"]) => void;
}

export const CategoryMenu = ({
  trigger,
  shown,
  onShown,
  ...position
}: CategoryMenuProps) => {
  const wide = useWideScreen();
  const isOn = (ids: Filters["shown"]) => ids.every((id) => shown.includes(id));
  const change = (ids: Filters["shown"]) => (on: boolean) =>
    onShown([...shown.filter((id) => !ids.includes(id)), ...(on ? ids : [])]);

  if (!wide)
    return (
      <Drawer showSwipeHandle modal={false}>
        <DrawerTrigger render={trigger} />
        <DrawerContent className="mx-auto max-w-md pb-[env(safe-area-inset-bottom)] sm:data-[swipe-direction=down]:border-x">
          <div className="flex items-center justify-between pt-1 pr-2 pl-4">
            <DrawerTitle>Categories</DrawerTitle>
            <Button
              variant="ghost"
              className={cn("h-11", !shown.length && "invisible")}
              onClick={() => onShown([])}
            >
              Clear
            </Button>
          </div>
          <div className="min-h-0 overflow-y-auto px-2 pb-2">
            {Object.entries(groups).map(([name, ids]) => (
              <div key={name} role="group" aria-label={name}>
                <Toggle
                  className="h-9 w-full justify-between px-2 text-xs text-muted-foreground aria-pressed:bg-transparent"
                  pressed={isOn(ids)}
                  onPressedChange={change(ids)}
                >
                  {name}
                  {isOn(ids) ? (
                    <SquareCheck className="text-foreground" />
                  ) : (
                    <Square />
                  )}
                </Toggle>
                <div className="grid grid-cols-5 gap-0.5">
                  {ids.map((id) => (
                    <Toggle
                      key={id}
                      className={cn(
                        "h-[3.875rem] min-w-0 flex-col justify-start gap-1 px-0 pt-1.5 text-[11px] leading-3 font-normal tracking-tight whitespace-normal aria-pressed:bg-input",
                        shown.length && !isOn([id]) && "opacity-50",
                      )}
                      pressed={isOn([id])}
                      onPressedChange={change([id])}
                    >
                      <GameIcon icon={entries[id].icon} className="size-6" />
                      {entries[id].name}
                    </Toggle>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </DrawerContent>
      </Drawer>
    );

  const item = (ids: Filters["shown"]) => ({
    className: "pointer-coarse:h-10",
    checked: isOn(ids),
    onCheckedChange: change(ids),
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent className="w-60" {...position}>
        <DropdownMenuItem
          className="pointer-coarse:h-10"
          closeOnClick={false}
          disabled={!shown.length}
          onClick={() => onShown([])}
        >
          Clear
        </DropdownMenuItem>
        {Object.entries(groups).map(([name, ids]) => (
          <DropdownMenuGroup key={name} aria-label={name} className="mt-2">
            <DropdownMenuCheckboxItem {...item(ids)}>
              <span className="text-xs font-medium text-muted-foreground">
                {name}
              </span>
            </DropdownMenuCheckboxItem>
            {ids.map((id) => (
              <DropdownMenuCheckboxItem key={id} {...item([id])}>
                <GameIcon icon={entries[id].icon} />
                {entries[id].name}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuGroup>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
