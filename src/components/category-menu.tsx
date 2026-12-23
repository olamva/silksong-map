import type { ComponentProps } from "react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { categories, type Category, categoryGroups } from "../items.ts";
import { type Layer, layerIds, layers } from "../pins.ts";
import type { Filters } from "../progress.ts";
import { GameIcon } from "./game-icon.tsx";

const groups: Record<string, (Category | Layer)[]> = {
  Places: layerIds,
  ...categoryGroups,
};
const everything = Object.values(groups).flat();
const entries = {
  ...categories,
  ...(Object.fromEntries(
    layerIds.map((id) => [id, { name: layers[id], icon: `pins-${id}` }]),
  ) as Record<Layer, { name: string; icon: string }>),
};

export const categoryLabel = (hidden: Filters["hidden"]) => {
  const shown = everything.filter((id) => !hidden.includes(id));
  if (shown.length === everything.length) return "All categories";
  if (shown.length === 1) return entries[shown[0]!].name;
  return shown.length ? `${shown.length} categories` : "No categories";
};

interface CategoryMenuProps extends Pick<
  ComponentProps<typeof DropdownMenuContent>,
  "align" | "side"
> {
  trigger: ComponentProps<typeof DropdownMenuTrigger>["render"];
  hidden: Filters["hidden"];
  onHidden: (hidden: Filters["hidden"]) => void;
}

export const CategoryMenu = ({
  trigger,
  hidden,
  onHidden,
  ...position
}: CategoryMenuProps) => {
  const toggle = (ids: Filters["hidden"]) => ({
    className: "pointer-coarse:h-10",
    checked: !ids.some((id) => hidden.includes(id)),
    onCheckedChange: (checked: boolean) =>
      onHidden([
        ...hidden.filter((id) => !ids.includes(id)),
        ...(checked ? [] : ids),
      ]),
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger} />
      <DropdownMenuContent className="w-60" {...position}>
        <DropdownMenuCheckboxItem {...toggle(everything)}>
          All
        </DropdownMenuCheckboxItem>
        {Object.entries(groups).map(([name, ids]) => (
          <DropdownMenuGroup key={name} aria-label={name} className="mt-2">
            <DropdownMenuCheckboxItem {...toggle(ids)}>
              <span className="text-xs font-medium text-muted-foreground">
                {name}
              </span>
            </DropdownMenuCheckboxItem>
            {ids.map((id) => (
              <DropdownMenuCheckboxItem key={id} {...toggle([id])}>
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
